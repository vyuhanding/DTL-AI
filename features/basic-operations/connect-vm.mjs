import {
  clickAny,
  connectToPortal,
  createRunContext,
  fillAny,
  gotoPortal,
  log,
  parseArgs,
  requireArg,
  screenshotStep,
  writeResult
} from "./common.mjs";

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const portalUrl = args["portal-url"] || "https://ms.portal.azure.com/#home";
  const cdpUrl = args["cdp-url"] || "http://localhost:9222";
  const labName = requireArg(args, "lab-name");
  const vmName = requireArg(args, "vm-name");
  const userName = requireArg(args, "user-name");
  const password = requireArg(args, "password");

  const ctx = createRunContext("connect-vm", args["output-dir"]);
  let page;

  try {
    ({ page } = await connectToPortal(cdpUrl));
    await gotoPortal(page, portalUrl);
    await screenshotStep(page, ctx, "01-portal-home");

    log(ctx, `Searching lab: ${labName}`);
    await clickAny(page, ['button:has-text("Search")', 'input[placeholder*="Search"]', 'input[aria-label*="Search"]']);
    await page.keyboard.type(labName);
    await page.keyboard.press("Enter");
    await clickAny(page, [`text=${labName}`], 20000);

    log(ctx, `Opening VM: ${vmName}`);
    await clickAny(page, [`text=${vmName}`], 20000);
    await clickAny(page, ['button:has-text("Connect")', 'text=Connect']);
    await screenshotStep(page, ctx, "02-connect-clicked");

    const credentialHandled = [];
    try {
      await fillAny(page, ['input[aria-label*="User name"]', 'input[name*="user"]'], userName, 5000);
      credentialHandled.push("username");
    } catch {
      // Some flows use native RDP/SSH dialogs.
    }
    try {
      await fillAny(page, ['input[aria-label*="Password"]', 'input[type="password"]'], password, 5000);
      credentialHandled.push("password");
    } catch {
      // Some flows use native RDP/SSH dialogs.
    }

    await screenshotStep(page, ctx, "03-connect-flow");

    const resultFile = writeResult(ctx, {
      status: "PASS",
      summary: "Connect action triggered. Credentials filled in portal when input fields were available.",
      inputs: { portalUrl, labName, vmName, userName },
      details: { credentialHandled },
      artifacts: { logFile: ctx.logFile, screenshotDir: ctx.screenshotDir }
    });
    log(ctx, `Completed successfully. Result: ${resultFile}`);
  } catch (error) {
    if (page) {
      await screenshotStep(page, ctx, "99-error");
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
