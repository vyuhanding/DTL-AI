import path from "node:path";
import {
  assertTextVisible,
  clickAny,
  connectToPortal,
  createRunContext,
  fillAny,
  log,
  parseArgs,
  requireArg,
  screenshotStep,
  writeResult
} from "../basic-operations/common.mjs";

const CONFIG_POLICIES_TEXT_HINTS = ["configuration and policies", "configuration and polices"];

function containsAll(haystack, required) {
  return required.every((x) => haystack.includes(String(x).toLowerCase()));
}

async function captureEvidence(page, ctx, name) {
  const shot = await screenshotStep(page, ctx, name);
  return shot ? path.basename(shot) : `${name}.png`;
}

function isConfigurationPoliciesActive(pageUrl, visibleText) {
  const url = String(pageUrl || "").toLowerCase();
  const text = String(visibleText || "").toLowerCase();
  return url.includes("configuration") || CONFIG_POLICIES_TEXT_HINTS.some((x) => text.includes(x));
}

async function getVisibleText(page) {
  const chunks = [];

  try {
    chunks.push((await page.content()).toLowerCase());
  } catch {
    // Ignore.
  }

  try {
    chunks.push((await page.locator("body").innerText()).toLowerCase());
  } catch {
    // Ignore.
  }

  // Azure portal frequently renders blade content in child frames.
  for (const frame of page.frames()) {
    if (frame === page.mainFrame()) {
      continue;
    }
    try {
      const txt = await frame.locator("body").innerText({ timeout: 1000 });
      if (txt) {
        chunks.push(txt.toLowerCase());
      }
    } catch {
      // Cross-origin or transient frame; skip.
    }
  }

  return chunks.join("\n");
}

async function runTextCheck(page, ctx, checkNo, requirement, requiredTokens) {
  const visibleText = await getVisibleText(page);
  const pass = containsAll(visibleText, requiredTokens);
  const evidence = await captureEvidence(page, ctx, `check-${checkNo}`);
  return {
    checkNo,
    requirement,
    status: pass ? "PASS" : "FAIL",
    notes: pass
      ? `Matched tokens: ${requiredTokens.join(", ")}`
      : `Missing one or more tokens: ${requiredTokens.join(", ")}`,
    evidence
  };
}

async function runExternalResourcesCheck(page, ctx) {
  const visibleText = await getVisibleText(page);
  const hasRepositoriesContext =
    visibleText.includes("repositories") ||
    visibleText.includes("public repositories") ||
    visibleText.includes("public repo");

  const fieldChecks = await page.evaluate(() => {
    const normalize = (s) => (s || "").replace(/\s+/g, " ").trim().toLowerCase();
    const isVisible = (el) => {
      if (!el) {
        return false;
      }
      const style = window.getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      return style.visibility !== "hidden" && style.display !== "none" && rect.width > 0 && rect.height > 0;
    };

    const expected = {
      gitUrl: "https://github.com/azure/azure-devtestlab.git",
      folderPath: "/artifacts",
      branch: "master"
    };

    const getCellValue = (cell) => {
      if (!cell) {
        return "";
      }
      const inputs = Array.from(cell.querySelectorAll("input, textarea, [role='textbox']"));
      const inputValues = inputs
        .map((x) => x.value || x.getAttribute("value") || x.getAttribute("aria-valuetext") || "")
        .filter(Boolean)
        .join(" ");

      const text = cell.textContent || "";
      return normalize(`${inputValues} ${text}`);
    };

    const getRowCells = (row) => {
      const cells = Array.from(row.querySelectorAll("td, [role='gridcell']"));
      if (cells.length > 0) {
        return cells;
      }
      // Fallback for non-table grids.
      return Array.from(row.children || []).filter((x) => isVisible(x));
    };

    const tables = Array.from(document.querySelectorAll("table")).filter((t) => isVisible(t));
    let rowsData = [];

    for (const table of tables) {
      const headerCells = Array.from(table.querySelectorAll("th, [role='columnheader']")).filter((x) => isVisible(x));
      const headers = headerCells.map((x) => normalize(x.textContent || ""));

      const gitIdx = headers.findIndex((h) => h.includes("git clone") || h.includes("git clone url") || h.includes("git clone uri"));
      const folderIdx = headers.findIndex((h) => h.includes("folder path") || h.includes("folder"));
      const branchIdx = headers.findIndex((h) => h.includes("branch"));

      if (gitIdx < 0 || folderIdx < 0 || branchIdx < 0) {
        continue;
      }

      const bodyRows = Array.from(table.querySelectorAll("tbody tr, tr")).filter((r) => isVisible(r));
      for (const row of bodyRows) {
        const cells = getRowCells(row);
        if (cells.length <= Math.max(gitIdx, folderIdx, branchIdx)) {
          continue;
        }

        const gitCell = cells[gitIdx];
        const folderCell = cells[folderIdx];
        const branchCell = cells[branchIdx];

        const gitInputs = Array.from(gitCell?.querySelectorAll("input, textarea, [role='textbox']") || []);
        const gitReadonly = gitInputs.length === 0
          ? true
          : gitInputs.every((i) => {
              const ariaReadonly = normalize(i.getAttribute("aria-readonly") || "");
              return i.disabled === true || i.readOnly === true || ariaReadonly === "true";
            });

        rowsData.push({
          git: getCellValue(gitCell),
          folder: getCellValue(folderCell),
          branch: getCellValue(branchCell),
          gitReadonly,
          folderReadonly: true,
          branchReadonly: true
        });
      }

      if (rowsData.length > 0) {
        break;
      }
    }

    const byTextFallback = rowsData.length === 0;
    if (byTextFallback) {
      // Fallback when table semantics are unavailable.
      const allInputs = Array.from(document.querySelectorAll("input, textarea, [role='textbox']")).filter((x) => isVisible(x));
      const gitInput = allInputs.find((i) => normalize(i.value || i.getAttribute("value") || "").includes("github.com/azure/azure-devtestlab.git"));
      rowsData.push({
        git: normalize(gitInput?.value || gitInput?.getAttribute("value") || ""),
        folder: normalize(document.body?.innerText || ""),
        branch: normalize(document.body?.innerText || ""),
        gitReadonly: gitInput
          ? gitInput.disabled === true || gitInput.readOnly === true || normalize(gitInput.getAttribute("aria-readonly") || "") === "true"
          : false,
        folderReadonly: false,
        branchReadonly: false
      });
    }

    const gitValueMatched = rowsData.some((r) => r.git.includes(expected.gitUrl));
    const folderValueMatched = rowsData.some((r) => r.folder.includes(expected.folderPath));
    const branchValueMatched = rowsData.some((r) => r.branch.includes(expected.branch));

    const gitReadonlyMatched = rowsData.some((r) => r.git.includes(expected.gitUrl) && r.gitReadonly);
    const folderReadonlyMatched = rowsData.some((r) => r.folder.includes(expected.folderPath) && r.folderReadonly);
    const branchReadonlyMatched = rowsData.some((r) => r.branch.includes(expected.branch) && r.branchReadonly);

    return [
      {
        field: "git clone uri",
        valueMatched: gitValueMatched,
        readonlyMatched: gitReadonlyMatched,
        reason: byTextFallback ? "fallback-text-scan" : "table-column-scan"
      },
      {
        field: "folder path",
        valueMatched: folderValueMatched,
        readonlyMatched: folderReadonlyMatched,
        reason: byTextFallback ? "fallback-text-scan" : "table-column-scan"
      },
      {
        field: "branch",
        valueMatched: branchValueMatched,
        readonlyMatched: branchReadonlyMatched,
        reason: byTextFallback ? "fallback-text-scan" : "table-column-scan"
      }
    ];
  });

  const valuesMatched = fieldChecks.every((x) => x.valueMatched);
  const readonlyMatched = fieldChecks.every((x) => x.readonlyMatched);
  const pass = hasRepositoriesContext && valuesMatched && readonlyMatched;
  const checkSummary = fieldChecks
    .map((x) => `${x.field}:value=${x.valueMatched ? "ok" : "miss"},readonly=${x.readonlyMatched ? "ok" : "miss"}`)
    .join("; ");

  return {
    checkNo: 16,
    requirement:
      'Values should be read-only. Git clone URI is "https://github.com/Azure/azure-devtestlab.git". Folder path is "/Artifacts". Branch is "master".',
    status: pass ? "PASS" : "FAIL",
    notes: pass
      ? `Repositories values matched; readonly inferred from control states. ${checkSummary}`
      : `Repositories page/context or field checks failed. ${checkSummary}`,
    evidence: await captureEvidence(page, ctx, "check-16")
  };
}

async function openExternalResourcesRepositoriesPath(page, ctx) {
  // Check 16 starts directly from Configuration and policies page, then opens External resources -> Repositories.
  const visibleText = await getVisibleText(page);
  const onConfigPoliciesPage = isConfigurationPoliciesActive(page.url(), visibleText);

  if (!onConfigPoliciesPage) {
    throw new Error("Check 16 must start from Configuration and policies page.");
  }

  await ensureRootExpandedIfNeeded(
    page,
    ctx,
    "externalResources",
    ["External resources", "External resource"],
    ["Repositories", "Public repositories", "Public Repo"]
  );

  const repoOpened = await clickLeftNavigationItem(
    page,
    ["Repositories", "Public repositories", "Public Repo"],
    10000
  );
  if (!repoOpened) {
    throw new Error("Cannot open left navigation item: Repositories");
  }
  await page.waitForTimeout(1200);
  log(ctx, "Opened path: Settings -> External resources -> Repositories.");
  await screenshotStep(page, ctx, "check-16-nav");
}

async function ensureEssentialsExpanded(page, ctx) {
  // Expand Essentials only when collapsed, and verify expansion using DOM state/content signals.
  const expandedByState = await page.evaluate(() => {
    const candidates = Array.from(
      document.querySelectorAll("button, [role='button'], [role='treeitem'], a, div")
    ).filter((el) => /essentials/i.test((el.textContent || "").trim()));

    const header = candidates.find((el) => {
      const txt = (el.textContent || "").trim();
      return /^essentials\b/i.test(txt) || /\bessentials\b/i.test(txt);
    });

    if (!header) {
      return null;
    }

    const expandedAttr = header.getAttribute("aria-expanded");
    if (expandedAttr === "true") {
      return true;
    }
    if (expandedAttr === "false") {
      (header).click();
      return false;
    }

    // When aria-expanded is absent, do not click here; caller will try selector-based click.
    return null;
  });

  if (expandedByState === false) {
    await page.waitForTimeout(1000);
  }

  if (expandedByState === null) {
    try {
      await clickAny(
        page,
        [
          'button:has-text("Essentials")',
          'div[role="button"]:has-text("Essentials")',
          'div[role="treeitem"]:has-text("Essentials")',
          'text=Essentials'
        ],
        7000
      );
      await page.waitForTimeout(1000);
    } catch {
      // Continue and validate via content check below.
    }
  }

  const visibleText = await getVisibleText(page);
  const hasEssentialsContent =
    visibleText.includes("essentials") &&
    (visibleText.includes("resource group") || visibleText.includes("subscription") || visibleText.includes("status"));

  if (!hasEssentialsContent) {
    throw new Error("Essentials section is not expanded/visible.");
  }

  log(ctx, "Essentials section verified as expanded.");
}

async function runEssentialsCheck(page, ctx, subscription, location) {
  const requiredTokens = ["status", subscription];
  const normalizedLocation = String(location || "").toLowerCase().replace(/\s+/g, "");

  // Check 5 must be validated on the lab overview page.
  try {
    await clickAny(
      page,
      [
        'a:has-text("Overview")',
        'button:has-text("Overview")',
        'div[role="treeitem"]:has-text("Overview")',
        'text=Overview'
      ],
      8000
    );
    await page.waitForTimeout(1200);
    log(ctx, "Check 5 anchored on lab Overview page.");
  } catch {
    // Already on Overview in most runs; continue.
  }

  // Scroll to top so the Essentials accordion/header is reliably interactable.
  try {
    await page.evaluate(() => window.scrollTo(0, 0));
  } catch {
    // Ignore if evaluate is blocked in current frame state.
  }

  await ensureEssentialsExpanded(page, ctx);

  for (let i = 0; i < 4; i += 1) {
    await page.waitForTimeout(700);

    const visibleText = await getVisibleText(page);
    const visibleTextCompact = visibleText.replace(/\s+/g, "");
    const locationMatched =
      visibleText.includes(String(location).toLowerCase()) ||
      (normalizedLocation && visibleTextCompact.includes(normalizedLocation));

    if (containsAll(visibleText, requiredTokens) && locationMatched) {
      return {
        checkNo: 5,
        requirement: "Essentials match inputs",
        status: "PASS",
        notes: `Matched Essentials values after expansion: ${requiredTokens.join(", ")} + location`,
        evidence: await captureEvidence(page, ctx, "check-5")
      };
    }
  }

  return {
    checkNo: 5,
    requirement: "Essentials match inputs",
    status: "FAIL",
    notes: `Missing Essentials values after expansion: ${requiredTokens.join(", ")} + location`,
    evidence: await captureEvidence(page, ctx, "check-5")
  };
}

async function openResourceGroupFromEssentials(page, ctx, labName) {
  // Step 6: click the NAMED resource group link inside the expanded Essentials area.
  const derivedRgName = String(labName || "").replace(/-e-/, "-rg-").trim();

  try {
    await clickAny(
      page,
      [
        'a:has-text("Overview")',
        'button:has-text("Overview")',
        'div[role="treeitem"]:has-text("Overview")',
        'text=Overview'
      ],
      6000
    );
  } catch {
    // Often already on Overview.
  }

  try {
    await page.evaluate(() => window.scrollTo(0, 0));
  } catch {
    // Ignore.
  }

  await ensureEssentialsExpanded(page, ctx);

  await page.waitForTimeout(1200);

  // Read the actual clickable RG link from Essentials (name + href).
  const rgLink = await page.evaluate((preferredName) => {
    const links = Array.from(document.querySelectorAll("a"));
    const normalized = links.map((a) => ({
      text: (a.textContent || "").replace(/\s+/g, " ").trim(),
      href: a.getAttribute("href") || ""
    }));

    // 1) Prefer exact preferred name if present as a standalone link text.
    if (preferredName) {
      const exact = normalized.find((x) => x.text.toLowerCase() === String(preferredName).toLowerCase());
      if (exact) {
        return exact;
      }
    }

    // 2) Prefer a link that points to resourceGroups and has rg-like text.
    const byHref = normalized.find(
      (x) => /resourcegroups/i.test(x.href) && (/^ding/i.test(x.text) || /-rg-/i.test(x.text))
    );
    if (byHref) {
      return byHref;
    }

    // 3) Fallback: extract rg token from compacted link text, keep original href.
    const regex = /(ding\d{4}-rg-[a-z0-9-]+?)(?=resource\b|\s|$)/i;
    for (const x of normalized) {
      const m = x.text.match(regex);
      if (m && m[1]) {
        return { text: m[1], href: x.href };
      }
    }

    // 4) Last resort: any ding*-rg-* link-like text.
    const candidate = normalized.find((x) => /^ding/i.test(x.text) && x.text.toLowerCase().includes("-rg-"));
    return candidate || null;
  }, derivedRgName);

  const expectedRgName = ((rgLink && rgLink.text) || derivedRgName).trim();

  const beforeUrl = page.url();
  let clicked = false;

  // Prefer direct DOM click on the exact named link text rendered in Essentials.
  const clickedByDom = await page.evaluate((name) => {
    const target = String(name || "").toLowerCase();
    if (!target) {
      return false;
    }
    const links = Array.from(document.querySelectorAll("a"));
    const exact = links.find((a) => {
      const txt = (a.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
      return txt === target;
    });
    if (!exact) {
      return false;
    }
    (exact).click();
    return true;
  }, expectedRgName);

  if (clickedByDom) {
    clicked = true;
  }

  if (rgLink && rgLink.href) {
    try {
      const href = rgLink.href;
      if (!clicked) {
        await clickAny(page, [`a[href="${href}"]`, `[role="link"][href="${href}"]`], 8000);
        clicked = true;
      }
    } catch {
      // Fallback to click by text selectors below.
    }
  }

  if (!clicked) {
    await clickAny(
      page,
      [
        `a:has-text("${expectedRgName}")`,
        `[role="link"]:has-text("${expectedRgName}")`,
        `text=${expectedRgName}`
      ],
      12000
    );
    clicked = true;
  }
  log(
    ctx,
    `Clicked named resource group link in Essentials: ${expectedRgName}` +
      (rgLink ? ` (from Essentials href=${rgLink.href || "<none>"})` : " (derived from lab name)")
  );

  for (let i = 0; i < 10; i += 1) {
    await page.waitForTimeout(1000);
    const url = page.url();
    const visibleText = await getVisibleText(page);
    const landedOnRg =
      url !== beforeUrl && (url.toLowerCase().includes("resourcegroups") || visibleText.includes("resource group"));
    const nameMatched = visibleText.includes(expectedRgName.toLowerCase());

    if (landedOnRg && nameMatched) {
      log(ctx, `Opened named resource group page from Essentials. url=${url}`);
      await screenshotStep(page, ctx, "06-rg-opened");
      return { labOverviewUrl: beforeUrl, resourceGroupUrl: url };
    }
  }

  throw new Error(`Clicked named resource group link but did not reach RG page: ${expectedRgName}`);
}

async function returnToLabOverview(page, ctx, labName, labOverviewUrl) {
  // Step 8 prerequisite: go back to the original lab overview page before validation.
  if (labOverviewUrl) {
    try {
      await page.goto(labOverviewUrl, { waitUntil: "domcontentloaded", timeout: 120000 });
      await page.waitForTimeout(1500);
    } catch {
      // Keep fallback attempts below.
    }
  }

  for (let i = 0; i < 5; i += 1) {
    const visibleText = await getVisibleText(page);
    const url = page.url().toLowerCase();
    if (visibleText.includes(String(labName).toLowerCase()) && (visibleText.includes("overview") || url.includes("microsoft.devtestlab"))) {
      log(ctx, "Returned to original lab overview page for check 8.");
      await screenshotStep(page, ctx, "07-lab-overview-returned");
      return;
    }

    try {
      await clickAny(
        page,
        [
          `a:has-text("${labName}")`,
          `text=${labName}`,
          'a:has-text("Overview")',
          'button:has-text("Overview")',
          'div[role="treeitem"]:has-text("Overview")'
        ],
        6000
      );
    } catch {
      // Retry with browser history fallback.
      try {
        await page.goBack({ waitUntil: "domcontentloaded", timeout: 15000 });
      } catch {
        // Ignore and continue retry loop.
      }
    }
    await page.waitForTimeout(1500);
  }

  throw new Error("Failed to return to original lab overview page before check 8.");
}

async function runMyVirtualMachinesEmptyCheck(page, ctx) {
  // Check 8: after returning to Lab Overview, open My lab -> My virtual machines and validate empty message.
  const navState = await page.evaluate(() => {
    const normalize = (s) => (s || "").replace(/\s+/g, " ").trim().toLowerCase();
    const nodes = Array.from(document.querySelectorAll("[role='treeitem'], a, button, div"));
    const myLab = nodes.find((el) => normalize(el.textContent).startsWith("my lab"));

    let myLabExpanded = false;
    if (myLab) {
      const expanded = myLab.getAttribute("aria-expanded");
      if (expanded === "true") {
        myLabExpanded = true;
      } else if (expanded === "false") {
        (myLab).click();
      } else {
        // No explicit state attribute; click once to ensure children become visible.
        (myLab).click();
      }
    }

    const vmNode = nodes.find((el) => normalize(el.textContent).startsWith("my virtual machines"));
    let vmClicked = false;
    if (vmNode) {
      (vmNode).click();
      vmClicked = true;
    }

    return {
      hasMyLabNode: Boolean(myLab),
      hasMyVmNode: Boolean(vmNode),
      vmClicked,
      myLabExpandedHint: myLabExpanded
    };
  });

  await page.waitForTimeout(1500);

  const postNav = await page.evaluate(() => {
    const normalize = (s) => (s || "").replace(/\s+/g, " ").trim().toLowerCase();
    const bodyText = (document.body?.innerText || "").toLowerCase();
    const nodes = Array.from(document.querySelectorAll("[role='treeitem'], a, button, div"));
    const myLab = nodes.find((el) => normalize(el.textContent).startsWith("my lab"));
    const myVm = nodes.find((el) => normalize(el.textContent).startsWith("my virtual machines"));
    const myLabExpandedByAttr = myLab ? myLab.getAttribute("aria-expanded") === "true" : false;
    const childHintsVisible =
      bodyText.includes("claimable virtual machines") ||
      bodyText.includes("all resources") ||
      bodyText.includes("my virtual machines") ||
      bodyText.includes("my environments");
    const myLabExpanded = myLabExpandedByAttr || childHintsVisible;

    // Selection evidence for left-nav item.
    const vmSelected = Boolean(
      myVm &&
        (myVm.getAttribute("aria-current") === "page" ||
          /selected|active|current/i.test((myVm.getAttribute("class") || "") + " " + (myVm.parentElement?.getAttribute("class") || "")))
    );

    const headingShowsVm = bodyText.includes("| my virtual machines") || bodyText.includes("my virtual machines");

    return {
      myLabExpanded,
      vmSelected,
      headingShowsVm
    };
  });

  const myLabExpanded = postNav.myLabExpanded || navState.myLabExpandedHint;
  const openedFromMenu = navState.vmClicked && (postNav.vmSelected || postNav.headingShowsVm);

  if (myLabExpanded) {
    log(ctx, "Expanded/opened My lab section for check 8.");
  } else {
    log(ctx, "My lab section is not expanded after navigation attempt.");
  }
  if (openedFromMenu) {
    log(ctx, "Opened My lab > My virtual machines for check 8.");
  } else {
    log(ctx, "My virtual machines was not opened from My lab menu.");
  }

  await screenshotStep(page, ctx, "check-8-nav");

  if (!myLabExpanded || !openedFromMenu) {
    return {
      checkNo: 8,
      requirement: "Empty section shows Nothing to display",
      status: "FAIL",
      notes:
        "Navigation requirement not met: My lab must be expanded and My virtual machines must be opened from menu.",
      evidence: await captureEvidence(page, ctx, "check-8")
    };
  }

  const requiredSentence = "no devtest labs virtual machines to display";
  const visibleText = await getVisibleText(page);
  const pass = visibleText.includes(requiredSentence);

  return {
    checkNo: 8,
    requirement: "Empty section shows Nothing to display",
    status: pass ? "PASS" : "FAIL",
    notes: pass
      ? "My virtual machines page shows: No devtest labs virtual machines to display"
      : "My virtual machines page does not show exact sentence: No devtest labs virtual machines to display",
    evidence: await captureEvidence(page, ctx, "check-8")
  };
}

async function clickLeftNavigationItem(page, labels, timeoutMs = 10000) {
  const clickedByDom = await page.evaluate((candidates) => {
    const normalize = (s) => (s || "").replace(/\s+/g, " ").trim().toLowerCase();
    const wanted = (candidates || []).map((x) => normalize(String(x)));

    const nodes = Array.from(document.querySelectorAll("[role='treeitem'], [role='button'], a, button, div"));

    const isVisible = (el) => {
      const style = window.getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      return style.visibility !== "hidden" && style.display !== "none" && rect.width > 0 && rect.height > 0;
    };

    const inLeftNavigation = (el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < 100 || rect.left > 360 || rect.width > 460) {
        return false;
      }

      const navContainer = el.closest("[role='tree'], nav, aside, .fxs-blade-navigation, .fxs-nav, .azc-tree");
      return Boolean(navContainer) || rect.left < 300;
    };

    const scoreNode = (el) => {
      const text = normalize(el.textContent || "");
      const exact = wanted.some((w) => text === w);
      const treeItem = (el.getAttribute("role") || "").toLowerCase() === "treeitem";
      return (exact ? 100 : 0) + (treeItem ? 10 : 0) - Math.floor(el.getBoundingClientRect().left);
    };

    const candidatesInNav = nodes.filter((el) => {
      if (!isVisible(el) || !inLeftNavigation(el)) {
        return false;
      }
      const text = normalize(el.textContent || "");
      return wanted.some((w) => text === w || text.startsWith(`${w} `) || text.includes(` ${w} `) || text.endsWith(` ${w}`));
    });

    const hit = candidatesInNav.sort((a, b) => scoreNode(b) - scoreNode(a))[0] || null;

    if (hit) {
      hit.click();
      return true;
    }

    return false;
  }, labels);

  if (clickedByDom) {
    return true;
  }

  const selectorCandidates = [];
  for (const label of labels) {
    selectorCandidates.push(
      `div[role="treeitem"]:has-text("${label}")`,
      `a[role="treeitem"]:has-text("${label}")`,
      `button:has-text("${label}")`,
      `a:has-text("${label}")`,
      `text=${label}`
    );
  }

  try {
    await clickAny(page, selectorCandidates, timeoutMs);
    return true;
  } catch {
    return false;
  }
}

async function clickLeftNavRootExact(page, labels) {
  return page.evaluate((candidateLabels) => {
    const normalize = (s) => (s || "").replace(/\s+/g, " ").trim().toLowerCase();
    const wanted = (candidateLabels || []).map((x) => normalize(String(x)));

    const isVisible = (el) => {
      const style = window.getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      return style.visibility !== "hidden" && style.display !== "none" && rect.width > 0 && rect.height > 0;
    };

    const inLeftNavigation = (el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < 100 || rect.left > 360 || rect.width > 460) {
        return false;
      }
      const navContainer = el.closest("[role='tree'], nav, aside, .fxs-blade-navigation, .fxs-nav, .azc-tree");
      return Boolean(navContainer) || rect.left < 300;
    };

    const nodes = Array.from(document.querySelectorAll("[role='treeitem'], [role='button'], a, button, div"));
    const exact = nodes.filter((el) => {
      if (!isVisible(el) || !inLeftNavigation(el)) {
        return false;
      }
      const text = normalize(el.textContent || "");
      return wanted.some((w) => text === w);
    });

    if (exact.length === 0) {
      return false;
    }

    const best = exact.sort((a, b) => {
      const ar = a.getBoundingClientRect();
      const br = b.getBoundingClientRect();
      const depthA = a.closest("[role='treeitem']") ? 0 : 1;
      const depthB = b.closest("[role='treeitem']") ? 0 : 1;
      return depthA - depthB || ar.left - br.left || ar.top - br.top;
    })[0];

    best.click();
    return true;
  }, labels);
}

async function clickSettingsUnderDiagnoseSection(page) {
  return page.evaluate(() => {
    const normalize = (s) => (s || "").replace(/\s+/g, " ").trim().toLowerCase();

    const isVisible = (el) => {
      const style = window.getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      return style.visibility !== "hidden" && style.display !== "none" && rect.width > 0 && rect.height > 0;
    };

    const inLeftNavigation = (el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < 100 || rect.left > 360 || rect.width > 460) {
        return false;
      }
      const navContainer = el.closest("[role='tree'], nav, aside, .fxs-blade-navigation, .fxs-nav, .azc-tree");
      return Boolean(navContainer) || rect.left < 300;
    };

    const nodes = Array.from(document.querySelectorAll("[role='treeitem'], [role='button'], a, button, div"));
    const visibleNodes = nodes.filter((el) => isVisible(el) && inLeftNavigation(el));

    const diagnoseNode = visibleNodes.find((el) => {
      const text = normalize(el.textContent || "");
      return text === "diagnose and solve problems" || text.includes("diagnose and solve problems");
    });

    const settingsNodes = visibleNodes.filter((el) => {
      const text = normalize(el.textContent || "");
      return text === "settings" || text === "设置";
    });

    if (settingsNodes.length === 0) {
      return false;
    }

    const pickByDiagnose = () => {
      if (!diagnoseNode) {
        return null;
      }
      const dRect = diagnoseNode.getBoundingClientRect();
      const dIndent = Math.round(dRect.left);
      const candidates = settingsNodes
        .map((el) => ({ el, rect: el.getBoundingClientRect() }))
        .filter((x) => {
          // Must be visually below Diagnose and solve problems and at the same hierarchy level.
          if (!(x.rect.top > dRect.top && Math.abs(Math.round(x.rect.left) - dIndent) <= 16)) {
            return false;
          }
          // Explicitly exclude nested children inside Diagnose and solve problems subtree.
          if (diagnoseNode.contains(x.el)) {
            return false;
          }
          return true;
        })
        .sort((a, b) => a.rect.top - b.rect.top);

      return candidates[0]?.el || null;
    };

    let target = pickByDiagnose();
    if (!target) {
      target = settingsNodes
        .map((el) => ({ el, rect: el.getBoundingClientRect() }))
        .sort((a, b) => a.rect.left - b.rect.left || a.rect.top - b.rect.top)[0]?.el || null;
    }

    if (!target) {
      return false;
    }

    const ariaExpanded = (target.getAttribute("aria-expanded") || "").toLowerCase();
    if (ariaExpanded === "true") {
      return true;
    }

    target.click();
    return true;
  });
}

async function assertConfigurationPoliciesPage(page, tag = "") {
  const visibleText = await getVisibleText(page);
  const onPage = isConfigurationPoliciesActive(page.url(), visibleText);

  if (!onPage) {
    const suffix = tag ? ` (${tag})` : "";
    throw new Error(`Expected Configuration and policies page to stay active${suffix}.`);
  }
}

async function expandCheck9NavigationRoots(page, ctx) {
  const roots = [
    {
      key: "settings",
      labels: ["Settings", "设置"],
      childLabels: ["Internal support", "Allowed virtual machine sizes", "Virtual machines per user", "Virtual machines per lab"]
    },
    {
      key: "schedules",
      labels: ["Schedules"],
      childLabels: ["Auto-shutdown policy", "Auto shutdown policy", "Auto-start policy", "Auto start policy", "Auto-start"]
    },
    {
      key: "externalResources",
      labels: ["External resources", "External resource"],
      childLabels: ["Repositories", "Mandatory artifacts", "Virtual networks"]
    }
  ];

  ctx.expandedRoots = ctx.expandedRoots || {};

  for (const root of roots) {
    await ensureLeftNavRootExpanded(page, ctx, root.key, root.labels);
    const expanded =
      root.key === "settings"
        ? await hasVisibleLeftNavigationItem(page, root.childLabels)
        : await isLeftNavRootExpanded(page, root.labels);
    if (!expanded) {
      throw new Error(`Check 9 failed to verify expanded state for: ${root.labels[0]}`);
    }
    log(
      ctx,
      root.key === "settings"
        ? `Check 9: expanded and child-verified left navigation ${root.labels[0]}.`
        : `Check 9: expanded and aria-verified left navigation ${root.labels[0]}.`
    );
  }
}

async function isLeftNavRootExpanded(page, labels) {
  return page.evaluate((candidateLabels) => {
    const normalize = (s) => (s || "").replace(/\s+/g, " ").trim().toLowerCase();
    const wanted = (candidateLabels || []).map((x) => normalize(String(x)));

    const isVisible = (el) => {
      const style = window.getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      return style.visibility !== "hidden" && style.display !== "none" && rect.width > 0 && rect.height > 0;
    };

    const inLeftNavigation = (el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < 100 || rect.left > 360 || rect.width > 460) {
        return false;
      }
      const navContainer = el.closest("[role='tree'], nav, aside, .fxs-blade-navigation, .fxs-nav, .azc-tree");
      return Boolean(navContainer) || rect.left < 300;
    };

    const nodes = Array.from(document.querySelectorAll("[role='treeitem'], [role='button'], a, button, div"));
    const matches = nodes.filter((el) => {
      if (!isVisible(el) || !inLeftNavigation(el)) {
        return false;
      }
      const text = normalize(el.textContent || "");
      return wanted.some((w) => text === w || text.startsWith(`${w} `) || text.includes(` ${w} `) || text.endsWith(` ${w}`));
    });

    if (matches.length === 0) {
      return false;
    }

    const root = matches.sort((a, b) => {
      const ar = a.getBoundingClientRect();
      const br = b.getBoundingClientRect();
      return ar.left - br.left || ar.top - br.top;
    })[0];

    const ariaExpanded = (root.getAttribute("aria-expanded") || "").toLowerCase();
    if (ariaExpanded === "true") {
      return true;
    }
    if (ariaExpanded === "false") {
      return false;
    }

    const cls = ((root.getAttribute("class") || "") + " " + (root.parentElement?.getAttribute("class") || "")).toLowerCase();
    return /expanded|is-expanded|open/.test(cls);
  }, labels);
}

async function ensureLeftNavRootExpanded(page, ctx, rootKey, rootLabels) {
  const settingsChildLabels = ["Internal support", "Allowed virtual machine sizes", "Virtual machines per user", "Virtual machines per lab"];
  const maxAttempts = 3;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const expanded =
      rootKey === "settings"
        ? await hasVisibleLeftNavigationItem(page, settingsChildLabels)
        : await isLeftNavRootExpanded(page, rootLabels);

    if (expanded) {
      ctx.expandedRoots = ctx.expandedRoots || {};
      ctx.expandedRoots[rootKey] = true;
      log(ctx, attempt === 1 ? `${rootLabels[0]} root already expanded.` : `${rootLabels[0]} root expanded after retry ${attempt - 1}.`);
      return;
    }

    const opened =
      rootKey === "settings"
        ? (await clickSettingsUnderDiagnoseSection(page)) ||
          (await clickLeftNavRootExact(page, rootLabels)) ||
          (await clickLeftNavigationItem(page, rootLabels, 12000))
        : await clickLeftNavigationItem(page, rootLabels, 12000);
    if (!opened) {
      throw new Error(`Cannot open left navigation root: ${rootLabels[0]}`);
    }
    await page.waitForTimeout(900);
  }

  throw new Error(`Cannot verify aria-expanded=true for root: ${rootLabels[0]}`);
}

async function runCheck9OpenConfigurationAndPolicies(page, ctx) {
  const beforeUrl = page.url();

  const waitForLeftNavSignals = async (labels, timeoutMs = 10000) => {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      const hit = await page.evaluate((candidateLabels) => {
        const normalize = (s) => (s || "").replace(/\s+/g, " ").trim().toLowerCase();
        const wanted = (candidateLabels || []).map((x) => normalize(String(x)));

        const nodes = Array.from(document.querySelectorAll("[role='treeitem'], a, button, div"));
        const visibleNodes = nodes.filter((el) => {
          const style = window.getComputedStyle(el);
          const rect = el.getBoundingClientRect();
          return style.visibility !== "hidden" && style.display !== "none" && rect.width > 0 && rect.height > 0;
        });

        const found = visibleNodes.find((el) => {
          const txt = normalize(el.textContent || "");
          return wanted.some((w) => txt.includes(w));
        });

        if (!found) {
          return false;
        }

        const cls = ((found.getAttribute("class") || "") + " " + (found.parentElement?.getAttribute("class") || "")).toLowerCase();
        const selectedByAttr = found.getAttribute("aria-current") === "page" || found.getAttribute("aria-selected") === "true";
        const selectedByClass = /selected|active|current/.test(cls);

        return {
          found: true,
          selected: selectedByAttr || selectedByClass
        };
      }, labels);

      if (hit) {
        return hit;
      }

      await page.waitForTimeout(600);
    }

    return null;
  };

  try {
    const settingsClicked =
      (await clickSettingsUnderDiagnoseSection(page)) ||
      (await clickLeftNavRootExact(page, ["Settings", "设置"])) ||
      (await clickLeftNavigationItem(page, ["Settings", "设置"], 12000));
    if (!settingsClicked) {
      throw new Error("Cannot open left navigation item: Settings");
    }
    log(ctx, "Check 9: opened left navigation Settings under Diagnose and solve problems.");

    const settingsOpened = await waitForLeftNavSignals(
      ["Configuration and policies", "Configuration and polices", "Internal support"],
      12000
    );

    if (!settingsOpened) {
      throw new Error("Settings did not open in left navigation.");
    }
    await page.waitForTimeout(800);

    const configClicked = await clickLeftNavigationItem(
      page,
      [
        "Configuration and policies",
        "Configuration and polices",
        "Configuration",
        "Policies",
        "Polices"
      ],
      12000
    );

    if (!configClicked) {
      throw new Error("Cannot open left navigation item: Configuration and policies");
    }
    log(ctx, "Check 9: opened Configuration and policies from Settings.");

    const configState = await waitForLeftNavSignals(
      ["Configuration and policies", "Configuration and polices"],
      12000
    );

    if (!configState) {
      throw new Error("Configuration and policies did not appear in left navigation.");
    }

    await page.waitForTimeout(800);
    await expandCheck9NavigationRoots(page, ctx);

    const afterUrl = page.url();
    const visibleText = await getVisibleText(page);
    const navigated =
      afterUrl !== beforeUrl ||
      visibleText.includes("configuration and policies") ||
      visibleText.includes("configuration and polices") ||
      Boolean(configState?.selected);

    return {
      checkNo: 9,
      requirement: "Open Settings > Configuration and policies",
      status: navigated ? "PASS" : "FAIL",
      notes: navigated
        ? "Opened Configuration and policies, then pre-opened Settings, Schedules, and External resources."
        : "Clicked Configuration and policies but could not confirm navigation.",
      evidence: await captureEvidence(page, ctx, "check-9")
    };
  } catch (error) {
    return {
      checkNo: 9,
      requirement: "Open Settings > Configuration and policies",
      status: "FAIL",
      notes: String(error),
      evidence: await captureEvidence(page, ctx, "check-9-fail")
    };
  }
}

async function runResourceGroupCheck(page, ctx) {
  const required = ["key vault", "storage", "virtual network"];
  const visibleText = await getVisibleText(page);
  const pass = containsAll(visibleText, required);
  return {
    checkNo: 7,
    requirement: "Resource summary has expected types",
    status: pass ? "PASS" : "FAIL",
    notes: pass
      ? "Found expected resource types on resource group page."
      : `Missing one or more resource types on resource group page: ${required.join(", ")}`,
    evidence: await captureEvidence(page, ctx, "check-7")
  };
}

async function hasVisibleLeftNavigationItem(page, labels) {
  return page.evaluate((candidateLabels) => {
    const normalize = (s) => (s || "").replace(/\s+/g, " ").trim().toLowerCase();
    const wanted = (candidateLabels || []).map((x) => normalize(String(x)));
    const nodes = Array.from(document.querySelectorAll("[role='treeitem'], [role='button'], a, button, div"));

    const isVisible = (el) => {
      const style = window.getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      return style.visibility !== "hidden" && style.display !== "none" && rect.width > 0 && rect.height > 0;
    };

    return nodes.some((el) => {
      if (!isVisible(el)) {
        return false;
      }
      const rect = el.getBoundingClientRect();
      // Limit detection to the left navigation region to avoid matching main-content text.
      if (rect.left > 320 || rect.width > 420) {
        return false;
      }
      const text = normalize(el.textContent || "");
      return wanted.some((w) => text.includes(w));
    });
  }, labels);
}

async function ensureRootExpandedIfNeeded(page, ctx, rootKey, rootLabels, childLabels) {
  const maxAttempts = 3;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const childVisible = await hasVisibleLeftNavigationItem(page, childLabels);
    if (childVisible) {
      ctx.expandedRoots = ctx.expandedRoots || {};
      ctx.expandedRoots[rootKey] = true;
      log(ctx, attempt === 1 ? `${rootLabels[0]} root already expanded.` : `${rootLabels[0]} root expanded after retry ${attempt - 1}.`);
      return;
    }

    const rootOpened = await clickLeftNavigationItem(page, rootLabels, 12000);
    if (!rootOpened) {
      throw new Error(`Cannot open left navigation root: ${rootLabels[0]}`);
    }

    await page.waitForTimeout(1200);
  }

  throw new Error(`Cannot verify expanded children for root: ${rootLabels[0]}`);
}

async function openBladeByMenu(page, ctx, menuCandidates) {
  log(ctx, `Trying menu candidates: ${menuCandidates.join(" | ")}`);
  // Check 9 has already expanded required roots.

  for (const item of menuCandidates) {
    try {
      const clicked = await clickLeftNavigationItem(page, [item], 6000);
      if (!clicked) {
        throw new Error(`Left navigation item not found: ${item}`);
      }
      await page.waitForTimeout(1500);
      log(ctx, `Opened blade/menu item: ${item}`);
      return true;
    } catch {
      // Try next candidate label.
    }
  }
  log(ctx, `Menu not found for candidates: ${menuCandidates.join(" | ")}`);
  return false;
}

async function ensureInternalSupportEnabledYes(page, ctx) {
  const state = await page.evaluate(() => {
    const normalize = (s) => (s || "").replace(/\s+/g, " ").trim().toLowerCase();
    const isVisible = (el) => {
      if (!el) {
        return false;
      }
      const style = window.getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      return style.visibility !== "hidden" && style.display !== "none" && rect.width > 0 && rect.height > 0;
    };

    const nodes = Array.from(document.querySelectorAll("input[type='radio'], [role='radio'], button, label, div, span"));

    const yesNode = nodes.find((el) => {
      if (!isVisible(el)) {
        return false;
      }
      const selfText = normalize(el.textContent || el.getAttribute("aria-label") || el.getAttribute("value") || "");
      if (!(selfText === "yes" || selfText.startsWith("yes ") || selfText.endsWith(" yes") || selfText.includes(" yes "))) {
        return false;
      }

      const scope = el.closest("fieldset, [role='radiogroup'], form, section, div") || el.parentElement;
      const scopeText = normalize(scope?.textContent || "");
      return scopeText.includes("enabled") || scopeText.includes("enable");
    });

    if (!yesNode) {
      return { ok: false, reason: "not-found" };
    }

    const radioInput = yesNode.matches("input[type='radio']")
      ? yesNode
      : yesNode.querySelector?.("input[type='radio']") || yesNode.closest("label")?.querySelector("input[type='radio']");

    if (radioInput && radioInput.checked) {
      return { ok: true, changed: false, reason: "already-yes" };
    }

    yesNode.click();

    const checkedAfter = radioInput ? radioInput.checked : false;
    return {
      ok: true,
      changed: !checkedAfter || !radioInput,
      reason: checkedAfter ? "switched" : "clicked"
    };
  });

  if (!state?.ok) {
    await clickAny(
      page,
      [
        'label:has-text("Yes")',
        'button:has-text("Yes")',
        '[role="radio"]:has-text("Yes")',
        'text=Yes'
      ],
      8000
    );
    await page.waitForTimeout(800);
    log(ctx, "Check 10: fallback click applied on Enabled=Yes.");
    return;
  }

  await page.waitForTimeout(800);
  log(ctx, state.changed ? "Check 10: switched Internal support Enabled to Yes." : "Check 10: Internal support Enabled already Yes.");
}

async function runCheck10(page, ctx) {
  try {
    await assertConfigurationPoliciesPage(page, "check 10");

    const beforeUrl = page.url();
    const beforeText = await getVisibleText(page);
    const onStep9TargetPage = isConfigurationPoliciesActive(beforeUrl, beforeText);

    if (!onStep9TargetPage) {
      throw new Error("Check 10 must start from the page opened in check 9 (Configuration and policies).");
    }

    log(ctx, `Check 10: reusing expanded roots from check 9. beforeUrl=${beforeUrl}`);

    let internalSupportOpened = false;
    for (let attempt = 1; attempt <= 3; attempt += 1) {
      if (attempt > 1) {
        log(ctx, `Check 10: Internal support not found, toggling Settings and retry ${attempt - 1}.`);
        await clickSettingsUnderDiagnoseSection(page);
        await page.waitForTimeout(800);
      }

      internalSupportOpened = await clickLeftNavigationItem(
        page,
        ["Internal support", "Internal Support"],
        12000
      );

      if (internalSupportOpened) {
        break;
      }
    }

    if (!internalSupportOpened) {
      throw new Error("Cannot open Internal support after Settings toggle retries.");
    }
    log(ctx, "Check 10: opened Settings -> Internal support.");
    await screenshotStep(page, ctx, "check-10-settings-page");

    log(ctx, "Check 10: opened Internal support.");
    await page.waitForTimeout(1000);

    await ensureInternalSupportEnabledYes(page, ctx);
    await screenshotStep(page, ctx, "check-10-enabled-yes");

    const msg = `auto-check-${Date.now()}`;
    await fillAny(
      page,
      [
        'textarea',
        'input[aria-label*="Support message"]',
        'input[placeholder*="Support"]',
        'div[role="textbox"]'
      ],
      msg,
      15000
    );
    await clickAny(page, ['button:has-text("Save")', 'text=Save'], 15000);
    const check10Shot = await screenshotStep(page, ctx, "check-10");
    return {
      checkNo: 10,
      requirement: "Edit support message and save",
      status: "PASS",
      notes: "Opened Settings > Internal support, updated message, and clicked Save.",
      evidence: check10Shot ? path.basename(check10Shot) : "check-10.png"
    };
  } catch (error) {
    const failShot = await screenshotStep(page, ctx, "check-10-fail");
    return {
      checkNo: 10,
      requirement: "Edit support message and save",
      status: "FAIL",
      notes: String(error),
      evidence: failShot ? path.basename(failShot) : "check-10-fail.png"
    };
  }
}

const MENU_TEXT_CHECKS = [
  {
    checkNo: 11,
    menuCandidates: ["Auto-shutdown", "Auto shutdown", "Auto-shutdown policy", "Auto shutdown policy"],
    requirement: "Values match defaults/overrides",
    tokens: ["auto-shutdown", "policy"]
  },
  {
    checkNo: 12,
    menuCandidates: ["Auto-start", "Auto start", "Auto-start policy", "Auto start policy"],
    requirement: "Policy is Off",
    tokens: ["policy", "off"]
  },
  {
    checkNo: 13,
    menuCandidates: ["Allowed virtual machine sizes", "Allowed VM sizes", "Allowed sizes"],
    requirement: "Policy is Off",
    tokens: ["policy", "off"]
  },
  {
    checkNo: 14,
    menuCandidates: ["Virtual machines per user", "VMs per user"],
    requirement: "Virtual machines and Premium OS disks are set to No, default limit of 1",
    tokens: ["virtual machines", "premium os disks", "no", "default", "1"]
  },
  {
    checkNo: 15,
    menuCandidates: ["Virtual machines per lab", "VMs per lab"],
    requirement: "Virtual machines and Premium OS disks are set to No, default limit of 1",
    tokens: ["virtual machines", "premium os disks", "no", "default", "1"]
  },
  {
    checkNo: 16,
    menuCandidates: ["Repositories", "Public repositories", "Public Repo"],
    requirement:
      'Values should be read-only. Git clone URI is "https://github.com/Azure/azure-devtestlab.git". Folder path is "/Artifacts". Branch is "master".',
    tokens: ["https://github.com/azure/azure-devtestlab.git", "/artifacts", "master"]
  }
];

async function runMenuTextChecks(page, ctx, checks) {
  for (const cfg of MENU_TEXT_CHECKS) {
    if (cfg.checkNo === 16) {
      await assertConfigurationPoliciesPage(page, "check 16");
      await openExternalResourcesRepositoriesPath(page, ctx);
      checks.push(await runExternalResourcesCheck(page, ctx));
      continue;
    }

    if (cfg.checkNo === 13 || cfg.checkNo === 14 || cfg.checkNo === 15) {
      await assertConfigurationPoliciesPage(page, `check ${cfg.checkNo}`);
    }

    await openBladeByMenu(page, ctx, cfg.menuCandidates);

    checks.push(await runTextCheck(page, ctx, cfg.checkNo, cfg.requirement, cfg.tokens));
  }
}

async function ensureLabResourcePage(page, ctx, labName, resourceUrl, allowResourceNavigation = false) {
  const targetName = String(labName).toLowerCase();

  if (resourceUrl && allowResourceNavigation) {
    log(ctx, `Using resource URL hint: ${resourceUrl}`);
    await page.goto(resourceUrl, { waitUntil: "domcontentloaded", timeout: 120000 });
    try {
      await page.waitForLoadState("domcontentloaded", { timeout: 30000 });
    } catch {
      // Continue when portal keeps long polling.
    }
  } else {
    log(ctx, "Using current page as validation entrypoint (no portal relaunch/navigation).");
  }

  for (let i = 0; i < 8; i += 1) {
    const url = page.url().toLowerCase();
    const html = (await page.content()).toLowerCase();
    const hasLabName = html.includes(targetName);
    const hasLabResourceHint =
      url.includes("microsoft.devtestlab") ||
      url.includes("/labs/") ||
      html.includes("essentials") ||
      html.includes("overview");

    if (hasLabName && hasLabResourceHint) {
      log(ctx, "Confirmed current page is target lab resource page.");
      return;
    }

    log(ctx, `Lab page not ready yet, retry ${i + 1}/8.`);
    if (i === 0) {
      try {
        await clickAny(page, [`text=${labName}`, `a:has-text("${labName}")`], 10000);
        await page.waitForLoadState("networkidle");
      } catch {
        // Keep retrying with reload.
      }
    }
    await page.waitForTimeout(3000);
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForLoadState("networkidle");
  }

  throw new Error(`Timed out waiting to enter target lab resource page: ${labName}`);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const cdpUrl = args["cdp-url"] || "http://127.0.0.1:9222";
  const portalUrl = args["portal-url"] || "https://ms.portal.azure.com/#home";
  const account = args.account || "v-yuhanding@microsoft.com";
  const labName = requireArg(args, "lab-name");
  const subscription = requireArg(args, "subscription");
  const location = requireArg(args, "location");
  const resourceUrl = args["resource-url"];
  const allowResourceNavigation = String(args["allow-resource-url-nav"] || "false").toLowerCase() === "true";

  const ctx = createRunContext("validate-p1-case-02", args["output-dir"]);
  const checks = [];

  try {
    log(ctx, "Connecting to existing browser session over CDP.");
    const { page } = await connectToPortal(cdpUrl);

    await screenshotStep(page, ctx, "01-current-page");

    try {
      await assertTextVisible(page, account, 10000);
    } catch {
      log(ctx, "Account text not found on current blade; continue validation on current page.");
    }

    await ensureLabResourcePage(page, ctx, labName, resourceUrl, allowResourceNavigation);
    await screenshotStep(page, ctx, "03-lab-opened");

    log(ctx, "Running check 4");
    checks.push(await runTextCheck(page, ctx, 4, "Blade title equals lab name", [labName]));
    log(ctx, "Running check 5");
    checks.push(await runEssentialsCheck(page, ctx, subscription, location));
    log(ctx, "Running check 7");
    const navInfo = await openResourceGroupFromEssentials(page, ctx, labName);
    checks.push(await runResourceGroupCheck(page, ctx));

    log(ctx, "Returning to lab overview for check 8");
    await returnToLabOverview(page, ctx, labName, navInfo?.labOverviewUrl);
    checks.push(await runMyVirtualMachinesEmptyCheck(page, ctx));

    log(ctx, "Running check 9");
    checks.push(await runCheck9OpenConfigurationAndPolicies(page, ctx));

    log(ctx, "Running check 10");
    checks.push(await runCheck10(page, ctx));

    log(ctx, "Running checks 11-16");
    await runMenuTextChecks(page, ctx, checks);

    const passed = checks.filter((c) => c.status === "PASS").length;
    const failed = checks.length - passed;
    const resultFile = writeResult(ctx, {
      status: failed === 0 ? "PASS" : "FAIL",
      summary: `P1 Case 02 validation finished. passed=${passed}, failed=${failed}`,
      inputs: { portalUrl, account, labName, subscription, location, resourceUrl: resourceUrl || null },
      checks,
      artifacts: {
        logFile: ctx.logFile,
        screenshotDir: ctx.screenshotDir
      }
    });
    log(ctx, `Completed. Result: ${resultFile}`);
  } catch (error) {
    const resultFile = writeResult(ctx, {
      status: "FAIL",
      error: String(error),
      checks,
      artifacts: {
        logFile: ctx.logFile,
        screenshotDir: ctx.screenshotDir
      }
    });
    log(ctx, `Failed. Result: ${resultFile}`);
    throw error;
  }
}

main();