---
name: dtl-p1-case-03-delete-lab
description: "Automate P1 testcase 3 Delete lab with confirmation dialog, name input, deleting status tracking, notification verification, and list removal check. WHEN: run P1 case 3, delete lab automation, DTL lab deletion flow."
---

# P1 Case 03 Delete Lab

## Scope

打开当天创建的 lab，执行删除操作，验证确认对话框、删除状态流转、通知消息、以及最终从 DevTest Labs 列表中消失。

## Fixed Test Context

- Portal URL: 请参考 daily-testcase-reader 的 Weekday Plan 链接
- User/account: `v-yuhanding@microsoft.com`
- Target lab: 当天创建的编号为 1 的 lab（根据 Portal URL 决定 lab 名称）
  - 固定为：`ding{MMDD}-e-1`

## Preconditions

- daily-selected-testcases.md 包含 P1 Case 3
- 已通过 P1 Case 2 创建了当天的 lab
- 可访问 Portal（见 daily-testcase-reader 的 Weekday Plan 链接）
- 可切换/确认登录用户为 `v-yuhanding@microsoft.com`

## Steps

### Step 1: 进入 Lab

1. 打开 Portal（见 daily-testcase-reader 的 Weekday Plan 链接）。
2. 确认当前账号为 `v-yuhanding@microsoft.com`。
3. 导航到当天的 lab（根据 Portal URL 确定 lab 名称）。
4. **验证**: Lab blade 成功打开，标题显示 lab 名称。

### Step 2: 点击 Delete 并验证确认对话框

1. 在 lab blade 中点击 **Delete** 按钮。
2. **验证**: 弹出确认页面/对话框，显示 "Are you sure you want to delete it?"（或类似确认文字）。
3. **验证**: 对话框中有一个文本输入框，要求输入 lab 名称以确认删除。

### Step 3: 输入 Lab 名称确认

1. 在确认输入框中输入要删除的 lab 的完整名称（例如 `ding0514-e-1`）。
2. **验证**: 输入 lab 名称后，Delete 按钮变为可点击状态（验证通过）。

### Step 4: 点击 Delete 执行删除

1. 点击确认对话框中的 **Delete** 按钮。
2. **验证**: 确认对话框关闭，页面回到 lab 的 Overview 页面。

### Step 5: 验证 Lab 状态变为 Deleting

1. 在 Overview 页面查看 lab 状态。
2. **验证**: Lab 的状态显示为 **Deleting**。

### Step 6: 验证 Notifications 中的删除消息

1. 点击 Portal 右上角的 **Notifications**（铃铛图标）。
2. **验证**: 消息列表中出现正在删除 lab 的消息（如 "Deleting DevTest Lab..." 或类似文字）。

### Step 7: 等待删除完成

1. 持续关注 Notifications 消息中心。
2. 等待删除操作完成。
3. **验证**: 删除完成后，对应的通知消息前部出现**绿色的成功标志**（绿色勾/checkmark）。

### Step 8: 验证 Lab 从列表中消失

1. 回到 Azure 首页。
2. 搜索并打开 **DevTest Labs** 服务页面。
3. 在 DevTest Labs 列表中查找刚删除的 lab。
4. **验证**: 被删除的 lab **不再出现**在列表中。

## Playwright CLI Execution Template

生成一个独立 Node 脚本（`scripts/p1-case-03-delete-lab.mjs`），用 `node` 直接运行。

### 运行方式

```bash
node scripts/p1-case-03-delete-lab.mjs
```

### 脚本要求

- 使用 `playwright` 库（非 `@playwright/test`）。
- 通过 `chromium.connectOverCDP('http://localhost:9222')` 连接已登录 Portal 的浏览器实例。
- 所有操作使用 Playwright API：`page.goto()`, `page.locator()`, `page.click()`, `page.fill()`, `page.screenshot()`, `page.waitForSelector()` 等。

### A. Session Bootstrap

```javascript
import { chromium } from 'playwright';
const browser = await chromium.connectOverCDP('http://localhost:9222');
const context = browser.contexts()[0];
const page = context.pages()[0] || await context.newPage();
```

1. `page.goto(portalUrl)` 导航到 Portal（见 daily-testcase-reader 的 Weekday Plan 链接）。
2. 通过 `page.locator()` 查找包含 `v-yuhanding@microsoft.com` 的元素确认账号。
3. 如果账号不对，先切换账号。

### B. Build Runtime Names

1. 用 `new Date()` 计算 `MMDD`。
2. 通过 `page.url()` 检测当前 Portal URL。
3. 根据 Portal URL 确定目标 lab 名称：
  - **`ms.portal.azure.com`**: lab = `ding{MMDD}-e-1`
4. `page.goto()` 导航到该 lab。

### C. Delete Lab

1. `page.screenshot()` 截图确认 lab blade 已打开。
2. `page.click()` 点击 **Delete** 按钮。
3. `page.waitForSelector()` 等待确认对话框出现，验证包含 "Are you sure" 文字。
4. `page.screenshot()` 截图记录确认对话框。
5. `page.fill()` 在输入框中填入 lab 名称。
6. `page.waitForSelector()` 等待 Delete 按钮变为可用。
7. `page.click()` 点击 Delete 确认。
8. `page.screenshot()` 截图。

### D. Verify Deleting Status

1. `page.waitForSelector()` 等待页面回到 Overview。
2. 用 `page.locator()` 查找状态文字，验证显示 **Deleting**。
3. `page.screenshot()` 截图记录 Deleting 状态。

### E. Verify Notifications

1. `page.click()` 点击 Notifications 铃铛图标。
2. 用 `page.locator()` 查找删除相关的通知消息。
3. `page.screenshot()` 截图记录通知消息。

### F. Wait for Deletion Complete

```javascript
async function waitForDeletionComplete(page, maxRetries = 30) {
  for (let i = 0; i < maxRetries; i++) {
    // Click notifications bell
    await page.locator('[aria-label="Notifications"]').click();
    await page.waitForTimeout(2000);
    // Check for green success icon on the deletion notification
    const successIcon = page.locator('.fxs-notifications-list .fxs-portal-svg-success, .fxs-notifications-list [class*="success"]');
    if (await successIcon.count() > 0) {
      return true;
    }
    await page.waitForTimeout(10000);
  }
  return false;
}
```

1. 持续检查 Notifications，等待绿色成功标志出现。
2. `page.screenshot()` 截图记录删除成功的通知。

### G. Verify Lab Removed from List

1. `page.goto()` 导航到 Azure 首页。
2. 搜索 "DevTest Labs" 并进入服务页面。
3. 用 `page.locator()` 在列表中查找已删除的 lab 名称。
4. 验证 lab **不在**列表中。
5. `page.screenshot()` 截图记录列表。

### H. Wait/Retry Strategy

```javascript
async function waitForText(page, text, maxRetries = 10) {
  for (let i = 0; i < maxRetries; i++) {
    const content = await page.content();
    if (content.includes(text)) return true;
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(3000);
  }
  return false;
}
```

### I. Validation Execution Pattern

对每个验证项：

1. 用 `page.goto()` 或 `page.click()` 导航到对应页面/区域。
2. 用 `page.screenshot({ path: '...' })` 截图作为证据。
3. 用 `page.locator()` / `page.textContent()` 获取实际值并判断 pass/fail。
4. **无论 PASS 还是 FAIL，都必须输出当前验证项的结果**。
5. 如果 fail，立即截图并继续。

**输出格式示例**：
```
[Check 2] Delete confirmation dialog appeared → PASS | 实际: 页面显示 "Are you sure you want to delete"
[Check 8] Lab removed from DevTest Labs list → FAIL | 实际: lab "ding0514-e-1" 仍在列表中
```

### J. Failure Screenshot Convention

Save failed-step screenshots under:

- `test-report/screenshots/`

Filename pattern:

- `p1-case-03-{MMDD}-check-{checkNo}-fail.png`

Example:

- `p1-case-03-0514-check-8-fail.png`

## Report Write Template

每个 case 的测试结果作为一个 section 追加到当天的统一日报文件中，而不是每个 case 单独写一个文件。

- **日报文件**: `test-report/daily-report-{MMDD}.md`
- **可选 JSON**: `test-report/daily-report-{MMDD}.json`

若日报文件已存在，则追加本 case 的 section；若不存在，则先写文件头再写本 case section。

### 本 case 追加的 section

```markdown
---

## P1 Case 03: Delete Lab

- RunTime: {ISO_DATETIME}
- Lab: {labName}

### Result Table
| CheckNo | Requirement | Status | Notes | Evidence |
|---|---|---|---|---|
| 1 | Lab blade opened successfully | PASS/FAIL | ... | ... |
| 2 | Delete confirmation dialog appeared with "Are you sure" | PASS/FAIL | ... | ... |
| 3 | Lab name input accepted, Delete button enabled | PASS/FAIL | ... | ... |
| 4 | Delete clicked, dialog closed | PASS/FAIL | ... | ... |
| 5 | Lab status shows Deleting | PASS/FAIL | ... | ... |
| 6 | Notification shows lab deletion in progress | PASS/FAIL | ... | ... |
| 7 | Deletion notification shows green success icon | PASS/FAIL | ... | ... |
| 8 | Lab removed from DevTest Labs list | PASS/FAIL | ... | ... |

### Failure Screenshots
- {file1}
- {file2}

### Case Summary
- TotalChecks: 8
- Passed: {count}
- Failed: {count}
- CaseStatus: PASS/FAIL
```

### JSON 结构（追加到日报的 `cases` 数组）

```json
{
	"case": "P1-03",
	"runTime": "{ISO_DATETIME}",
	"lab": "{labName}",
	"checks": [
		{ "checkNo": 1, "status": "PASS", "notes": "...", "evidence": "..." }
	],
	"summary": { "total": 8, "passed": 0, "failed": 0, "caseStatus": "PASS" }
}
```

## Validations Summary

| CheckNo | Description |
|---------|------------|
| 1 | Lab blade 成功打开，标题显示 lab 名称 |
| 2 | 点击 Delete 后弹出确认对话框，显示 "Are you sure you want to delete it?" |
| 3 | 输入 lab 名称后 Delete 按钮变为可用 |
| 4 | 点击 Delete 后确认对话框关闭 |
| 5 | Overview 页面 lab 状态变为 Deleting |
| 6 | Notifications 中出现正在删除 lab 的消息 |
| 7 | 删除完成后通知前部显示绿色成功标志 |
| 8 | DevTest Labs 列表中不再出现已删除的 lab |

## Evidence and Reporting

Always generate a test report whether the run passes or fails.

- For each validation item, record: `PASS` or `FAIL`.
- On every `FAIL`, capture at least one screenshot as failure evidence.
- Include lab name, run timestamp.

### Report Output

- 统一日报文件: `test-report/daily-report-{MMDD}.md`
- 可选 JSON: `test-report/daily-report-{MMDD}.json`
- 本 case 作为日报中的一个 section 追加，不单独生成文件。

### Minimum Report Fields

1. Run context (portal/account/lab).
2. Lab name being deleted.
3. Validation checklist 1-8 with PASS/FAIL and notes.
4. Failure screenshot file list.
5. Case result summary.

## Pass Criteria

- 删除确认对话框正确显示。
- 输入 lab 名称后成功触发删除。
- Lab 状态变为 Deleting。
- Notifications 中出现删除消息并最终显示绿色成功标志。
- DevTest Labs 列表中不再出现已删除的 lab。
- 所有验证项均为 PASS。
- 若任何项 FAIL，整体结果为 FAIL，但报告必须完整生成并附带截图。

## One-shot Run Checklist

1. 打开 Portal 并确认账号。
2. 计算 `MMDD`，根据 Portal URL 确定 lab 名称并定位。
3. 打开 lab blade，点击 Delete。
4. 验证确认对话框弹出，输入 lab 名称。
5. 点击 Delete 确认，验证对话框关闭。
6. 验证 Overview 页面 lab 状态为 Deleting。
7. 点击 Notifications，验证正在删除的消息。
8. 等待删除完成，验证通知显示绿色成功标志。
9. 回到首页，打开 DevTest Labs 服务，验证 lab 不在列表中。
10. 将结果追加到当天日报 `test-report/daily-report-{MMDD}.md`；可选追加 `.json`。
11. 返回最终状态与 pass/fail 计数。
