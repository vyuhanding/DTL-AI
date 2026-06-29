---
name: dtl-p1-case-04-browse-lab
description: "Automate P1 testcase 4 Browse for a lab in labs blade. WHEN: run P1 case 4, browse lab automation, DTL lab search in blade."
---

# P1 Case 04 Browse Lab

## Scope

验证在 DevTest Labs blade 中查找 lab 的可用性。

## Preconditions

- daily-selected-testcases.md 包含 P1 Case 4
- 至少存在一个目标 lab

## Steps

1. **Click the "DevTest Labs" menu item in the left pane.**
   - 如果菜单项不存在，点击 "More services" 并在列表中找到 DevTest Labs。
   - 验证 DevTest Labs blade 是否成功打开。

2. **Ensure the subscription holding the lab to look for is selected.**
   - 验证当前订阅是否包含目标 lab。

3. **Look for the lab in the list.**
   - 验证目标 lab 是否出现在列表中。

4. **Try a partial name search until only one page of labs are returned.**
   - 在搜索框中输入部分 lab 名称。
   - 验证搜索结果是否正确过滤。

5. **Try a full name search.**
   - 在搜索框中输入完整 lab 名称。
   - 验证搜索结果是否仅显示目标 lab。

6. **Click the ... menu on the list item.**
   - 验证菜单中是否包含以下选项：
     - "Pin to dashboard"
     - "Edit tags"

## Pass Criteria

- 搜索行为正确，菜单包含 Pin to dashboard 与 Edit tags。

## Reporting

- 无论通过或失败都将结果追加到当天统一日报。
- 失败时至少保存一张截图作为证据。
- 输出建议：追加到当天统一日报 `test-report/daily-report-{MMDD}.md`，不单独生成文件。

---

## Playwright CLI Template

```javascript
// dtl-p1-case-04-browse-lab.mjs
import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.connectOverCDP('http://localhost:9222');
  const page = await browser.newPage();

  try {
    // Step 1: Open DevTest Labs blade
    await page.goto('https://ms.portal.azure.com/#blade/HubsExtension/BrowseResourceBlade/resourceType/Microsoft.DevTestLab%2Flabs');
    const devTestLabsMenu = await page.locator('text=DevTest Labs');
    if (!(await devTestLabsMenu.isVisible())) {
      await page.click('text=More services');
      await page.fill('input[placeholder="Filter services"]', 'DevTest Labs');
      await page.click('text=DevTest Labs');
    }

    // Step 2: Ensure subscription is selected
    await page.waitForSelector('text=Subscription');
    // Add logic to validate subscription selection

    // Step 3: Look for the lab in the list
    await page.waitForSelector('text=My DevTest Labs');
    const labList = await page.locator('div[role="list"] >> text=LabName');
    if (!(await labList.isVisible())) {
      throw new Error('Lab not found in the list');
    }

    // Step 4: Partial name search
    await page.fill('input[placeholder="Search labs"]', 'PartialLabName');
    await page.waitForTimeout(1000); // Wait for search results

    // Step 5: Full name search
    await page.fill('input[placeholder="Search labs"]', 'FullLabName');
    await page.waitForTimeout(1000); // Wait for search results

    // Step 6: Validate ... menu options
    await page.click('text=...');
    const pinToDashboard = await page.locator('text=Pin to dashboard');
    const editTags = await page.locator('text=Edit tags');
    if (!(await pinToDashboard.isVisible() && await editTags.isVisible())) {
      throw new Error('Expected menu options not found');
    }

    console.log('P1 Case 04: Passed');
  } catch (error) {
    console.error(`P1 Case 04: Failed - ${error.message}`);
    await page.screenshot({ path: `error-p1-case-04-${Date.now()}.png` });
  } finally {
    await page.close();
  }
})();
