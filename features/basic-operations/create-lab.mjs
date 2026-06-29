import fs from "node:fs";
import path from "node:path";
import {
  assertTextVisible,
  clickAny,
  connectToPortal,
  createRunContext,
  ensureDir,
  fillAny,
  gotoPortal,
  log,
  parseArgs,
  requireArg,
  screenshotStep,
  writeResult
} from "./common.mjs";

const GO_TO_RESOURCE_SELECTORS = [
  'button:has-text("Go to resource")',
  'a:has-text("Go to resource")',
  'div[role="button"]:has-text("Go to resource")',
  "text=Go to resource"
];

const DEPLOYMENT_SUCCESS_SIGNALS = [
  "text=Your deployment is complete",
  "text=Deployment succeeded",
  "text=Succeeded"
];

async function waitForPortalReady(page, timeoutMs = 20000, settleMs = 3000) {
  try {
    await page.waitForLoadState("domcontentloaded", { timeout: timeoutMs });
  } catch {
    // Azure portal can keep long polling; continue.
  }

  if (settleMs > 0) {
    await page.waitForTimeout(settleMs);
  }
}

async function runDiagnosticMode(page, enabled, runner) {
  if (!enabled) {
    return false;
  }

  await runner();
  if (!page.isClosed()) {
    await page.close();
  }
  process.exit(0);
}

async function runUrlProbe(page, outputDir) {
  const outDir = path.resolve(outputDir || "test-report/create-lab/url-probe");
  ensureDir(outDir);

  const urls = [
    "https://ms.portal.azure.com/#browse/Microsoft.DevTestLab%2Flabs",
    "https://ms.portal.azure.com/#blade/HubsExtension/BrowseResource/resourceType/Microsoft.DevTestLab%2Flabs",
    "https://ms.portal.azure.com/#create/Microsoft.DevTestLabLabs",
    "https://ms.portal.azure.com/#view/Microsoft_Azure_DevTestLab/LabCreateBlade",
    "https://ms.portal.azure.com/#home"
  ];

  for (let i = 0; i < urls.length; i += 1) {
    const target = urls[i];
    const idx = String(i + 1).padStart(2, "0");
    try {
      await page.goto(target, { waitUntil: "domcontentloaded", timeout: 120000 });
      await page.waitForTimeout(8000);
      const title = await page.title();
      const current = page.url();
      const shot = path.join(outDir, `${idx}.png`);
      await page.screenshot({ path: shot, fullPage: true });
      fs.appendFileSync(
        path.join(outDir, "probe.log"),
        `${idx}. target=${target}\n   title=${title}\n   current=${current}\n   shot=${shot}\n\n`,
        "utf-8"
      );
    } catch (error) {
      fs.appendFileSync(
        path.join(outDir, "probe.log"),
        `${idx}. target=${target}\n   error=${String(error)}\n\n`,
        "utf-8"
      );
    }
  }

  process.stdout.write(`probe finished: ${outDir}\n`);
}

async function runCreateSelectorInspect(page) {
  await page.goto("https://ms.portal.azure.com/#browse/Microsoft.DevTestLab%2Flabs", {
    waitUntil: "domcontentloaded",
    timeout: 120000
  });
  await page.waitForTimeout(8000);

  const rows = await page.evaluate(() => {
    const out = [];
    const all = document.querySelectorAll("body *");
    for (const el of all) {
      const text = (el.textContent || "").trim();
      if (!text.includes("Create") && (el.getAttribute("aria-label") || "") !== "Create") {
        continue;
      }
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) {
        continue;
      }
      const role = el.getAttribute("role");
      const aria = el.getAttribute("aria-label");
      const tag = el.tagName;
      const id = el.id || "";
      const cls = (el.className || "").toString().slice(0, 140);
      if (text === "Create" || aria === "Create" || /\bCreate\b/.test(text)) {
        out.push({
          tag,
          role,
          aria,
          id,
          cls,
          text: text.slice(0, 60),
          x: Math.round(r.x),
          y: Math.round(r.y),
          w: Math.round(r.width),
          h: Math.round(r.height)
        });
      }
      if (out.length >= 50) {
        break;
      }
    }
    return out;
  });

  process.stdout.write(`${JSON.stringify(rows, null, 2)}\n`);
}

async function runCreateFormInspect(page) {
  const data = await page.evaluate(() => {
    const rows = [];
    const nodes = document.querySelectorAll("input, button, a, [role='button'], [role='combobox'], [aria-label]");
    for (const el of nodes) {
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) continue;
      const txt = (el.textContent || "").trim().slice(0, 80);
      const row = {
        tag: el.tagName,
        role: el.getAttribute("role"),
        type: el.getAttribute("type"),
        id: el.id || "",
        name: el.getAttribute("name") || "",
        placeholder: el.getAttribute("placeholder") || "",
        ariaLabel: el.getAttribute("aria-label") || "",
        ariaLabelledby: el.getAttribute("aria-labelledby") || "",
        text: txt,
        x: Math.round(r.x),
        y: Math.round(r.y),
        w: Math.round(r.width),
        h: Math.round(r.height)
      };
      if (
        row.placeholder ||
        row.ariaLabel ||
        row.role === "combobox" ||
        /create|resource group|location|lab name|review/i.test(`${row.text} ${row.ariaLabel} ${row.placeholder}`)
      ) {
        rows.push(row);
      }
    }
    return rows.slice(0, 300);
  });

  process.stdout.write(`${JSON.stringify(data, null, 2)}\n`);
}

async function closePortalSearchSurface(page, ctx) {
  try {
    await page.keyboard.press("Escape");
  } catch {
    // Ignore keyboard focus issues.
  }

  try {
    await clickAny(
      page,
      [
        'button[aria-label*="Close search"]',
        'button[aria-label*="Close Search"]',
        'button[title*="Close search"]',
        'button[title*="Close Search"]',
        'button:has-text("Close")'
      ],
      3000
    );
    log(ctx, "Closed portal search surface after selecting DevTest Labs.");
  } catch {
    log(ctx, "Portal search surface close control not found; relied on Escape to dismiss it.");
  }
}

async function openDevTestLabsFromCurrentPage(page, ctx, directUrl) {
  let workingPage = page;
  log(ctx, "Opening DevTest Labs from current page search.");
  try {
    await clickAny(
      workingPage,
      [
        'input[placeholder*="Search resources"]',
        'input[aria-label*="Search resources"]',
        'input[aria-label*="Search"]',
        '[role="searchbox"]',
        'button[aria-label*="Search"]'
      ],
      20000
    );

    await fillAny(
      workingPage,
      [
        'input[placeholder*="Search resources"]',
        'input[aria-label*="Search resources"]',
        'input[aria-label*="Search"]',
        '[role="searchbox"]'
      ],
      "DevTest Labs",
      20000
    );

    await workingPage.keyboard.press("Enter");
    await clickAny(
      workingPage,
      [
        'a:has-text("DevTest Labs")',
        'button:has-text("DevTest Labs")',
        'text=DevTest Labs'
      ],
      30000
    );
    await waitForPortalReady(workingPage, 20000, 0);
    await closePortalSearchSurface(workingPage, ctx);
    await workingPage.waitForTimeout(3000);
    return { navMode: "search", page: workingPage };
  } catch (error) {
    log(ctx, `Search navigation failed, fallback to direct URL. ${String(error)}`);
    if (workingPage.isClosed()) {
      workingPage = await page.context().newPage();
      await gotoPortal(workingPage, "https://ms.portal.azure.com/#home");
    }
    await workingPage.goto(directUrl, { waitUntil: "domcontentloaded", timeout: 120000 });
    await waitForPortalReady(workingPage);
    return { navMode: "direct", page: workingPage };
  }
}

async function waitUntilReadyToOpenResource(page, ctx, timeoutMs = 600000) {
  const deadline = Date.now() + timeoutMs;

  while (Date.now() < deadline) {
    if (/Microsoft\.DevTestLab\/labs/i.test(page.url())) {
      log(ctx, "Already on lab resource page URL.");
      return { mode: "already-on-resource" };
    }

    for (const selector of GO_TO_RESOURCE_SELECTORS) {
      try {
        const visible = await page.locator(selector).first().isVisible({ timeout: 1000 });
        if (visible) {
          log(ctx, "Go to resource is visible.");
          return { mode: "go-to-resource-visible" };
        }
      } catch {
        // Keep polling.
      }
    }

    for (const signal of DEPLOYMENT_SUCCESS_SIGNALS) {
      try {
        const visible = await page.locator(signal).first().isVisible({ timeout: 1000 });
        if (visible) {
          log(ctx, `Deployment success signal detected: ${signal}`);
          return { mode: "success-signal" };
        }
      } catch {
        // Keep polling.
      }
    }

    await page.waitForTimeout(3000);
  }

  throw new Error("Timed out waiting for deployment completion or Go to resource.");
}

async function waitForDeploymentDetailsPage(page, timeoutMs = 120000) {
  const deadline = Date.now() + timeoutMs;

  while (Date.now() < deadline) {
    const currentUrl = page.url();
    if (/\/deployments\//i.test(currentUrl) || /DeploymentDetails\.MenuView/i.test(currentUrl)) {
      return true;
    }

    try {
      const deploymentText = page.locator('text=Deployment details').first();
      if (await deploymentText.isVisible({ timeout: 1000 })) {
        return true;
      }
    } catch {
      // Keep polling.
    }

    await page.waitForTimeout(2000);
  }

  throw new Error("Timed out waiting for the deployment details page after clicking Create.");
}

function isLabResourceUrl(url) {
  const decoded = decodeURIComponent(String(url || ""));

  // DeploymentDetails pages may contain primaryResourceId with lab id in query/path,
  // but the page itself is still the deployment blade, not the lab resource blade.
  if (/DeploymentDetails\.MenuView/i.test(decoded) || /primaryResourceId\//i.test(decoded)) {
    return false;
  }

  return /\/resource\/subscriptions\/[^/]+\/resourcegroups\/[^/]+\/providers\/Microsoft\.DevTestLab\/labs\/[^/?#]+/i.test(
    decoded
  );
}

async function tryGoToResourceNavigation(page, ctx, timeoutMs = 90000) {
  const deadline = Date.now() + timeoutMs;

  while (Date.now() < deadline) {
    for (const selector of GO_TO_RESOURCE_SELECTORS) {
      try {
        const locator = page.locator(selector).first();
        const visible = await locator.isVisible({ timeout: 1000 });
        if (!visible) {
          continue;
        }

        await screenshotStep(page, ctx, "04-go-to-resource-visible");
        await locator.scrollIntoViewIfNeeded({ timeout: 3000 });
        try {
          await locator.click({ trial: true, timeout: 2000 });
        } catch {
          // Continue to next selector when element is blocked by overlay or transient state.
          continue;
        }

        log(ctx, `Clicking Go to resource selector: ${selector}`);
        await locator.click({ timeout: 5000 });
        try {
          await page.waitForLoadState("domcontentloaded", { timeout: 10000 });
        } catch {
          // Azure portal may keep background requests active.
        }
        await page.waitForTimeout(1500);
        await screenshotStep(page, ctx, "05-go-to-resource-clicked");
        log(ctx, `URL after Go to resource click: ${page.url()}`);

        if (isLabResourceUrl(page.url())) {
          log(ctx, `Entered resource page via Go to resource selector: ${selector}`);
          return { ok: true, mode: "go-to-resource", selector };
        }

        log(ctx, `Go to resource click did not land on lab resource yet. selector=${selector}`);
      } catch (error) {
        log(ctx, `Go to resource attempt failed. selector=${selector}; reason=${String(error)}`);
      }
    }

    // Dismiss transient portal overlays and retry.
    try {
      await page.keyboard.press("Escape");
    } catch {
      // Ignore keyboard focus issues.
    }
    await page.waitForTimeout(1500);
  }

  return { ok: false, mode: "go-to-resource-timeout" };
}

async function clickCreateOnReview(page) {
  try {
    const createButton = page.getByRole("button", { name: /^Create$/ }).first();
    await createButton.waitFor({ state: "visible", timeout: 45000 });
    await createButton.scrollIntoViewIfNeeded();
    await createButton.click({ timeout: 10000 });
  } catch {
    await clickAny(
      page,
      [
        'button[aria-label="Create"]',
        'button:has-text("Create")',
        'div[role="button"]:has-text("Create")',
        "text=Create"
      ],
      45000
    );
  }
}

function buildLabResourceUrlFromDeploymentPage(pageUrl) {
  const decoded = decodeURIComponent(pageUrl);
  const match = decoded.match(
    /primaryResourceId\/(\/subscriptions\/[^/]+\/resourceGroups\/[^/]+\/providers\/Microsoft\.DevTestLab\/labs\/[^/]+)/i
  );
  if (!match) {
    return null;
  }
  return `https://ms.portal.azure.com/#@/resource${match[1]}`;
}

async function fillResourceGroup(page, ctx, rgName) {
  try {
    await clickAny(
      page,
      [
        'a[aria-label="Resource group: Create new"]',
        'button:has-text("Create new")',
        'div[role="button"]:has-text("Create new")',
        'text=Create new'
      ],
      30000
    );
  } catch {
    // Some portal variants expose the RG input directly without an explicit Create new link.
    log(ctx, "Resource group Create new entry not found; trying direct RG input path.");
  }

  await fillAny(
    page,
    [
      'input[placeholder*="new name"]',
      'input[placeholder*="resource group"]',
      'input[aria-label*="Resource group"]',
      'input[name*="resource"]'
    ],
    rgName,
    30000
  );

  try {
    await clickAny(
      page,
      [
        'button:has-text("OK")',
        'div[role="button"]:has-text("OK")',
        '[aria-label="OK"]',
        'text=OK'
      ],
      15000
    );
    return;
  } catch {
    // If RG already exists, dismiss dialog and select existing RG from dropdown.
  }

  await clickAny(
    page,
    [
      'button:has-text("Cancel")',
      'div[role="button"]:has-text("Cancel")',
      '[aria-label="Cancel"]',
      'text=Cancel'
    ],
    15000
  );
  await clickAny(page, ['div[aria-label*="Resource group"]', 'text=Resource group'], 15000);
  await fillAny(
    page,
    [
      'input[placeholder*="Select existing"]',
      'input[aria-label*="Type to filter result"]'
    ],
    rgName,
    30000
  );
  await clickAny(page, [`text=${rgName}`], 15000);
}

async function selectLocation(page, ctx, location) {
  log(ctx, `Selecting exact location: ${location}`);

  const locationCombobox = page
    .locator(
      "xpath=//*[normalize-space()='Location *' or normalize-space()='Location']/following::div[@role='combobox' and contains(@id,'textbox')][1]"
    )
    .first();
  await locationCombobox.waitFor({ state: "visible", timeout: 30000 });
  await locationCombobox.click({ timeout: 10000 });

  const locationBoxId = await locationCombobox.getAttribute("id");
  const locationPrefix = locationBoxId ? locationBoxId.replace(/textbox$/, "") : "";
  const locationToggle = page
    .locator(
      "xpath=//*[normalize-space()='Location *' or normalize-space()='Location']/following::span[@aria-label='Toggle'][1]"
    )
    .first();

  try {
    await locationToggle.click({ timeout: 5000 });
  } catch {
    // Some builds already open the combobox when the field is clicked.
  }

  try {
    await page.keyboard.press("ArrowDown");
  } catch {
    // Keep going even if the combobox does not accept keyboard navigation.
  }

  let locationSelected = false;
  if (locationPrefix) {
    const locationTree = page.locator(`#${locationPrefix}aria`).first();
    try {
      await locationTree.waitFor({ state: "visible", timeout: 5000 });
      await clickAny(
        page,
        [
          `#${locationPrefix}aria [role="treeitem"]:has-text("${location}")`,
          `#${locationPrefix}aria [role="option"]:has-text("${location}")`
        ],
        5000
      );
      locationSelected = true;
    } catch {
      // The tree may not expose the target option until the filter is typed into.
    }
  }

  if (!locationSelected && locationPrefix) {
    const locationFilter = page.locator(`#${locationPrefix}filter`).first();
    try {
      await locationFilter.focus({ timeout: 5000 });
      await locationFilter.fill(location);
    } catch {
      await page.keyboard.type(location, { delay: 25 });
    }

    try {
      await clickAny(
        page,
        [
          `#${locationPrefix}aria [role="treeitem"]:has-text("${location}")`,
          `#${locationPrefix}aria [role="option"]:has-text("${location}")`
        ],
        5000
      );
      locationSelected = true;
    } catch {
      // Fall through to Enter as a final confirmation attempt.
    }
  }

  if (!locationSelected && !locationPrefix) {
    await page.keyboard.type(location, { delay: 25 });
  }

  try {
    if (!locationSelected) {
      await page.keyboard.press("Enter");
    }
  } catch {
    await page.keyboard.press("Enter");
  }

  const wantedLocation = String(location).toLowerCase().trim();
  let selectedLocation = ((await locationCombobox.textContent()) || "").toLowerCase().trim();
  if (!selectedLocation.includes(wantedLocation)) {
    // Retry once because portal occasionally reverts combobox value after async validation.
    await locationCombobox.click({ timeout: 8000 });
    try {
      await page.keyboard.type(location, { delay: 20 });
    } catch {
      // Ignore keyboard flakiness and still try confirming.
    }
    await page.keyboard.press("Enter");
    await page.waitForTimeout(1200);
    selectedLocation = ((await locationCombobox.textContent()) || "").toLowerCase().trim();
  }

  if (!selectedLocation.includes(wantedLocation)) {
    throw new Error(
      `Location selection mismatch. Expected: ${location}; Actual combobox text: ${selectedLocation || "<empty>"}`
    );
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const portalUrl = args["portal-url"] || "https://ms.portal.azure.com/#home";
  const devTestLabsBrowseUrl =
    args["devtestlabs-url"] || "https://ms.portal.azure.com/#browse/Microsoft.DevTestLab%2Flabs";
  const cdpUrl = args["cdp-url"] || "http://127.0.0.1:9222";
  const account = args.account || "v-yuhanding@microsoft.com";
  let subscription;
  let location;
  let labName;
  let rgName;

  const ctx = createRunContext("create-lab", args["output-dir"]);
  let page;

  try {
    log(ctx, "Connecting to existing browser session over CDP.");
    ({ page } = await connectToPortal(cdpUrl));

    // Optional diagnostic modes merged from helper scripts.
    await runDiagnosticMode(page, args["probe-urls"], async () => runUrlProbe(page, args["probe-output-dir"]));
    await runDiagnosticMode(page, args["inspect-create-selectors"], async () => runCreateSelectorInspect(page));
    await runDiagnosticMode(page, args["inspect-create-form"], async () => runCreateFormInspect(page));

    subscription = requireArg(args, "subscription");
    location = requireArg(args, "location");
    labName = requireArg(args, "lab-name");
    rgName = args["rg-name"] || labName.replace(/-e-/, "-rg-");

    await gotoPortal(page, portalUrl);
    await screenshotStep(page, ctx, "01-portal-home");

    log(ctx, "Checking signed-in account text visibility.");
    await assertTextVisible(page, account, 30000);

    const navResult = await openDevTestLabsFromCurrentPage(page, ctx, devTestLabsBrowseUrl);
    page = navResult.page;
    log(ctx, `DevTest Labs entry mode: ${navResult.navMode}`);

    await clickAny(page, [
      'button:has-text("+ Create")',
      'button:has-text("Create")',
      'button:has-text("Create lab")',
      'text=+ Create',
      'text=Create'
    ]);

    log(ctx, "Filling lab creation form.");
    await fillResourceGroup(page, ctx, rgName);

    await fillAny(
      page,
      [
        'input[placeholder*="Enter name for your lab here"]',
        'input[aria-labelledby*="form-label-id-1"]',
        'input[name*="lab"]'
      ],
      labName,
      30000
    );
    await selectLocation(page, ctx, location);

    await screenshotStep(page, ctx, "02-lab-form-filled");

    await clickAny(page, [
      'button:has-text("Review + create")',
      'div[role="button"]:has-text("Review + create")',
      'text=Review + create',
      'button:has-text("Create")',
      'div[role="button"]:has-text("Create")'
    ], 30000);

    // Review validation can take time; wait until the page reaches a submittable state.
    try {
      await page.locator('text=Succeeded').first().waitFor({ state: 'visible', timeout: 120000 });
    } catch {
      // Some tenants do not show an explicit "Succeeded" badge; continue with fallback create click.
    }

    await clickCreateOnReview(page);
    await screenshotStep(page, ctx, "03-lab-submit");

    log(ctx, "Waiting for the deployment details page after clicking Create.");
    await waitForDeploymentDetailsPage(page, 120000);

    log(ctx, "Waiting for deployment completion or Go to resource visibility.");
    const ready = await waitUntilReadyToOpenResource(page, ctx, 600000);
    if (ready.mode !== "already-on-resource") {
      const goToResourceResult = await tryGoToResourceNavigation(page, ctx, 90000);

      if (!goToResourceResult.ok && !isLabResourceUrl(page.url())) {
        const resourceUrl = buildLabResourceUrlFromDeploymentPage(page.url());
        if (!resourceUrl) {
          throw new Error(
            "Go to resource navigation timed out and deployment URL did not include a lab resource id."
          );
        }
        log(ctx, `Falling back to direct resource URL: ${resourceUrl}`);
        await page.goto(resourceUrl, { waitUntil: "domcontentloaded", timeout: 120000 });
      }

      await waitForPortalReady(page, 20000, 2000);
    }
    const resourceUrl = page.url();
    if (!isLabResourceUrl(resourceUrl)) {
      throw new Error(`Expected lab resource page, but current URL is: ${resourceUrl}`);
    }
    await screenshotStep(page, ctx, "06-resource-open");

    const resultFile = writeResult(ctx, {
      status: "PASS",
      summary: "Lab creation completed and entered the resource page.",
      inputs: { portalUrl, account, subscription, location, rgName, labName, resourceUrl },
      artifacts: { logFile: ctx.logFile, screenshotDir: ctx.screenshotDir }
    });
    log(ctx, `Completed successfully. Result: ${resultFile}`);
  } catch (error) {
    if (page) {
      try {
        await screenshotStep(page, ctx, "99-error");
      } catch {
        // Preserve the original error if screenshot fails.
      }
    }
    const resultFile = writeResult(ctx, {
      status: "FAIL",
      error: String(error),
      artifacts: { logFile: ctx.logFile, screenshotDir: ctx.screenshotDir }
    });
    log(ctx, `Failed. Result: ${resultFile}`);
    throw error;
  }
}

main();
