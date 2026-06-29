import {
  assertTextVisible,
  clickAny,
  connectToPortal,
  createRunContext,
  fillAny,
  gotoPortal,
  log,
  parseArgs,
  screenshotStep,
  writeResult
} from "./common.mjs";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";

const DEFAULT_ACCOUNT = "v-yuhanding@microsoft.com";

const EMAIL_INPUT_SELECTORS = [
  'input[type="email"]',
  'input[name="loginfmt"]',
  'input[placeholder*="Email"]',
  'input[placeholder*="phone"]'
];

const NEXT_BUTTON_SELECTORS = [
  'input[type="submit"]',
  'button:has-text("Next")',
  'button:has-text("下一步")'
];

const PASSWORD_INPUT_SELECTORS = [
  'input[type="password"]',
  'input[name="passwd"]',
  'input[placeholder*="Password"]',
  'input[placeholder*="密码"]'
];

const SIGNIN_BUTTON_SELECTORS = [
  'input[type="submit"]',
  'button:has-text("Sign in")',
  'button:has-text("登录")'
];

const POST_LOGIN_PROMPT_SELECTORS = [
  'input[value="No"]',
  'button:has-text("No")',
  'button:has-text("否")',
  'button:has-text("Continue")',
  'button:has-text("继续")'
];

const ACCOUNT_MENU_SELECTORS = [
  '#fxs-avatarmenu-button',
  'button[aria-label*="Account menu"]',
  'button:has-text("@")',
  'div[role="button"][aria-label*="Account"]'
];

function getCdpPort(cdpUrl) {
  try {
    const parsed = new URL(cdpUrl);
    return Number(parsed.port || 9222);
  } catch {
    return 9222;
  }
}

async function isCdpEndpointReady(cdpUrl) {
  try {
    const parsed = new URL(cdpUrl);
    const probeUrl = `${parsed.protocol}//${parsed.host}/json/version`;
    const res = await fetch(probeUrl, { method: "GET" });
    return res.ok;
  } catch {
    return false;
  }
}

async function waitForCdpReady(cdpUrl, timeoutMs = 20000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await isCdpEndpointReady(cdpUrl)) {
      return true;
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  return false;
}

function resolveEdgeCandidates() {
  const pf = process.env.ProgramFiles || "C:\\Program Files";
  const pfx86 = process.env["ProgramFiles(x86)"] || "C:\\Program Files (x86)";
  const localApp = process.env.LOCALAPPDATA || "";

  const candidates = [
    path.join(pf, "Microsoft", "Edge", "Application", "msedge.exe"),
    path.join(pfx86, "Microsoft", "Edge", "Application", "msedge.exe"),
    localApp ? path.join(localApp, "Microsoft", "Edge", "Application", "msedge.exe") : "",
    "msedge.exe"
  ].filter(Boolean);

  return [...new Set(candidates)];
}

async function launchDetached(command, args) {
  return await new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      detached: true,
      stdio: "ignore",
      windowsHide: false
    });

    child.once("error", reject);
    child.once("spawn", () => {
      child.unref();
      resolve(true);
    });
  });
}

async function startEdgeForCdp(cdpPort, userDataDir, startUrl) {
  const edgeArgs = [
    `--user-data-dir=${userDataDir}`,
    `--remote-debugging-port=${cdpPort}`,
    startUrl || "https://ms.portal.azure.com/#home"
  ];

  const candidates = resolveEdgeCandidates();
  for (const exe of candidates) {
    if (exe.includes("\\") && !fs.existsSync(exe)) {
      continue;
    }
    try {
      await launchDetached(exe, edgeArgs);
      return true;
    } catch {
      // Try next candidate.
    }
  }

  try {
    const quotedArgs = edgeArgs.map((x) => `"${x}"`).join(" ");
    await launchDetached("cmd.exe", ["/c", `start "" msedge ${quotedArgs}`]);
    return true;
  } catch {
    return false;
  }
}

async function launchEdgeAndWaitForCdp(ctx, {
  cdpUrl,
  cdpPort,
  userDataDir,
  portalUrl,
  launchMessage,
  launchFailMessage,
  readyFailMessage
}) {
  fs.mkdirSync(userDataDir, { recursive: true });

  log(ctx, launchMessage);
  const launched = await startEdgeForCdp(cdpPort, userDataDir, portalUrl);
  if (!launched) {
    throw new Error(launchFailMessage);
  }

  const ready = await waitForCdpReady(cdpUrl, 25000);
  if (!ready) {
    throw new Error(readyFailMessage);
  }
}

async function ensureBrowserForCdp(ctx, cdpUrl, portalUrl, autoStartBrowser, forceNewBrowser = false) {
  void portalUrl;
  if (forceNewBrowser) {
    if (!autoStartBrowser) {
      throw new Error("force-new-browser mode requires browser auto start. Do not set --auto-start-browser=false.");
    }

    if (await isCdpEndpointReady(cdpUrl)) {
      throw new Error(
        `CDP endpoint already has an active browser session: ${cdpUrl}. ` +
          "For isolated runs, provide a different --cdp-url (for example: http://127.0.0.1:9333)."
      );
    }

    const cdpPort = getCdpPort(cdpUrl);
    const userDataDir = path.join(os.tmpdir(), `edge-cdp-profile-${cdpPort}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`);
    await launchEdgeAndWaitForCdp(ctx, {
      cdpUrl,
      cdpPort,
      userDataDir,
      portalUrl,
      launchMessage: `Starting a fresh Edge process for an isolated session on port ${cdpPort}.`,
      launchFailMessage: "Unable to start Edge automatically for isolated CDP session.",
      readyFailMessage: `Failed to start isolated CDP browser on ${cdpUrl} within timeout.`
    });
    return true;
  }

  if (await isCdpEndpointReady(cdpUrl)) {
    return false;
  }

  if (!autoStartBrowser) {
    throw new Error(`CDP endpoint not reachable: ${cdpUrl}`);
  }

  const cdpPort = getCdpPort(cdpUrl);
  const userDataDir = path.join(os.tmpdir(), `edge-cdp-profile-${cdpPort}`);
  await launchEdgeAndWaitForCdp(ctx, {
    cdpUrl,
    cdpPort,
    userDataDir,
      portalUrl,
      launchMessage: `CDP endpoint unavailable. Starting Edge with remote debugging on port ${cdpPort}.`,
    launchFailMessage: "Unable to start Edge automatically for CDP.",
    readyFailMessage: `Failed to start CDP browser on ${cdpUrl} within timeout.`
  });
  return true;
}

function buildSwitchAccountSelectors(targetAccount) {
  return [
    `text=${targetAccount}`,
    'button:has-text("Switch account")',
    'a:has-text("Switch account")',
    'text=Switch account',
    'text=切换账号'
  ];
}

async function selectSinglePortalPage(context, preferredPage, portalUrl) {
  if (preferredPage && !preferredPage.isClosed()) {
    return preferredPage;
  }

  const openPages = context.pages().filter((p) => !p.isClosed());
  const portalHost = new URL(portalUrl).host;
  const portalPages = openPages.filter((p) => {
    try {
      return p.url().includes(portalHost);
    } catch {
      return false;
    }
  });

  return portalPages[0] || openPages[0] || (await context.newPage());
}

function finishRun(ctx, payload, exitCode) {
  const resultFile = writeResult(ctx, payload);
  const statusText = payload.status === "PASS" ? "Completed successfully" : "Failed";
  log(ctx, `${statusText}. Result: ${resultFile}`);
  process.exit(exitCode);
}

async function maybeInteractiveLogin(page, ctx, username, password) {
  const currentUrl = page.url();
  const onLoginPage =
    /login\.microsoftonline\.com/i.test(currentUrl) ||
    /login\.live\.com/i.test(currentUrl) ||
    /signin/i.test(currentUrl);

  if (!onLoginPage) {
    return;
  }

  log(ctx, "Detected login page, starting sign-in flow.");

  if (!username) {
    throw new Error(
      "Portal requires sign-in. Provide --username (and optionally --password), or sign in once manually then rerun."
    );
  }

  await fillAny(
    page,
    EMAIL_INPUT_SELECTORS,
    username,
    30000
  );
  await clickAny(page, NEXT_BUTTON_SELECTORS, 30000);

  if (password) {
    await fillAny(page, PASSWORD_INPUT_SELECTORS, password, 30000);
    await clickAny(page, SIGNIN_BUTTON_SELECTORS, 30000);
  }

  // Handle possible prompts after sign-in.
  try {
    await clickAny(page, POST_LOGIN_PROMPT_SELECTORS, 10000);
  } catch {
    // Prompt may not appear.
  }
}

async function switchAccountIfNeeded(page, ctx, targetAccount) {
  if (!targetAccount) {
    return;
  }

  try {
    await assertTextVisible(page, targetAccount, 8000);
    log(ctx, `Target account already active: ${targetAccount}`);
    return;
  } catch {
    log(ctx, `Target account not visible yet, attempting account switch: ${targetAccount}`);
  }

  try {
    await clickAny(page, ACCOUNT_MENU_SELECTORS, 30000);
  } catch {
    log(ctx, "Account menu is not available in current portal layout, continuing without explicit account switch.");
    return;
  }

  try {
    await clickAny(page, buildSwitchAccountSelectors(targetAccount), 30000);

    await assertTextVisible(page, targetAccount, 30000);
    log(ctx, `Switched to target account: ${targetAccount}`);
  } catch {
    log(ctx, "Could not complete explicit account switch, continuing with current signed-in account.");
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));

  const cdpUrl = args["cdp-url"] || "http://127.0.0.1:9222";
  const portalUrl = args["portal-url"] || "https://ms.portal.azure.com/#home";
  const targetAccount = args.account || args["target-account"] || DEFAULT_ACCOUNT;
  const username = args.username || targetAccount;
  const password = args.password;
  const autoStartBrowser = args["auto-start-browser"] !== "false";
  const forceNewBrowser = args["force-new-browser"] === "true";

  const ctx = createRunContext("login-azure-account", args["output-dir"]);
  let page;
  let context;
  let autoStartedBrowser = false;

  const ensurePortalPage = async () => {
    if (!page || page.isClosed()) {
      ({ context, page } = await connectToPortal(cdpUrl, { createNewPage: false }));
      page = await selectSinglePortalPage(context, page, portalUrl);
    }
    await gotoPortal(page, portalUrl);
  };

  try {
    autoStartedBrowser = await ensureBrowserForCdp(ctx, cdpUrl, portalUrl, autoStartBrowser, forceNewBrowser);

    log(ctx, "Connecting to existing browser session over CDP.");
    ({ context, page } = await connectToPortal(cdpUrl, { createNewPage: false }));
    page = await selectSinglePortalPage(context, page, portalUrl);
    log(ctx, "Login tab strategy: reuse one existing tab; create one only when no tab exists.");

    await ensurePortalPage();
    await screenshotStep(page, ctx, "01-portal-open");

    await maybeInteractiveLogin(page, ctx, username, password);

    // Return to portal home after login flow redirects.
    await ensurePortalPage();
    await screenshotStep(page, ctx, "02-portal-home");

    if (page.isClosed()) {
      await ensurePortalPage();
    }
    await switchAccountIfNeeded(page, ctx, targetAccount);
    await screenshotStep(page, ctx, "03-account-ready");

    finishRun(ctx, {
      status: "PASS",
      summary: targetAccount
        ? `Azure portal ready with target account: ${targetAccount}`
        : "Azure portal ready.",
      inputs: {
        cdpUrl,
        portalUrl,
        targetAccount: targetAccount || null,
        username: username || null,
        hasPassword: Boolean(password),
        autoStartedBrowser,
        forceNewBrowser
      },
      artifacts: {
        logFile: ctx.logFile,
        screenshotDir: ctx.screenshotDir
      }
    }, 0);
  } catch (error) {
    if (page) {
      await screenshotStep(page, ctx, "99-error");
    }
    finishRun(ctx, {
      status: "FAIL",
      error: String(error),
      artifacts: {
        logFile: ctx.logFile,
        screenshotDir: ctx.screenshotDir
      }
    }, 1);
  }
}

main();
