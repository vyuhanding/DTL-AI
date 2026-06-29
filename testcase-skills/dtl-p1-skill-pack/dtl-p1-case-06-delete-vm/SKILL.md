---
name: dtl-p1-case-06-delete-vm
description: "Automate P1 testcase 6 Delete a VM. WHEN: run P1 case 6, delete VM automation, validate VM deletion."
---

# P1 Case 06 Delete VM

## Scope

验证在 My Virtual Machines blade 和 All Virtual Machines blade 中删除虚拟机的功能。

## Preconditions

- daily-selected-testcases.md 包含 P1 Case 6。
- 至少存在一个状态为 Running 的 Windows 虚拟机。

## Steps

1. **Find a Running Windows VM and open the ... menu.**
   - 验证是否存在状态为 Running 的 Windows 虚拟机。
   - 右键或点击 ... 菜单。

2. **Click Delete and validate the confirmation dialog.**
   - 点击 Delete。
   - 验证是否弹出对话框，显示 "Are you sure you want to delete it?"。

3. **Cancel the deletion.**
   - 点击 Cancel。
   - 验证对话框关闭，My Virtual Machines blade 保持原始状态。

4. **Confirm the deletion.**
   - 再次点击 Delete。
   - 点击 Yes。
   - 验证 Notifications 中显示 "Deleting Virtual machine <Virtual machine name>"。

5. **Create a new VM and delete it during Preparing state.**
   - 创建一个新的虚拟机。
   - 等待状态变为 Preparing。
   - 点击 Delete。
   - 验证 Notifications 中显示 "Deleting Virtual machine <Virtual machine name>"。
   - 等待删除完成，验证消息是否显示绿色图标。

6. **Validate VM lists.**
   - 验证 My Virtual Machines blade 和 All Virtual Machines blade 中的虚拟机列表是否正确。
   - 确保被删除的虚拟机不再出现在列表中。

## Pass Criteria

- 删除操作正确触发，通知中心显示正确的消息。
- 被删除的虚拟机从所有相关列表中移除。

## Reporting

- 无论通过或失败都将结果追加到当天统一日报。
- 失败时至少保存一张截图作为证据。
- 输出建议：追加到当天统一日报 `test-report/daily-report-{MMDD}.md`，不单独生成文件。

---

## Playwright CLI Template

```javascript
// dtl-p1-case-06-delete-vm.mjs
import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.connectOverCDP('http://localhost:9222');
  const page = await browser.newPage();

  try {
    // Step 1: Find a Running Windows VM
    await page.goto('https://ms.portal.azure.com/#blade/HubsExtension/BrowseResourceBlade/resourceType/Microsoft.Compute%2FvirtualMachines');
    const runningVM = await page.locator('text=Running >> xpath=//ancestor::tr[contains(@class, "vm-row")]');
    if (!(await runningVM.isVisible())) {
      throw new Error('No Running Windows VM found');
    }
    await runningVM.locator('text=...').click();

    // Step 2: Click Delete and validate dialog
    await page.click('text=Delete');
    const confirmationDialog = await page.locator('text=Are you sure you want to delete it?');
    if (!(await confirmationDialog.isVisible())) {
      throw new Error('Confirmation dialog not displayed');
    }

    // Step 3: Cancel deletion
    await page.click('text=Cancel');
    if (await confirmationDialog.isVisible()) {
      throw new Error('Dialog did not close after cancel');
    }

    // Step 4: Confirm deletion
    await runningVM.locator('text=...').click();
    await page.click('text=Delete');
    await page.click('text=Yes');
    const notification = await page.locator('text=Deleting Virtual machine');
    if (!(await notification.isVisible())) {
      throw new Error('Deletion notification not displayed');
    }

    // Step 5: Create and delete a new VM
    await page.click('text=Add');
    await page.fill('input[placeholder="VM Name"]', 'TestVM');
    await page.click('text=Create');
    await page.waitForSelector('text=Preparing');
    const preparingVM = await page.locator('text=Preparing >> xpath=//ancestor::tr[contains(@class, "vm-row")]');
    await preparingVM.locator('text=...').click();
    await page.click('text=Delete');
    await page.click('text=Yes');
    const preparingNotification = await page.locator('text=Deleting Virtual machine');
    if (!(await preparingNotification.isVisible())) {
      throw new Error('Preparing VM deletion notification not displayed');
    }

    // Step 6: Validate VM lists
    const vmList = await page.locator('div[role="list"]');
    if (await vmList.locator('text=TestVM').isVisible()) {
      throw new Error('Deleted VM still visible in the list');
    }

    console.log('P1 Case 06: Passed');
  } catch (error) {
    console.error(`P1 Case 06: Failed - ${error.message}`);
    await page.screenshot({ path: `error-p1-case-06-${Date.now()}.png` });
  } finally {
    await page.close();
  }
})();
