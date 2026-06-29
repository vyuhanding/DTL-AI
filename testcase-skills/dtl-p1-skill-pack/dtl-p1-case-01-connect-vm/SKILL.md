---
name: dtl-p1-case-01-connect-vm
description: "Automate P1 testcase 1 Connect to Windows VM via RDP in Azure DevTest Lab, download RDP file, launch it, input credentials, and verify successful login. WHEN: run P1 case 1, Connect to VM automation, DTL VM connect verification, RDP login test."
---

# P1 Case 01 Connect to VM

## Scope

打开当天 lab 中已有的 Windows VM，通过 Connect 下载 RDP 文件，启动 RDP 连接并输入创建 VM 时的用户名和密码，验证能成功登录到 VM。

## Fixed Test Context

- Portal URL: 请参考 daily-testcase-reader 的 Weekday Plan 链接
- User/account: `v-yuhanding@microsoft.com`
- Target lab: 当天创建的编号为 1 的 lab（根据 Portal URL 决定 lab 名称）
  - 固定为：`ding{MMDD}-e-1`

## Preconditions

- daily-selected-testcases.md 包含 P1 Case 1
- 已通过 P1 Case 5 在当天的 lab 中创建了至少一台 Windows VM（状态为 Running）
- 已知该 VM 的用户名和密码（创建 VM 时使用的 user secret，例如 user name 为默认值, 密码为 secret `ding` 对应的值 `Ding@Test2026!`）
- 可访问 Portal（见 daily-testcase-reader 的 Weekday Plan 链接）
- 可切换/确认登录用户为 `v-yuhanding@microsoft.com`

## Steps

### Step 1: 进入 Lab 并找到 Windows VM

1. 打开 Portal（见 daily-testcase-reader 的 Weekday Plan 链接）。
2. 确认当前账号为 `v-yuhanding@microsoft.com`。
3. 导航到当天的 lab（根据 Portal URL 确定 lab 名称）。
4. 在 **My virtual machines** 列表中找到状态为 **Running** 的 Windows VM。
5. **验证**: VM 存在且状态为 Running。

### Step 2: 从 VM 列表点击 Connect

1. 在 My virtual machines 列表中，选中目标 Windows VM。
2. 点击列表上方工具栏中的 **Connect** 按钮。
3. **验证**: 浏览器开始下载 RDP 文件（`.rdp` 后缀）。

### Step 3: 进入 VM Blade 点击 Connect

1. 点击 VM 名字进入 VM Overview blade。
2. 在 VM blade 顶部点击 **Connect** 按钮。
3. **验证**: 浏览器再次开始下载 RDP 文件。

### Step 4: 等待 RDP 文件下载完成

1. 等待 RDP 文件下载完毕。
2. **验证**: 下载目录中存在 `.rdp` 文件。
3. **验证**: RDP 文件内容中包含 `full address` 和 `prompt for credentials` 关键字段。

### Step 5: 启动 RDP 连接

1. 打开下载的 RDP 文件（双击或通过 `mstsc` 命令启动）。
2. 如果弹出安全/证书警告对话框，点击 **Connect** / **Yes** 继续。

### Step 6: 输入凭据并登录

1. 在 Windows Security / 凭据输入对话框中：
   - User name: 输入创建 VM 时的用户名（默认值）
   - Password: 输入创建 VM 时的密码（secret `ding` 对应的值，例如 `Ding@Test2026!`）
2. 点击 **OK** / **Submit**。
3. 如果再次弹出证书警告，点击 **Yes** 继续。

### Step 7: 验证成功登录

1. **验证**: RDP 会话成功建立，能看到 Windows 桌面。
2. **验证**: 桌面正常加载，无错误弹窗。
3. 登录验证完成后，断开 RDP 连接。

## Playwright CLI Execution Template

生成一个独立 Node 脚本（`scripts/p1-case-01-connect-vm.mjs`），用 `node` 直接运行。

### 运行方式

```bash
node scripts/p1-case-01-connect-vm.mjs
```

### 脚本要求

- 使用 `playwright` 库（非 `@playwright/test`）。
- 通过 `chromium.connectOverCDP('http://localhost:9222')` 连接已登录 Portal 的浏览器实例。
- 所有浏览器操作使用 Playwright API：`page.goto()`, `page.locator()`, `page.click()`, `page.screenshot()`, `page.waitForSelector()` 等。
- RDP 连接部分使用 Node `child_process` 调用 `mstsc` 命令。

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

### C. Locate Windows VM

1. 在 lab blade 中定位 **My virtual machines** 列表。
2. 用 `page.locator()` 找到状态为 **Running** 的 Windows VM。
3. 记录 VM 名称。

### D. Connect & Download RDP

1. 选中 VM，`page.click()` 点击工具栏 **Connect** 按钮。
2. 监听下载事件获取 RDP 文件路径：

```javascript
const [download] = await Promise.all([
  page.waitForEvent('download'),
  page.locator('button:has-text("Connect")').click()
]);
const rdpPath = await download.path();
const rdpSavePath = await download.suggestedFilename();
await download.saveAs(`downloads/${rdpSavePath}`);
```

3. `page.screenshot()` 截图确认下载触发。
4. `page.click()` 点击 VM 名字进入 blade。
5. 再次点击 blade 中的 **Connect**，同样监听下载。

### E. Verify RDP File Content

```javascript
import fs from 'fs';
const rdpContent = fs.readFileSync(`downloads/${rdpSavePath}`, 'utf-8');
const hasFullAddress = rdpContent.includes('full address');
const hasPrompt = rdpContent.includes('prompt for credentials');
```

### F. Launch RDP & Login

```javascript
import { exec } from 'child_process';

// Launch RDP
exec(`mstsc "downloads/${rdpSavePath}"`, (err) => {
  if (err) console.error('RDP launch failed:', err);
});

// Wait for RDP window, then use PowerShell/AutoIt to input credentials
// Note: credential input in RDP requires OS-level automation
```

对于 RDP 凭据输入和登录验证，脚本需要配合 OS 级自动化工具（如 PowerShell `cmdkey` 预存凭据或 AutoIt）：

```javascript
// Pre-store credentials so mstsc auto-login
import { execSync } from 'child_process';
const fullAddress = rdpContent.match(/full address:s:(.+)/)?.[1]?.trim();
execSync(`cmdkey /generic:"${fullAddress}" /user:"${vmUserName}" /pass:"${vmPassword}"`);
exec(`mstsc "downloads/${rdpSavePath}"`);
// After test, clean up credentials
// execSync(`cmdkey /delete:"${fullAddress}"`);
```

### G. Verify Login Success

1. 等待 RDP 会话建立（约 15-30 秒）。
2. 通过检测 `mstsc` 进程窗口状态判断连接是否成功。
3. 可用 PowerShell 检测：

```javascript
const result = execSync('powershell -c "Get-Process mstsc -ErrorAction SilentlyContinue | Select-Object MainWindowTitle"').toString();
// If MainWindowTitle contains the VM address, connection is active
```

4. 验证完成后断开连接并清理凭据。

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

1. 用 Playwright API 或 OS 命令执行对应操作。
2. 用 `page.screenshot({ path: '...' })` 截图作为证据。
3. 判断 pass/fail。
4. **无论 PASS 还是 FAIL，都必须输出当前验证项的结果**。
5. 如果 fail，立即截图并继续。

**输出格式示例**：
```
[Check 1] Windows VM found in Running state → PASS | 实际: VM "ding0514vm1" status=Running
[Check 5] RDP connection login succeeded → FAIL | 实际: mstsc 进程未检测到活动窗口
```

### J. Failure Screenshot Convention

Save failed-step screenshots under:

- `test-report/screenshots/`

Filename pattern:

- `p1-case-01-{MMDD}-check-{checkNo}-fail.png`

Example:

- `p1-case-01-0514-check-5-fail.png`

## Report Write Template

每个 case 的测试结果作为一个 section 追加到当天的统一日报文件中，而不是每个 case 单独写一个文件。

- **日报文件**: `test-report/daily-report-{MMDD}.md`
- **可选 JSON**: `test-report/daily-report-{MMDD}.json`

若日报文件已存在，则追加本 case 的 section；若不存在，则先写文件头再写本 case section。

### 本 case 追加的 section

```markdown
---

## P1 Case 01: Connect to VM

- RunTime: {ISO_DATETIME}
- Lab: {labName}
- VM Name: {vmName}
- User Name: {userName}

### Result Table
| CheckNo | Requirement | Status | Notes | Evidence |
|---|---|---|---|---|
| 1 | Windows VM found in Running state | PASS/FAIL | ... | ... |
| 2 | Connect from VM list triggers RDP download | PASS/FAIL | ... | ... |
| 3 | Connect from VM blade triggers RDP download | PASS/FAIL | ... | ... |
| 4 | RDP file contains full address and prompt for credentials | PASS/FAIL | ... | ... |
| 5 | RDP connection login succeeded | PASS/FAIL | ... | ... |

### Failure Screenshots
- {file1}
- {file2}

### Case Summary
- TotalChecks: 5
- Passed: {count}
- Failed: {count}
- CaseStatus: PASS/FAIL
```

### JSON 结构（追加到日报的 `cases` 数组）

```json
{
	"case": "P1-01",
	"runTime": "{ISO_DATETIME}",
	"lab": "{labName}",
	"vm": {
		"vmName": "{vmName}",
		"userName": "{userName}"
	},
	"checks": [
		{ "checkNo": 1, "status": "PASS", "notes": "...", "evidence": "..." }
	],
	"summary": { "total": 5, "passed": 0, "failed": 0, "caseStatus": "PASS" }
}
```

## Post-connect Validations Summary

| CheckNo | Description |
|---------|------------|
| 1 | lab 中找到状态为 Running 的 Windows VM |
| 2 | 从 VM 列表点击 Connect 成功触发 RDP 文件下载 |
| 3 | 从 VM blade 点击 Connect 成功触发 RDP 文件下载 |
| 4 | RDP 文件内容包含 full address 和 prompt for credentials |
| 5 | 使用创建 VM 时的用户名和密码通过 RDP 成功登录 VM |

## Evidence and Reporting

Always generate a test report whether the run passes or fails.

- For each validation item, record: `PASS` or `FAIL`.
- On every `FAIL`, capture at least one screenshot as failure evidence.
- Include lab name, VM name, run timestamp.

### Report Output

- 统一日报文件: `test-report/daily-report-{MMDD}.md`
- 可选 JSON: `test-report/daily-report-{MMDD}.json`
- 本 case 作为日报中的一个 section 追加，不单独生成文件。

### Minimum Report Fields

1. Run context (portal/account/lab).
2. VM info (name, user name).
3. Validation checklist 1-5 with PASS/FAIL and notes.
4. Failure screenshot file list.
5. Case result summary.

## Pass Criteria

- Lab 中存在 Running 状态的 Windows VM。
- 两次 Connect 都成功下载 RDP 文件。
- RDP 文件关键字段有效。
- 使用创建 VM 时的凭据通过 RDP 成功登录 VM 桌面。
- 所有验证项均为 PASS。
- 若任何项 FAIL，整体结果为 FAIL，但报告必须完整生成并附带截图。

## One-shot Run Checklist

1. 打开 Portal 并确认账号。
2. 计算 `MMDD`，根据 Portal URL 确定 lab 名称并定位。
3. 在 My virtual machines 列表中找到 Running 状态的 Windows VM。
4. 从列表点击 Connect，等待 RDP 文件下载。
5. 进入 VM blade，再次点击 Connect，等待 RDP 文件下载。
6. 验证 RDP 文件内容（full address, prompt for credentials）。
7. 用 `cmdkey` 预存凭据，启动 `mstsc` 打开 RDP 文件。
8. 验证 RDP 连接成功登录到 Windows 桌面。
9. 断开连接，清理凭据。
10. 将结果追加到当天日报 `test-report/daily-report-{MMDD}.md`；可选追加 `.json`。
11. 返回最终状态与 pass/fail 计数。
