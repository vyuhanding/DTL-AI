import {
  clickAny,
  connectToPortal,
  createRunContext,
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

  const ctx = createRunContext("vm-auto-start", args["output-dir"]);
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
    await clickAny(page, ['text=Auto-start', 'text=Autostart', 'text=Startup policy']);
    await clickAny(page, ['label:has-text("On")', 'label:has-text("Enable")', 'input[type="checkbox"]']);
    await clickAny(page, ['button:has-text("Save")', 'button:has-text("Apply")']);

    await screenshotStep(page, ctx, "02-auto-start-enabled");

    const resultFile = writeResult(ctx, {
      status: "PASS",
      summary: "Auto-start setting updated.",
      inputs: { portalUrl, labName, vmName },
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
