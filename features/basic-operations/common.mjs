import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

export function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (!token.startsWith("--")) {
      continue;
    }
    const key = token.slice(2);
    const next = argv[i + 1];
    if (!next || next.startsWith("--")) {
      args[key] = true;
      continue;
    }
    args[key] = next;
    i += 1;
  }
  return args;
}

export function nowStamp() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const mi = String(d.getMinutes()).padStart(2, "0");
  const ss = String(d.getSeconds()).padStart(2, "0");
  return `${yyyy}${mm}${dd}-${hh}${mi}${ss}`;
}

export function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

export function createRunContext(operation, baseDirArg) {
  const baseDir = baseDirArg || path.resolve("test-report");
  const stamp = nowStamp();
  const runDir = path.join(baseDir, `${operation}-${stamp}`);
  const screenshotDir = path.join(runDir, "screenshots");
  ensureDir(screenshotDir);

  const logFile = path.join(runDir, "run.log");
  const resultFile = path.join(runDir, "result.json");

  return {
    operation,
    stamp,
    baseDir,
    runDir,
    screenshotDir,
    logFile,
    resultFile,
    logs: []
  };
}

export function log(ctx, message) {
  const line = `[${new Date().toISOString()}] ${message}`;
  ctx.logs.push(line);
  fs.appendFileSync(ctx.logFile, `${line}\n`, "utf-8");
  process.stdout.write(`${line}\n`);
}

export async function connectToPortal(cdpUrl, options = {}) {
  const { createNewPage = true } = options;
  const browser = await chromium.connectOverCDP(cdpUrl || "http://127.0.0.1:9222");
  const context = browser.contexts()[0] || (await browser.newContext());

  // Default behavior keeps isolated tabs per run; callers can opt in to reuse.
  let page;
  if (createNewPage) {
    page = await context.newPage();
  } else {
    const openPages = context.pages().filter((p) => !p.isClosed());
    page = openPages[0] || (await context.newPage());
  }

  page.on("dialog", async (dialog) => {
    try {
      await dialog.dismiss();
    } catch {
      // Ignore dialog race conditions from portal blades.
    }
  });
  return { browser, context, page };
}

export async function gotoPortal(page, portalUrl) {
  await page.goto(portalUrl, { waitUntil: "domcontentloaded", timeout: 120000 });
}

export async function screenshotStep(page, ctx, name) {
  const file = path.join(ctx.screenshotDir, `${name}.png`);
  try {
    await page.screenshot({ path: file, fullPage: true, timeout: 15000 });
  } catch (error) {
    try {
      await page.screenshot({ path: file, fullPage: false, timeout: 8000 });
    } catch {
      // Do not fail the whole flow because screenshot capture can time out on portal pages.
      return null;
    }
  }
  return file;
}

export async function clickAny(page, selectors, timeoutMs = 10000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const frames = page.frames();
    for (const frame of frames) {
      for (const selector of selectors) {
        try {
          const locator = frame.locator(selector);
          const count = await locator.count();
          if (count === 0) {
            continue;
          }
          const maxTry = Math.min(count, 8);
          for (let i = 0; i < maxTry; i += 1) {
            const candidate = locator.nth(i);
            try {
              await candidate.waitFor({ state: "visible", timeout: 800 });
              await candidate.click({ timeout: 3000 });
              return selector;
            } catch {
              // Try next matching element for this selector.
            }
          }
        } catch {
          // Keep trying other selectors until deadline.
        }
      }
    }
    await page.waitForTimeout(1000);
  }
  throw new Error(`No clickable selector found. Tried: ${selectors.join(" | ")}`);
}

export async function fillAny(page, selectors, value, timeoutMs = 10000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const frames = page.frames();
    for (const frame of frames) {
      for (const selector of selectors) {
        try {
          const locator = frame.locator(selector);
          const count = await locator.count();
          if (count === 0) {
            continue;
          }
          const maxTry = Math.min(count, 8);
          for (let i = 0; i < maxTry; i += 1) {
            const candidate = locator.nth(i);
            try {
              await candidate.waitFor({ state: "visible", timeout: 800 });
              await candidate.fill(value, { timeout: 3000 });
              return selector;
            } catch {
              // Try next matching element for this selector.
            }
          }
        } catch {
          // Keep trying other selectors until deadline.
        }
      }
    }
    await page.waitForTimeout(1000);
  }
  throw new Error(`No fillable selector found. Tried: ${selectors.join(" | ")}`);
}

export async function assertTextVisible(page, text, timeoutMs = 15000) {
  const locator = page.locator(`text=${text}`).first();
  await locator.waitFor({ state: "visible", timeout: timeoutMs });
}

export function writeResult(ctx, payload) {
  const body = {
    operation: ctx.operation,
    stamp: ctx.stamp,
    runDir: ctx.runDir,
    ...payload
  };
  fs.writeFileSync(ctx.resultFile, `${JSON.stringify(body, null, 2)}\n`, "utf-8");
  return ctx.resultFile;
}

export function requireArg(args, key) {
  const value = args[key];
  if (!value || value === true) {
    throw new Error(`Missing required argument: --${key}`);
  }
  return value;
}

export function splitCsv(value) {
  if (!value) {
    return [];
  }
  return String(value)
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
}
