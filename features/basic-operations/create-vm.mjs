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
import { randomInt } from "node:crypto";

const VM_NAME_SELECTORS = [
  'input[aria-label*="Virtual machine name"]',
  'input[name*="virtualMachineName"]'
];

const USER_NAME_SELECTORS = [
  'input[aria-label*="User name"]',
  'input[name*="user"]'
];

const PASSWORD_INPUT_SELECTORS = [
  'input[type="password"]',
  'input[aria-label*="Password" i]',
  'input[placeholder*="Password" i]',
  'input[name*="password" i]',
  'input[id*="password" i]'
];

const CONFIRM_PASSWORD_SELECTORS = [
  'input[aria-label*="Confirm password" i]',
  'input[placeholder*="Confirm password" i]',
  'input[name*="confirm" i]',
  'input[id*="confirm" i]'
];

const NOTIFICATION_SELECTORS = [
  'button[aria-label*="Notifications" i]',
  'button:has-text("Notifications")',
  '[title*="Notifications" i]',
  'i[aria-label*="Notifications" i]'
];

const REFRESH_SELECTORS = [
  'button:has-text("Refresh")',
  'button[aria-label*="Refresh" i]',
  '[title*="Refresh" i]'
];

const ADD_VM_SELECTORS = [
  'button:has-text("+ Add")',
  'button:has-text("Add")',
  'button:has-text("Add virtual machine")',
  'button:has-text("Create")',
  'text=+ Add',
  'text=Add virtual machine',
  'text=Add'
];

const ADD_VM_COMMAND_BAR_SELECTORS = [
  'div[role="toolbar"] button:has-text("+ Add")',
  'div[role="toolbar"] button:has-text("Add")',
  '[aria-label*="Command bar" i] button:has-text("+ Add")',
  '[aria-label*="Command bar" i] button:has-text("Add")',
  'div[class*="fxc-toolbar"] button:has-text("+ Add")',
  'div[class*="fxc-toolbar"] button:has-text("Add")',
  'button[aria-label*="Add virtual machine" i]',
  'button[title*="Add virtual machine" i]'
];

const CREATE_ACTION_SELECTORS = [
  'button:has-text("Create")',
  '[role="button"][title="Create"]',
  '[role="button"][aria-label="Create"]',
  'div[role="button"]:has-text("Create")'
];

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const portalUrl = args["portal-url"] || "https://ms.portal.azure.com/#home";
  const cdpUrl = args["cdp-url"] || "http://localhost:9222";
  const labName = requireArg(args, "lab-name");
  const vmName = args["vm-name"];
  const userName = args["user-name"];
  const vmOsHint = (args["vm-os"] || "").toLowerCase();
  const tabIndexRaw = args["tab-index"];
  const secretName = (args["secret-name"] || "").trim();
  const secretValue =
    args["secret-value"] ||
    args.password ||
    `Ding@Test${new Date().getFullYear()}!`;

  const ctx = createRunContext("create-vm", args["output-dir"]);
  let page;

  try {
    const { context, page: connectedPage } = await connectToPortal(cdpUrl, { createNewPage: false });
    page = await pickPortalPageForCreateVm(context, connectedPage, ctx, { tabIndex: tabIndexRaw });

    await gotoPortal(page, portalUrl);
    await screenshotStep(page, ctx, "01-portal-home");

    await openLabFromPortal(page, ctx, labName);

    await openAddVmFlowAndSelectImage(page, ctx, vmOsHint);

    let effectiveVmName = await useProvidedOrDefaultInput(page, ctx, {
      providedValue: vmName,
      selectors: VM_NAME_SELECTORS,
      fieldName: "Virtual machine name"
    });

    const effectiveUserName = await useProvidedOrDefaultInput(page, ctx, {
      providedValue: userName,
      selectors: USER_NAME_SELECTORS,
      fieldName: "User name"
    });

    const passwordHandling = await useSecretOrRandomPassword(page, ctx, {
      secretName,
      secretValue
    });

    const passwordReady = await waitForPasswordSectionReady(page, ctx, {
      mode: passwordHandling.mode,
      secretName
    });
    if (!passwordReady) {
      throw new Error(`Password section was not ready in mode=${passwordHandling.mode}.`);
    }

    if (!effectiveVmName) {
      effectiveVmName = await waitForVisibleVmName(page, 8000);
      if (effectiveVmName) {
        log(ctx, `Recovered visible VM name before submit: ${effectiveVmName}`);
      }
    }

    log(ctx, "Validating ARM template before Create.");
    const createClickedAfterArm = await validateArmTemplate(page, ctx, {
      expectedVmName: effectiveVmName,
      passwordMode: passwordHandling.mode,
      secretName
    });

    if (!createClickedAfterArm) {
      await clickAny(page, CREATE_ACTION_SELECTORS);
    }

    if (!effectiveVmName) {
      throw new Error("Unable to determine VM name after clicking Create.");
    }

    log(ctx, `Waiting for VM to appear in list: ${effectiveVmName}`);
    await waitForVmAppearsInLab(page, effectiveVmName, ctx, 240000);

    log(ctx, `Tracking VM status flow: ${effectiveVmName}`);
    const statusFlow = await waitForVmStatusFlow(page, effectiveVmName, vmOsHint, ctx, 900000);

    log(ctx, `Waiting for creation success notification: ${effectiveVmName}`);
    const notificationText = await waitForVmCreateSuccessNotification(page, effectiveVmName, ctx, 600000);

    await screenshotStep(page, ctx, "02-vm-submit");

    const resultFile = writeResult(ctx, {
      status: "PASS",
      summary: "VM creation flow submitted successfully.",
      inputs: {
        portalUrl,
        labName,
        vmName: effectiveVmName || "<portal-default>",
        userName: effectiveUserName || "<portal-default>",
        vmOsHint: vmOsHint || "<auto>",
        passwordMode: passwordHandling.mode,
        passwordSecretName: passwordHandling.mode === "secret" ? (passwordHandling.selectedSecretName || "<auto-selected>") : null
      },
      observed: {
        statusFlow,
        notification: notificationText
      },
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

async function pickPortalPageForCreateVm(context, fallbackPage, ctx, options = {}) {
  const pages = context.pages().filter((p) => !p.isClosed());
  if (pages.length === 0) {
    throw new Error("No available page found in current browser session.");
  }

  const tabIndexValue = Number.parseInt(String(options.tabIndex || ""), 10);
  if (Number.isInteger(tabIndexValue) && tabIndexValue > 0) {
    const zeroBased = tabIndexValue - 1;
    if (zeroBased >= pages.length) {
      throw new Error(
        `Requested --tab-index=${tabIndexValue}, but only ${pages.length} open tab(s) found in this browser session.`
      );
    }
    const selectedPage = pages[zeroBased];
    try {
      await selectedPage.bringToFront();
    } catch {
      // Continue even if bringToFront fails; actions still target this page object.
    }
    log(ctx, `Using explicit tab binding: --tab-index=${tabIndexValue}`);
    return selectedPage;
  }

  if (fallbackPage && !fallbackPage.isClosed()) {
    log(ctx, "Using current connected page from login session.");
    return fallbackPage;
  }

  const portalPage = pages.find((p) => {
    try {
      return p.url().includes("ms.portal.azure.com");
    } catch {
      return false;
    }
  });

  if (portalPage) {
    log(ctx, "Fallback to an available portal page in current session.");
    return portalPage;
  }

  log(ctx, "Fallback to the first available page in current session.");
  return pages[0];
}

async function useSecretOrRandomPassword(page, ctx, { secretName, secretValue }) {
  await enableSavedSecretMode(page, ctx);

  const secretStatus = await tryPickSecret(page, secretName, 12000);

  if (secretStatus.status === "found") {
    const secretReady = await waitForPasswordSectionReady(page, ctx, { mode: "secret", secretName }, 4000);
    if (secretReady) {
      const selectedName = secretStatus.optionLabel || "<auto-selected>";
      log(ctx, `Using existing secret from store: ${selectedName}`);
      return { mode: "secret", selectedSecretName: selectedName };
    }
    log(ctx, `A secret was found in store but did not apply correctly.`);
  }

  if (secretStatus.status !== "missing") {
    throw new Error(
      "Unable to confirm whether secret store has usable secrets; refusing to switch to manual password mode."
    );
  }

  const generatedPassword =
    secretValue && String(secretValue).trim()
      ? String(secretValue).trim()
      : generateStrongPassword();
  await ensureManualPasswordMode(page, ctx);
  log(ctx, "Confirmed secret store has no usable secret. Filling a new random password in VM form.");
  const filled = await fillPasswordDirectly(page, generatedPassword, 20000);
  if (!filled) {
    throw new Error("Unable to fill password fields after secret lookup failed.");
  }

  return { mode: "manual", selectedSecretName: null };
}

async function enableSavedSecretMode(page, ctx) {
  await waitForCreateLabResourcePage(page, 10000);
  const state = await setSavedSecretCheckboxState(page, true);
  if (state === "changed") {
    log(ctx, "Switched to saved secret mode.");
    return;
  }
  if (state === "already") {
    log(ctx, "Saved secret mode was already enabled.");
    return;
  }
  log(ctx, "Saved secret mode control not found; keep current selection.");
}

async function ensureManualPasswordMode(page, ctx) {
  const state = await setSavedSecretCheckboxState(page, false);
  if (state === "changed") {
    log(ctx, "Switched to manual password mode.");
  } else if (state === "already") {
    log(ctx, "Manual password mode was already active.");
  } else {
    log(ctx, "Manual password option not found; continue filling directly.");
  }

  await waitForManualPasswordInputs(page, 8000);
}

async function waitForCreateLabResourcePage(page, timeoutMs = 10000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    for (const frame of page.frames()) {
      try {
        const text = normalizeText(await frame.textContent("body")).toLowerCase();
        if (text.includes("create lab resource") || text.includes("创建实验室资源")) {
          return true;
        }
      } catch {
        // Continue.
      }
    }
    await page.waitForTimeout(300);
  }
  return false;
}

async function setSavedSecretCheckboxState(page, desiredChecked) {
  const labels = ["use a saved secret", "use secrets from my secret store"];
  for (const frame of page.frames()) {
    if (!(await isCreateVmFrame(frame))) {
      continue;
    }

    try {
      const label = frame.locator('label.azc-form-label').filter({ hasText: /Use a saved secret|Use secrets from my secret store/i }).first();
      if ((await label.count()) > 0) {
        const targetId = await label.getAttribute("for");
        if (targetId) {
          const checkbox = frame.locator(`[id="${targetId}"]`).first();
          if ((await checkbox.count()) > 0) {
            const checked = await checkbox.evaluate((node) => {
              if (node instanceof HTMLInputElement) {
                return !!node.checked;
              }
              const ariaChecked = node.getAttribute("aria-checked");
              return ariaChecked === "true";
            });
            if (checked === desiredChecked) {
              return "already";
            }
            await label.click({ timeout: 1500 });
            await page.waitForTimeout(300);
            return "changed";
          }
        }
      }
    } catch {
      // Fall back to generic DOM inspection below.
    }

    try {
      const result = await frame.evaluate((texts, nextChecked) => {
        const normalize = (value) => String(value || "").replace(/\s+/g, " ").trim().toLowerCase();
        const matchesText = (value) => texts.some((text) => normalize(value).includes(text));
        const isChecked = (node) => {
          if (!node) {
            return false;
          }
          if (node instanceof HTMLInputElement) {
            return !!node.checked;
          }
          const ariaChecked = node.getAttribute("aria-checked");
          if (ariaChecked === "true") {
            return true;
          }
          if (ariaChecked === "false") {
            return false;
          }
          return node.classList.contains("is-checked") || node.classList.contains("checked");
        };
        const clickNode = (node) => {
          if (!node) {
            return false;
          }
          const target = node instanceof HTMLInputElement ? node : node;
          target.click();
          return true;
        };
        const collectContext = (node) => {
          const parts = [];
          let current = node;
          for (let depth = 0; current && depth < 5; depth += 1) {
            if (current instanceof HTMLElement) {
              parts.push(current.innerText || current.textContent || "");
            }
            current = current.parentElement;
          }
          return normalize(parts.join(" "));
        };

        const checkboxNodes = Array.from(document.querySelectorAll('input[type="checkbox"], [role="checkbox"]'));
        for (const node of checkboxNodes) {
          const context = collectContext(node);
          if (!matchesText(context)) {
            continue;
          }
          if (isChecked(node) === nextChecked) {
            return "already";
          }
          clickNode(node);
          return "changed";
        }

        const textNodes = Array.from(document.querySelectorAll("label, span, div"));
        for (const node of textNodes) {
          const text = normalize(node.textContent || "");
          if (!matchesText(text)) {
            continue;
          }

          const container = node.closest("label, div, section, form, li") || node.parentElement;
          const checkbox = container?.querySelector('input[type="checkbox"], [role="checkbox"]') ||
            container?.previousElementSibling?.querySelector?.('input[type="checkbox"], [role="checkbox"]') ||
            container?.parentElement?.querySelector?.('input[type="checkbox"], [role="checkbox"]');
          if (!checkbox) {
            continue;
          }
          if (isChecked(checkbox) === nextChecked) {
            return "already";
          }
          clickNode(checkbox);
          return "changed";
        }

        return "missing";
      }, labels, desiredChecked);

      if (result === "changed" || result === "already") {
        return result;
      }
    } catch {
      // Continue checking other frames.
    }
  }
  return "missing";
}

async function waitForManualPasswordInputs(page, timeoutMs = 8000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    for (const frame of page.frames()) {
      try {
        if (!(await isCreateVmFrame(frame))) {
          continue;
        }
        const passwordInputs = frame.locator(PASSWORD_INPUT_SELECTORS.join(", "));
        const count = await passwordInputs.count();
        let visibleCount = 0;
        for (let i = 0; i < Math.min(count, 8); i += 1) {
          if (await passwordInputs.nth(i).isVisible()) {
            visibleCount += 1;
          }
        }
        if (visibleCount > 0) {
          return true;
        }
      } catch {
        // Continue polling.
      }
    }
    await page.waitForTimeout(300);
  }
  return false;
}

async function isCreateVmFrame(frame) {
  try {
    const text = normalizeText(await frame.textContent("body")).toLowerCase();
    return (
      text.includes("create lab resource") ||
      text.includes("create virtual machine") ||
      text.includes("创建实验室资源") ||
      text.includes("创建虚拟机")
    );
  } catch {
    return false;
  }
}

async function tryPickSecret(page, secretName, timeoutMs = 5000) {
  const preferredSecret = String(secretName || "").trim().toLowerCase();
  const looksLikePlaceholder = (value) =>
    /^(pick|select|none|n\/a|not available|no secret|choose|请选择|选择|无|没有)/i.test(String(value || "").trim());
  const looksLikeEmptyState = (value) =>
    /^(no results were found\.?|no results\.?|no available items\.?|none|no secret|not available|empty|无结果|没有结果)/i.test(
      String(value || "").trim()
    );

  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const frames = page.frames();
    for (const frame of frames) {
      if (!(await isCreateVmFrame(frame))) {
        continue;
      }

      const secretSelect = frame.locator(
        'select[aria-label*="secret" i], select[name*="secret" i], select[id*="secret" i]'
      ).first();
      try {
        const count = await secretSelect.count();
        if (count > 0) {
          const options = secretSelect.locator("option");
          const optionCount = await options.count();
          if (optionCount > 0) {
            const availableOptions = [];
            for (let i = 0; i < optionCount; i += 1) {
              const label = ((await options.nth(i).textContent()) || "").trim();
              if (!label) {
                continue;
              }
              if (!looksLikePlaceholder(label)) {
                availableOptions.push(label);
              }
              if (preferredSecret && label.toLowerCase().includes(preferredSecret)) {
                await secretSelect.selectOption({ label });
                return { status: "found", source: "select-option", optionLabel: label };
              }
            }
            if (availableOptions.length > 0) {
              await secretSelect.selectOption({ label: availableOptions[0] });
              return { status: "found", source: "select-option-first", optionLabel: availableOptions[0] };
            }
            return { status: "missing", source: "select-placeholder-only" };
          }
        }
      } catch {
        // Continue looking in other frames/selectors.
      }

      const secretCombobox = frame.locator('[role="combobox"][aria-label*="Secret" i]').first();
      try {
        if ((await secretCombobox.count()) > 0 && (await secretCombobox.isVisible())) {
          try {
            await secretCombobox.click({ timeout: 1200 });
            await page.waitForTimeout(400);
          } catch {
            // Keep inspecting current popup state.
          }

          const popupId = await secretCombobox.getAttribute("aria-controls");
          const popup = popupId ? page.locator(`[id="${popupId}"]`).first() : null;
          if (popup && (await popup.count()) > 0) {
            const popupText = normalizeText(await popup.textContent());
            if (popupText && looksLikeEmptyState(popupText)) {
              return { status: "missing", source: "combobox-popup-empty", availableOptions: [] };
            }
          }

          const optionLocators = popup && (await popup.count()) > 0
            ? popup.locator('[role="option"], [role="treeitem"], li[role="option"], .fxc-search-no-result')
            : page.locator('[role="option"], [role="treeitem"], li[role="option"], .fxc-search-no-result');
          const optionCount = await optionLocators.count();
          const visibleOptions = [];
          for (let i = 0; i < Math.min(optionCount, 30); i += 1) {
            const option = optionLocators.nth(i);
            if (!(await option.isVisible())) {
              continue;
            }
            const text = normalizeText(await option.textContent());
            if (!text) {
              continue;
            }
            visibleOptions.push(text);
            if (preferredSecret && text.toLowerCase().includes(preferredSecret)) {
              await option.click({ timeout: 1200 });
              return { status: "found", source: "combobox-option", optionLabel: text };
            }
          }

          if (visibleOptions.length > 0) {
            if (visibleOptions.every((text) => looksLikeEmptyState(text) || looksLikePlaceholder(text))) {
              return { status: "missing", source: "combobox-empty", availableOptions: [] };
            }
            await optionLocators.nth(0).click({ timeout: 1200 }).catch(() => {});
            return { status: "found", source: "combobox-option-first", optionLabel: visibleOptions[0] };
          }

          const comboText = normalizeText(await secretCombobox.textContent());
          if (comboText && (!preferredSecret || comboText.toLowerCase().includes(preferredSecret))) {
            return { status: "found", source: "combobox-value", optionLabel: comboText };
          }
        }
      } catch {
        // Continue looking.
      }

      const secretInput = frame.locator('input[aria-label*="secret" i], input[placeholder*="secret" i]').first();
      try {
        const inputCount = await secretInput.count();
        if (inputCount > 0) {
          if (preferredSecret && (await secretInput.isVisible())) {
            await secretInput.fill(secretName, { timeout: 1200 });
          }

          const currentValue = (await secretInput.inputValue()) || "";
          if (currentValue.trim() && !looksLikePlaceholder(currentValue)) {
            if (!preferredSecret || currentValue.toLowerCase().includes(preferredSecret)) {
              return { status: "found", source: "secret-input", optionLabel: currentValue.trim() };
            }
            return { status: "unknown", source: "secret-input", currentValue: currentValue.trim() };
          }
        }
      } catch {
        // Continue looking.
      }
    }
    await page.waitForTimeout(800);
  }
  return { status: "unknown", source: "timeout" };
}

function generateStrongPassword(length = 18) {
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghijkmnopqrstuvwxyz";
  const digits = "23456789";
  const symbols = "!@#$%^&*_-+=?";
  const all = `${upper}${lower}${digits}${symbols}`;

  const seed = [
    upper[randomInt(0, upper.length)],
    lower[randomInt(0, lower.length)],
    digits[randomInt(0, digits.length)],
    symbols[randomInt(0, symbols.length)]
  ];

  while (seed.length < length) {
    seed.push(all[randomInt(0, all.length)]);
  }

  for (let i = seed.length - 1; i > 0; i -= 1) {
    const j = randomInt(0, i + 1);
    [seed[i], seed[j]] = [seed[j], seed[i]];
  }

  return seed.join("");
}

async function fillPasswordDirectly(page, password, timeoutMs = 20000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      await fillAny(page, PASSWORD_INPUT_SELECTORS, password, 2500);
      try {
        await fillAny(page, CONFIRM_PASSWORD_SELECTORS, password, 2000);
      } catch {
        await fillVisiblePasswordInputs(page, password);
      }

      const ready = await hasManualPasswordPair(page);
      if (ready) {
        return true;
      }

      // Some portal layouts accept typing but do not bind value to required fields.
      // Retry instead of reporting success too early.
      await ensureManualPasswordInputsWithJs(page, password);
      if (await hasManualPasswordPair(page)) {
        return true;
      }
    } catch {
      await page.waitForTimeout(700);
    }
  }
  return false;
}

async function hasManualPasswordPair(page) {
  for (const frame of page.frames()) {
    try {
      const pwd = frame.locator(PASSWORD_INPUT_SELECTORS.join(", "));
      const confirm = frame.locator(CONFIRM_PASSWORD_SELECTORS.join(", "));

      let pwdFilled = false;
      const pwdCount = await pwd.count();
      for (let i = 0; i < Math.min(pwdCount, 8); i += 1) {
        const input = pwd.nth(i);
        if (!(await input.isVisible())) {
          continue;
        }
        if ((await input.inputValue()).trim()) {
          pwdFilled = true;
          break;
        }
      }

      let confirmFilled = false;
      const confirmCount = await confirm.count();
      for (let i = 0; i < Math.min(confirmCount, 8); i += 1) {
        const input = confirm.nth(i);
        if (!(await input.isVisible())) {
          continue;
        }
        if ((await input.inputValue()).trim()) {
          confirmFilled = true;
          break;
        }
      }

      if (pwdFilled && (confirmFilled || confirmCount === 0)) {
        return true;
      }
    } catch {
      // Ignore frame-specific lookup issues.
    }
  }
  return false;
}

async function ensureManualPasswordInputsWithJs(page, password) {
  for (const frame of page.frames()) {
    try {
      await frame.evaluate((pwdSelectors, confirmSelectors, value) => {
        const selectors = [...pwdSelectors, ...confirmSelectors];
        for (const sel of selectors) {
          const nodes = Array.from(document.querySelectorAll(sel));
          for (const el of nodes) {
            if (!(el instanceof HTMLInputElement)) {
              continue;
            }
            const rect = el.getBoundingClientRect();
            const style = window.getComputedStyle(el);
            if (rect.width <= 0 || rect.height <= 0 || style.visibility === "hidden" || style.display === "none") {
              continue;
            }
            el.value = value;
            el.dispatchEvent(new Event("input", { bubbles: true }));
            el.dispatchEvent(new Event("change", { bubbles: true }));
          }
        }
      }, PASSWORD_INPUT_SELECTORS, CONFIRM_PASSWORD_SELECTORS, password);
    } catch {
      // Ignore JS fallback errors in this frame.
    }
  }
}

async function fillVisiblePasswordInputs(page, password) {
  for (const frame of page.frames()) {
    const candidates = frame.locator(PASSWORD_INPUT_SELECTORS.join(", "));
    const count = await candidates.count();
    if (count === 0) {
      continue;
    }

    let filled = 0;
    for (let i = 0; i < Math.min(count, 8); i += 1) {
      const item = candidates.nth(i);
      try {
        if (!(await item.isVisible())) {
          continue;
        }
        await item.fill(password, { timeout: 1500 });
        filled += 1;
      } catch {
        // Continue with other password inputs.
      }
    }

    if (filled > 0) {
      return true;
    }
  }
  return false;
}

async function waitForPasswordSectionReady(page, ctx, { mode, secretName }, timeoutMs = 12000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await isPasswordSectionReady(page, { mode, secretName })) {
      log(ctx, `Password section settled in ${mode} mode.`);
      return true;
    }
    await page.waitForTimeout(400);
  }

  log(ctx, "Password section settle check timed out; continue to ARM validation.");
  return false;
}

async function isPasswordSectionReady(page, { mode, secretName }) {
  const looksLikePlaceholder = (value) =>
    /^(pick|select|none|n\/a|not available|no secret|choose|请选择|选择|无|没有)/i.test(String(value || "").trim());
  for (const frame of page.frames()) {
    try {
      if (mode === "manual") {
        const pwdInputs = frame.locator(PASSWORD_INPUT_SELECTORS.join(", "));
        const count = await pwdInputs.count();
        let filledCount = 0;

        for (let i = 0; i < Math.min(count, 8); i += 1) {
          const input = pwdInputs.nth(i);
          if (!(await input.isVisible())) {
            continue;
          }
          const value = (await input.inputValue()).trim();
          if (value) {
            filledCount += 1;
          }
        }

        if (filledCount > 0) {
          return true;
        }
        continue;
      }

      const secretSelect = frame
        .locator('select[aria-label*="secret" i], select[name*="secret" i], select[id*="secret" i]')
        .first();
      if ((await secretSelect.count()) > 0 && (await secretSelect.isVisible())) {
        const selected = (await secretSelect.inputValue()).trim();
        if (selected && !looksLikePlaceholder(selected)) {
          return true;
        }
      }

      const secretInputs = frame.locator(
        'input[aria-label*="secret" i], input[placeholder*="secret" i], input[role="combobox"][aria-label*="password" i]'
      );
      const inputCount = await secretInputs.count();
      for (let i = 0; i < Math.min(inputCount, 6); i += 1) {
        const input = secretInputs.nth(i);
        if (!(await input.isVisible())) {
          continue;
        }
        const value = (await input.inputValue()).trim();
        if (!value || looksLikePlaceholder(value)) {
          continue;
        }
        if (!secretName || value.toLowerCase().includes(String(secretName).toLowerCase())) {
          return true;
        }
      }

      const secretTriggers = frame.locator(
        'button[aria-label*="secret" i], div[role="combobox"][aria-label*="secret" i], div[role="combobox"][aria-label*="password" i]'
      );
      const triggerCount = await secretTriggers.count();
      for (let i = 0; i < Math.min(triggerCount, 6); i += 1) {
        const trigger = secretTriggers.nth(i);
        if (!(await trigger.isVisible())) {
          continue;
        }
        const text = normalizeText(await trigger.textContent());
        if (!text || looksLikePlaceholder(text)) {
          continue;
        }
        if (!secretName || text.toLowerCase().includes(String(secretName).toLowerCase())) {
          return true;
        }
      }

      if (!secretName && triggerCount > 0) {
        return true;
      }
    } catch {
      // Continue polling next frame.
    }
  }
  return false;
}

async function validateArmTemplate(page, ctx, { expectedVmName, passwordMode, secretName }) {
  await waitForVmBasicsDisplayed(page, ctx, { expectedVmName, passwordMode, secretName }, 15000);
  await switchToAdvancedSettings(page, ctx);

  const sourcePage = page;
  const knownPages = sourcePage.context().pages().filter((p) => !p.isClosed());
  const knownPageSet = new Set(knownPages);

  try {
    await clickAny(page, [
      'button:has-text("View ARM template")',
      'a:has-text("View ARM template")',
      'text=View ARM template',
      'text=View Azure Resource Manager template',
      '[aria-label*="View ARM template" i]',
      '[title*="View ARM template" i]'
    ], 20000);
  } catch {
    await clickAny(page, [
      'text=Automation options',
      'button:has-text("Automation options")',
      '[aria-label*="Automation options" i]'
    ], 6000);

    await clickAny(page, [
      'button:has-text("View ARM template")',
      'a:has-text("View ARM template")',
      'text=View ARM template',
      'text=View Azure Resource Manager template',
      '[aria-label*="View ARM template" i]',
      '[title*="View ARM template" i]'
    ], 12000);
  }

  const armPage = await waitForArmTemplatePageOpened(sourcePage, knownPageSet, 6000);
  if (armPage && armPage !== sourcePage) {
    await waitForArmTemplateReady(armPage, 12000);
    log(ctx, "ARM template page opened and JSON content detected.");

    await closeArmPopupWithTimeout(armPage, sourcePage, ctx, 5000);
    await sourcePage.bringToFront();
    if (await clickCreateIfReady(sourcePage, ctx, 6000)) {
      return true;
    }
    await waitForVmCreatePageBack(sourcePage, 20000);
    log(ctx, "Returned to VM create page after closing ARM template.");
    return false;
  }

  await waitForArmTemplateReady(page, 12000);
  log(ctx, "ARM template page opened and JSON content detected.");

  await closeArmTemplatePage(page);
  if (await clickCreateIfReady(page, ctx, 6000)) {
    return true;
  }
  await waitForVmCreatePageBack(page, 20000);
  log(ctx, "Returned to VM create page after closing ARM template.");
  return false;
}

async function clickCreateIfReady(page, ctx, timeoutMs = 6000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const pageCreateButton = page.locator(CREATE_ACTION_SELECTORS.join(", ")).first();
      if ((await pageCreateButton.count()) > 0 && (await pageCreateButton.isVisible()) && (await pageCreateButton.isEnabled())) {
        await pageCreateButton.click({ timeout: 1500 });
        log(ctx, "Clicked Create immediately after closing ARM template.");
        return true;
      }
    } catch {
      // Continue scanning frames.
    }

    for (const frame of page.frames()) {
      try {
        const createButton = frame.locator(CREATE_ACTION_SELECTORS.join(", ")).first();
        if ((await createButton.count()) === 0) {
          continue;
        }
        if (!(await createButton.isVisible()) || !(await createButton.isEnabled())) {
          continue;
        }
        await createButton.click({ timeout: 1500 });
        log(ctx, "Clicked Create immediately after closing ARM template.");
        return true;
      } catch {
        // Keep polling.
      }
    }

    await page.waitForTimeout(400);
  }

  return false;
}

async function closeArmPopupWithTimeout(armPage, sourcePage, ctx, timeoutMs = 5000) {
  const closePromise = (async () => {
    try {
      await armPage.close();
      return true;
    } catch {
      try {
        await armPage.keyboard.press("Escape");
      } catch {
        // ignore
      }
      return false;
    }
  })();

  const timeoutPromise = new Promise((resolve) => {
    setTimeout(() => resolve("timeout"), timeoutMs);
  });

  const result = await Promise.race([closePromise, timeoutPromise]);
  if (result === "timeout") {
    log(ctx, "ARM popup close timed out; continue with source page.");
    try {
      await sourcePage.bringToFront();
    } catch {
      // ignore
    }
  }
}

async function waitForArmTemplatePageOpened(sourcePage, knownPageSet, timeoutMs = 6000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const pages = sourcePage.context().pages().filter((p) => !p.isClosed());
    for (const p of pages) {
      if (!knownPageSet.has(p)) {
        return p;
      }
    }
    await sourcePage.waitForTimeout(250);
  }
  return sourcePage;
}

async function switchToAdvancedSettings(page, ctx) {
  try {
    await clickAny(page, [
      'text=Advanced settings',
      'button:has-text("Advanced settings")',
      '[role="tab"]:has-text("Advanced settings")',
      '[aria-label*="Advanced settings" i]',
      'text=高级设置',
      '[role="tab"]:has-text("高级设置")'
    ], 10000);
    log(ctx, "Switched to Advanced settings.");
  } catch {
    log(ctx, "Advanced settings tab not found; continue with current section.");
  }
}

async function waitForVmBasicsDisplayed(page, ctx, { expectedVmName, passwordMode, secretName }, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const visibleVmName = await readVisibleInputValue(page, VM_NAME_SELECTORS);
    const vmNameReady = visibleVmName && (!expectedVmName || visibleVmName === expectedVmName);
    const passwordReady = await isPasswordSectionReady(page, { mode: passwordMode, secretName });

    if (vmNameReady && passwordReady) {
      log(ctx, `VM basics are visible before switching tabs. vmName=${visibleVmName}`);
      return true;
    }

    await page.waitForTimeout(400);
  }

  throw new Error("VM name and password were not both visible before switching to Advanced settings.");
}

async function waitForArmTemplateReady(page, timeoutMs = 12000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const bodyText = normalizeText(await page.textContent("body"));
    const hasTitle =
      /view azure resource manager template/i.test(bodyText) ||
      /arm template/i.test(bodyText) ||
      /azure resource manager/i.test(bodyText);
    const hasJsonMarkers =
      bodyText.includes("{\"") ||
      /\"\$schema\"|\"resources\"|\"parameters\"|\"contentVersion\"/.test(bodyText);
    const hasEditorSurface =
      (await page.locator('.monaco-editor, [data-mode-id="json"], [role="code"]').count()) > 0;

    if (hasTitle && (hasJsonMarkers || hasEditorSurface)) {
      return;
    }
    await page.waitForTimeout(400);
  }

  throw new Error("ARM template validation failed: template view did not become ready in time.");
}

async function closeArmTemplatePage(page) {
  await clickAny(page, [
    'button[aria-label*="Close" i]',
    'button:has-text("Close")',
    'button:has-text("OK")',
    '[title*="Close" i]'
  ], 15000);
}

async function waitForVmCreatePageBack(page, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await waitForVmCreateForm(page, 1200)) {
      return;
    }

    try {
      const bodyText = normalizeText(await page.textContent("body")).toLowerCase();
      const hasCreateContext =
        bodyText.includes("create lab resource") ||
        bodyText.includes("create virtual machine") ||
        bodyText.includes("创建实验室资源") ||
        bodyText.includes("创建虚拟机");
      if (hasCreateContext) {
        const pageCreateButton = page.locator(CREATE_ACTION_SELECTORS.join(", ")).first();
        const previousButton = page.locator('button:has-text("Previous")').first();
        const nextButton = page.locator('button:has-text("Next")').first();
        const advancedTab = page.locator('[role="tab"]:has-text("Advanced settings"), text=Advanced Settings').first();

        const createVisible = (await pageCreateButton.count()) > 0 ? await pageCreateButton.isVisible() : false;
        const previousVisible = (await previousButton.count()) > 0 ? await previousButton.isVisible() : false;
        const nextVisible = (await nextButton.count()) > 0 ? await nextButton.isVisible() : false;
        const advancedVisible = (await advancedTab.count()) > 0 ? await advancedTab.isVisible() : false;

        if (createVisible || previousVisible || nextVisible || advancedVisible) {
          return;
        }
      }
    } catch {
      // Keep polling.
    }

    for (const frame of page.frames()) {
      try {
        const createButton = frame.locator(CREATE_ACTION_SELECTORS.join(", ")).first();
        const count = await createButton.count();
        if (count > 0) {
          const visible = await createButton.isVisible();
          if (visible) {
            return;
          }
        }
      } catch {
        // Keep checking.
      }
    }
    await page.waitForTimeout(500);
  }

  throw new Error("Did not return to VM create page after closing ARM template.");
}

async function useProvidedOrDefaultInput(page, ctx, { providedValue, selectors, fieldName }) {
  if (providedValue) {
    await fillAny(page, selectors, providedValue);
    log(ctx, `Using custom ${fieldName}: ${providedValue}`);
    return providedValue;
  }

  const defaultValue = await readFirstInputValue(page, selectors);
  if (defaultValue) {
    log(ctx, `Using default ${fieldName} from portal.`);
  } else {
    log(ctx, `Default ${fieldName} is not readable yet; will retry later.`);
  }
  return defaultValue;
}

async function waitForVisibleVmName(page, timeoutMs = 8000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const vmName = await readVisibleInputValue(page, VM_NAME_SELECTORS);
    if (vmName) {
      return vmName;
    }
    await page.waitForTimeout(300);
  }
  return null;
}

async function readFirstInputValue(page, selectors) {
  for (const frame of page.frames()) {
    for (const selector of selectors) {
      try {
        const locator = frame.locator(selector).first();
        const count = await locator.count();
        if (count === 0) {
          continue;
        }
        const value = await locator.inputValue();
        if (value && value.trim()) {
          return value.trim();
        }
      } catch {
        // Keep trying other selectors.
      }
    }
  }
  return null;
}

async function readVisibleInputValue(page, selectors) {
  for (const frame of page.frames()) {
    for (const selector of selectors) {
      try {
        const locator = frame.locator(selector).first();
        const count = await locator.count();
        if (count === 0 || !(await locator.isVisible())) {
          continue;
        }
        const value = await locator.inputValue();
        if (value && value.trim()) {
          return value.trim();
        }
      } catch {
        // Keep trying other selectors.
      }
    }
  }
  return null;
}

async function waitForVmAppearsInLab(page, vmName, ctx, timeoutMs = 240000) {
  const appeared = await pollWithRefresh(page, {
    timeoutMs,
    intervalMs: 5000,
    onRetry: async () => refreshLabVmList(page, ctx),
    check: async () => {
      const row = await findVmRow(page, vmName);
      if (!row) {
        return null;
      }
      log(ctx, `VM appeared in list: ${vmName}`);
      return true;
    }
  });

  if (appeared) {
    return;
  }

  throw new Error(`VM did not appear in lab list within timeout: ${vmName}`);
}

async function waitForVmStatusFlow(page, vmName, vmOsHint, ctx, timeoutMs = 900000) {
  const seen = [];

  const flow = await pollWithRefresh(page, {
    timeoutMs,
    intervalMs: 10000,
    onRetry: async () => refreshLabVmList(page, ctx),
    check: async () => {
      const status = await readVmStatusFromRow(page, vmName);
      if (status && status !== seen[seen.length - 1]) {
        seen.push(status);
        log(ctx, `Observed VM status: ${vmName} => ${status}`);
      }

      if (seen[seen.length - 1] !== "Running") {
        return null;
      }

      assertStatusFlow(seen, vmOsHint);
      return [...seen];
    }
  });

  if (flow) {
    return flow;
  }

  throw new Error(`VM did not reach Running within timeout: ${vmName}; observed flow: ${seen.join(" -> ") || "<none>"}`);
}

function assertStatusFlow(seen, vmOsHint) {
  const linuxFlow = ["Creating", "Preparing", "Running"];
  const windowsFlow = ["Creating", "Awaiting VM Agent", "Preparing", "Running"];

  const includeOrdered = (flow) => {
    let cursor = 0;
    for (const item of flow) {
      const idx = seen.indexOf(item, cursor);
      if (idx === -1) {
        return false;
      }
      cursor = idx + 1;
    }
    return true;
  };

  if (vmOsHint.includes("win")) {
    if (!includeOrdered(windowsFlow)) {
      throw new Error(`Windows status flow invalid. Expected: ${windowsFlow.join(" -> ")}; observed: ${seen.join(" -> ")}`);
    }
    return;
  }

  if (vmOsHint.includes("linux")) {
    if (!includeOrdered(linuxFlow)) {
      throw new Error(`Linux status flow invalid. Expected: ${linuxFlow.join(" -> ")}; observed: ${seen.join(" -> ")}`);
    }
    return;
  }

  if (!includeOrdered(linuxFlow) && !includeOrdered(windowsFlow)) {
    throw new Error(
      `Status flow invalid. Expected Linux (${linuxFlow.join(" -> ")}) or Windows (${windowsFlow.join(" -> ")}); observed: ${seen.join(" -> ")}`
    );
  }
}

async function waitForVmCreateSuccessNotification(page, vmName, ctx, timeoutMs = 600000) {
  const notificationText = await pollWithRefresh(page, {
    timeoutMs,
    intervalMs: 10000,
    onRetry: async () => refreshLabVmList(page, ctx),
    check: async () => {
      try {
        await clickAny(page, NOTIFICATION_SELECTORS, 5000);
      } catch {
        // Continue and search visible text even if bell click is missed.
      }

      const bodyText = normalizeText(await page.textContent("body"));
      const lowered = bodyText.toLowerCase();
      const hitVm = lowered.includes(vmName.toLowerCase()) || lowered.includes("virtual machine");
      const successHit =
        lowered.includes("success") ||
        lowered.includes("succeeded") ||
        lowered.includes("created") ||
        lowered.includes("completed") ||
        lowered.includes("创建成功") ||
        lowered.includes("已创建") ||
        lowered.includes("成功");

      if (!hitVm || !successHit) {
        return null;
      }

      log(ctx, `Found success notification for VM: ${vmName}`);
      return bodyText.slice(0, 500);
    }
  });

  if (notificationText) {
    return notificationText;
  }

  throw new Error(`No VM success notification found within timeout: ${vmName}`);
}

async function pollWithRefresh(page, { timeoutMs, intervalMs, check, onRetry }) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const result = await check();
    if (result) {
      return result;
    }
    if (onRetry) {
      await onRetry();
    }
    await page.waitForTimeout(intervalMs);
  }
  return null;
}

async function findVmRow(page, vmName) {
  const escaped = escapeForHasText(vmName);
  const selectors = [
    `tr:has-text("${escaped}")`,
    `[role="row"]:has-text("${escaped}")`
  ];

  for (const frame of page.frames()) {
    for (const selector of selectors) {
      try {
        const locator = frame.locator(selector).first();
        const count = await locator.count();
        if (count > 0) {
          return locator;
        }
      } catch {
        // Try next selector/frame.
      }
    }
  }
  return null;
}

async function readVmStatusFromRow(page, vmName) {
  const row = await findVmRow(page, vmName);
  if (!row) {
    return null;
  }

  const text = normalizeText(await row.textContent());
  const statuses = ["Awaiting VM Agent", "Creating", "Preparing", "Running", "Failed", "Stopped"];
  for (const status of statuses) {
    if (text.toLowerCase().includes(status.toLowerCase())) {
      return status;
    }
  }
  return null;
}

async function refreshLabVmList(page, ctx) {
  try {
    await clickAny(page, REFRESH_SELECTORS, 4000);
    log(ctx, "Refreshed lab VM list.");
  } catch {
    // Ignore refresh misses on dynamic portal blades.
  }
}

function normalizeText(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function escapeForHasText(text) {
  return String(text).replace(/"/g, '\\"');
}

function getImageSelectors(vmOsHint) {
  if (vmOsHint.includes("win")) {
    return [
      'text=/\\bWindows( Server)?\\b/i',
      '[role="row"]:has-text("Windows")',
      '[role="option"]:has-text("Windows")',
      'button:has-text("Windows")'
    ];
  }

  if (vmOsHint.includes("linux")) {
    return [
      'text=/\\bLinux\\b/i',
      '[role="row"]:has-text("Linux")',
      '[role="option"]:has-text("Linux")',
      'button:has-text("Linux")'
    ];
  }

  return [
    'text=/\\bWindows( Server)?\\b/i',
    'text=/\\bLinux\\b/i',
    '[role="row"]:has-text("Windows")',
    '[role="row"]:has-text("Linux")'
  ];
}

async function openLabFromPortal(page, ctx, labName) {
  log(ctx, `Searching lab: ${labName}`);
  const deadline = Date.now() + 60000;
  const labLinkSelectors = [
    `text=${labName}`,
    `[role="link"]:has-text("${escapeForHasText(labName)}")`,
    `a:has-text("${escapeForHasText(labName)}")`
  ];

  while (Date.now() < deadline) {
    try {
      await clickAny(page, labLinkSelectors, 4000);
      log(ctx, `Opened lab directly from current page: ${labName}`);
      await collapsePortalSearch(page, ctx);
      return;
    } catch {
      // Fall through to global search.
    }

    try {
      await clickAny(page, [
        'button:has-text("Search")',
        'button[aria-label*="Search" i]',
        '[title*="Search" i]',
        'input[placeholder*="Search" i]',
        'input[aria-label*="Search" i]'
      ], 5000);

      await fillAny(page, [
        'input[aria-label*="Search" i]',
        'input[placeholder*="Search" i]',
        'input[type="search"]',
        'input[role="searchbox"]'
      ], labName, 5000);

      await page.keyboard.press("Enter");

      await clickAny(page, labLinkSelectors, 10000);
      log(ctx, `Opened lab from search results: ${labName}`);
      await collapsePortalSearch(page, ctx);
      return;
    } catch {
      await page.waitForTimeout(1500);
    }
  }

  throw new Error(`Unable to open lab from portal home: ${labName}`);
}

async function collapsePortalSearch(page, ctx) {
  try {
    // Azure portal global search pane usually closes on Escape.
    await page.keyboard.press("Escape");
    await page.waitForTimeout(150);
    await page.keyboard.press("Escape");
    log(ctx, "Collapsed portal search panel.");
  } catch {
    // Ignore if page focus is not on search pane.
  }
}

async function openAddVmFlowAndSelectImage(page, ctx, vmOsHint) {
  const attempts = 4;
  for (let i = 1; i <= attempts; i += 1) {
    log(ctx, `Opening Add VM flow (attempt ${i}/${attempts}).`);

    // If we are already on create form (slow transition), do not restart Add flow.
    if (await waitForVmCreateForm(page, 3000)) {
      log(ctx, "VM create form is already visible.");
      return;
    }

    const onOverview = await waitForLabOverviewPage(page, 8000);
    if (!onOverview) {
      log(ctx, "Lab overview page is not ready; retrying.");
      await refreshLabVmList(page, ctx);
      continue;
    }

    try {
      await clickAddVmButton(page, ctx);
    } catch {
      await refreshLabVmList(page, ctx);
      continue;
    }

    const basePageReady = await waitForBaseSelectionPage(page, vmOsHint, 12000);
    if (!basePageReady) {
      log(ctx, "Add clicked but base selection page was not detected; retrying.");
      await refreshLabVmList(page, ctx);
      continue;
    }

    log(ctx, `Base selection page detected. Selecting image for vm-os=${vmOsHint || "auto"} (attempt ${i}/${attempts}).`);
    try {
      await clickAny(page, getImageSelectors(vmOsHint), 12000);
    } catch {
      await refreshLabVmList(page, ctx);
      continue;
    }

    const formReady = await waitForVmCreateForm(page, 30000);
    if (formReady) {
      log(ctx, "Add VM flow is open and create form is visible.");
      return;
    }

    await refreshLabVmList(page, ctx);
  }

  throw new Error("Add VM flow did not open successfully after retries.");
}

async function waitForVmCreateForm(page, timeoutMs = 12000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    for (const frame of page.frames()) {
      try {
        const bodyText = normalizeText(await frame.textContent("body")).toLowerCase();
        const hasCreateContext =
          bodyText.includes("create lab resource") ||
          bodyText.includes("create virtual machine") ||
          bodyText.includes("创建实验室资源") ||
          bodyText.includes("创建虚拟机");

        const vmNameInput = frame.locator(VM_NAME_SELECTORS.join(", ")).first();
        const userNameInput = frame.locator(USER_NAME_SELECTORS.join(", ")).first();

        const createAction = frame.locator(CREATE_ACTION_SELECTORS.join(", ")).first();
        const pwdInput = frame.locator(PASSWORD_INPUT_SELECTORS.join(", ")).first();

        const vmVisible = (await vmNameInput.count()) > 0 ? await vmNameInput.isVisible() : false;
        const userVisible = (await userNameInput.count()) > 0 ? await userNameInput.isVisible() : false;
        const createVisible = (await createAction.count()) > 0 ? await createAction.isVisible() : false;
        const pwdVisible = (await pwdInput.count()) > 0 ? await pwdInput.isVisible() : false;

        if (hasCreateContext && (vmVisible || userVisible || createVisible || pwdVisible)) {
          return true;
        }
      } catch {
        // Keep checking while portal is rendering.
      }
    }
    await page.waitForTimeout(400);
  }
  return false;
}

async function waitForBaseSelectionPage(page, vmOsHint, timeoutMs = 12000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    for (const frame of page.frames()) {
      try {
        const bodyText = normalizeText(await frame.textContent("body"));
        const hasChooseBaseTitle =
          /choose a base|select a base|选择基础映像|选择映像|选择 base/i.test(bodyText);
        const hasBaseHint =
          /base image|marketplace image|popular images|all images|os image/i.test(bodyText) ||
          /选择.*base|选择.*映像|基础映像|选择基础镜像|选择映像/i.test(bodyText);
        const hasOverviewHint =
          /my virtual machines|my environments|devtest lab|我的虚拟机|我的环境/i.test(bodyText);
        const hasAddVmBladeHint = /add virtual machine|create virtual machine|创建虚拟机|添加虚拟机/i.test(bodyText);

        const imageSelectors = getImageSelectors(vmOsHint);
        let hasImageItem = false;
        for (const selector of imageSelectors) {
          const locator = frame.locator(selector).first();
          const count = await locator.count();
          if (count > 0) {
            hasImageItem = true;
            break;
          }
        }

        // Must explicitly be on Choose a base blade, not on lab overview with a Base column.
        if (hasOverviewHint && !hasChooseBaseTitle) {
          continue;
        }

        if (hasChooseBaseTitle && (hasBaseHint || hasImageItem || hasAddVmBladeHint)) {
          return true;
        }
      } catch {
        // Continue polling while blade updates.
      }
    }
    await page.waitForTimeout(400);
  }
  return false;
}

async function clickAddVmButton(page, ctx) {
  // First choice: click Add only from the Lab Overview command bar.
  const clickedFromOverview = await clickOverviewAddButton(page);
  if (clickedFromOverview) {
    log(ctx, "Clicked Add on Lab Overview command bar.");
    return;
  }

  // Second choice: general command bar selectors.
  try {
    await clickAny(page, ADD_VM_COMMAND_BAR_SELECTORS, 6000);
    log(ctx, "Clicked Add from command bar selectors.");
    return;
  } catch {
    // Fall back to broader selectors when command bar is rendered differently.
  }

  // Last fallback: broad selectors.
  await clickAny(page, ADD_VM_SELECTORS, 15000);
  log(ctx, "Clicked Add using generic selectors.");
}

async function waitForLabOverviewPage(page, timeoutMs = 8000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    for (const frame of page.frames()) {
      try {
        const bodyText = normalizeText(await frame.textContent("body"));
        const hasOverview =
          /my virtual machines|my environments|devtest lab|我的虚拟机|我的环境/i.test(bodyText) &&
          /overview|概述/i.test(bodyText);
        if (hasOverview) {
          return true;
        }
      } catch {
        // Continue polling.
      }
    }
    await page.waitForTimeout(300);
  }
  return false;
}

async function clickOverviewAddButton(page) {
  for (const frame of page.frames()) {
    try {
      const clicked = await frame.evaluate(() => {
        const isVisible = (el) => {
          if (!el) {
            return false;
          }
          const style = window.getComputedStyle(el);
          const rect = el.getBoundingClientRect();
          return style.visibility !== "hidden" && style.display !== "none" && rect.width > 0 && rect.height > 0;
        };

        const bodyText = (document.body?.innerText || "").toLowerCase();
        const isOverview =
          (bodyText.includes("my virtual machines") || bodyText.includes("我的虚拟机")) &&
          (bodyText.includes("my environments") || bodyText.includes("我的环境"));
        if (!isOverview) {
          return false;
        }

        const refreshes = Array.from(document.querySelectorAll("button, [role='button']")).filter((el) => {
          if (!isVisible(el)) {
            return false;
          }
          const text = (el.textContent || "").trim().toLowerCase();
          const aria = (el.getAttribute("aria-label") || "").toLowerCase();
          const title = (el.getAttribute("title") || "").toLowerCase();
          return text.includes("refresh") || aria.includes("refresh") || title.includes("refresh");
        });

        for (const refresh of refreshes) {
          const refreshRect = refresh.getBoundingClientRect();
          const refreshCenterY = refreshRect.top + refreshRect.height / 2;
          const buttons = Array.from(document.querySelectorAll("button, [role='button']")).filter((el) => isVisible(el));

          let target = null;
          let bestDistance = Infinity;
          for (const btn of buttons) {
            if (btn === refresh) {
              continue;
            }
            const txt = (btn.textContent || "").trim().toLowerCase();
            const aria = (btn.getAttribute("aria-label") || "").toLowerCase();
            const title = (btn.getAttribute("title") || "").toLowerCase();
            const isAdd = txt === "add" || txt === "+ add" || aria.includes("add") || title.includes("add");
            if (!isAdd) {
              continue;
            }

            const rect = btn.getBoundingClientRect();
            const centerY = rect.top + rect.height / 2;
            const isSameRow = Math.abs(centerY - refreshCenterY) <= 36;
            const isLeftSide = rect.right <= refreshRect.left + 2;
            if (!isSameRow || !isLeftSide) {
              continue;
            }

            const distance = refreshRect.left - rect.right;
            if (distance < bestDistance) {
              bestDistance = distance;
              target = btn;
            }
          }

          if (target) {
            target.click();
            return true;
          }
        }

        return false;
      });

      if (clicked) {
        return true;
      }
    } catch {
      // Continue checking other frames.
    }
  }
  return false;
}

main();
