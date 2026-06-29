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
  splitCsv,
  writeResult
} from "./common.mjs";

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const portalUrl = args["portal-url"] || "https://ms.portal.azure.com/#home";
  const cdpUrl = args["cdp-url"] || "http://localhost:9222";
  const labName = requireArg(args, "lab-name");
  const vmName = requireArg(args, "vm-name");
  const artifactList = splitCsv(requireArg(args, "artifacts"));

  const ctx = createRunContext("install-artifacts", args["output-dir"]);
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

    await clickAny(page, [
      'button:has-text("Manage artifacts")',
      'button:has-text("Apply artifacts")',
      'text=Artifacts'
    ]);

    for (const artifact of artifactList) {
      log(ctx, `Selecting artifact: ${artifact}`);
      await fillAny(page, ['input[placeholder*="Search"]', 'input[aria-label*="Search"]'], artifact, 8000);
      await clickAny(page, [`text=${artifact}`], 10000);
      await screenshotStep(page, ctx, `artifact-${artifact.replace(/[^a-zA-Z0-9_-]/g, "_")}`);
    }

    await clickAny(page, ['button:has-text("Apply")', 'button:has-text("OK")', 'button:has-text("Save")']);
    await screenshotStep(page, ctx, "02-artifacts-submitted");

    const resultFile = writeResult(ctx, {
      status: "PASS",
      summary: "Artifact apply flow submitted.",
      inputs: { portalUrl, labName, vmName, artifactList },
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
