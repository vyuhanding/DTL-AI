---
name: dtl-p1-case-16-create-public-ip-vm
description: "Automate P1 testcase 16 Create Public IP VM with ARM template validation, public IP configuration, connect success verification, and resource group public IP existence check. WHEN: run P1 case 16, public IP VM automation, DTL public networking validation."
---

# P1 Case 16 Create Public IP VM

## Scope

在当天创建的 lab 中创建一台 Windows Public IP VM，验证 ARM template、public IP 配置、VM 创建流程、连接成功行为以及资源组中存在 public IP 资源。

## Fixed Test Context

- Portal URL: 请参考 daily-testcase-reader 的 Weekday Plan 链接
- User/account: `v-yuhanding@microsoft.com`
- Target lab: 当天创建的编号为 1 的 lab（根据 Portal URL 决定 lab 名称）
  - 固定为：`ding{MMDD}-e-1`

## Preconditions

- daily-selected-testcases.md 包含 P1 Case 16
- 已通过 P1 Case 2 创建了当天的 lab
- lab 中已存在可用的 user secret（若无则先创建）
- 可访问 Portal（见 daily-testcase-reader 的 Weekday Plan 链接）
- 可切换/确认登录用户为 `v-yuhanding@microsoft.com`

## VM Creation Parameters

- Base: 任意 Windows base（排除 RedHat）
- VM name: 使用默认值
- User name: 使用默认值
- Password: 选择密码库中已有的 secret
- IP 配置: **Public**
- 其他参数保持默认

## Steps

### Step 1: 进入创建 VM 流程

1. 在 lab blade 中点击 **+ Add** 按钮，进入 "Choose a base" 页面。
2. 选择一个 Windows base（不要选择 RedHat 相关的 base）。
3. VM name 和 user name 保留默认值，记录下 base 名称、VM name 和 user name。

### Step 2: 选择密码

1. 在密码字段选择 **Use a saved secret**。
2. 从下拉列表中选择密码库中已有的 secret。

### Step 3: 验证 ARM Template

1. 点击 **Advanced Settings** 页面中的 **Automation options** 区域的 **View ARM template** 按钮。
2. **验证**: 确认成功打开 "View Azure Resource Manager template" 页面，页面中应显示 ARM JSON 模板内容。
3. 关闭 ARM template 页面，返回 VM 创建页面。

### Step 4: 配置 Public IP

1. 点击 **Advanced Settings**。
2. 将 IP address 选项从默认值改为 **Public**。

### Step 5: 提交创建

1. 等待页面验证通过（无红色错误提示）。
2. 点击 **Create** 按钮。

### Step 6: 验证创建后页面行为

1. **验证**: 点击 Create 后，创建相关的 blade 应关闭，页面回到 lab 的 My virtual machines 列表。
2. **验证**: 应弹出通知消息，提示 VM 正在创建中。

### Step 7: 验证 Notifications

1. 点击 Portal 右上角的 **Notifications**（铃铛图标）。
2. **验证**: 消息列表中应显示一个代表正在创建的虚拟机的项目，其状态应准确无误（如 "Creating virtual machine..."）。

### Step 8: 等待 VM 创建完成

1. 不断点击 Azure 页面中的 **Refresh** 按钮刷新 My virtual machines 列表。
2. 等待 VM 状态最终变为 **Running**。

### Step 9: 验证 VM 列表信息

在 My virtual machines 列表中验证新创建的 VM：

1. **验证**: VM 名字与创建时填写的一致。
2. **验证**: Base 与创建时选择的一致。
3. **验证**: Auto-start 应为 **No**。
4. **验证**: Auto-shutdown 应为 **No**。

### Step 10: 验证 VM Blade 详情

1. 点击 VM 名字进入 VM blade。
2. **验证**: Blade 标题显示 VM 名字。
3. **验证**: Size 与创建时一致。
4. **验证**: Operating system 与所选 base 一致。
5. **验证**: Base 名称与创建时一致。
6. **验证**: Auto-start 和 Auto-shutdown 的值应与列表中显示的值一致。
7. **验证**: NAT protocol 显示为 **"Public"**。

### Step 11: 验证 Connect 成功

1. 在 VM blade 中点击 **Connect** 按钮下载 RDP 文件。
2. 使用创建时的用户名和密码尝试连接 VM。
3. **验证**: 连接应**成功**（因为是 public IP，可以从外部直接连接）。

### Step 12: 验证资源组存在 Public IP

1. 在 VM blade 中，点击 **Resources** 选项卡。
2. 查看资源列表。
3. **验证**: 资源列表中**存在**类型为 **Public IP address** 的资源记录，即表示 public IP 配置成功。

## Playwright CLI Execution Template

生成一个独立 Node 脚本（`scripts/p1-case-16-create-public-ip-vm.mjs`），用 `node` 直接运行。

### 运行方式

```bash
node scripts/p1-case-16-create-public-ip-vm.mjs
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

### C. Create VM

1. `page.click()` 点击 lab blade 上的 **+ Add**。
2. 选择一个 Windows base（排除 RedHat）。
3. 记录 base 名称，保留默认 VM name 和 user name。
4. 选择密码库中已保存的 secret 作为密码。
5. `page.click()` 点击 **Advanced Settings** > **Automation options** > **View ARM template**。
6. `page.screenshot()` 截图验证 ARM template 页面打开。
7. 关闭 ARM template 页面。
8. `page.click()` 点击 **Advanced Settings**，将 IP address 改为 **Public**。
9. `page.click()` 点击 **Create**。
10. `page.screenshot()` 截图验证 blade 关闭且通知弹出。

### D. Status Tracking

```javascript
async function waitForVmRunning(page, maxRetries = 30) {
  for (let i = 0; i < maxRetries; i++) {
    const content = await page.textContent('body');
    if (content.includes('Running')) return true;
    await page.locator('button:has-text("Refresh")').click();
    await page.waitForTimeout(10000);
  }
  return false;
}
```

### E. Post-Create Validation

1. 用 `page.locator()` 验证 VM 列表条目（name, base, auto-start=No, auto-shutdown=No）。
2. `page.click()` 点击 VM 名字进入 blade，用 `page.textContent()` 验证详情含 NAT protocol="Public"。
3. `page.click()` 点击 **Connect**，下载 RDP 文件，验证连接**成功**。
4. `page.click()` 点击 VM 名字 → 打开 **Resources** 选项卡 → 验证**存在** "Public IP address" 类型的资源。

### F. Wait/Retry Strategy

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

### G. Validation Execution Pattern

对每个验证项：

1. 用 `page.goto()` 或 `page.click()` 导航到对应页面/区域。
2. 用 `page.screenshot({ path: '...' })` 截图作为证据。
3. 用 `page.locator()` / `page.textContent()` 获取实际值并判断 pass/fail。
4. **无论 PASS 还是 FAIL，都必须输出当前验证项的结果**，包括 checkNo、验证描述、状态（PASS/FAIL）、实际观察到的值或原因。
5. 如果 fail，立即截图并继续。

**输出格式示例**：
```
[Check 3] ARM template page opened successfully → PASS | 实际: 页面标题为 "View Azure Resource Manager template"
[Check 12] Public IP address exists in Resources tab → FAIL | 实际: 未发现 Public IP address 类型的资源
```

### H. Failure Screenshot Convention

Save failed-step screenshots under:

- `test-report/screenshots/`

Filename pattern:

- `p1-case-16-{MMDD}-check-{checkNo}-fail.png`

Example:

- `p1-case-16-0513-check-12-fail.png`

## Report Write Template

每个 case 的测试结果作为一个 section 追加到当天的统一日报文件中，而不是每个 case 单独写一个文件。

- **日报文件**: `test-report/daily-report-{MMDD}.md`
- **可选 JSON**: `test-report/daily-report-{MMDD}.json`

若日报文件已存在，则追加本 case 的 section；若不存在，则先写文件头再写本 case section。

### 本 case 追加的 section

```markdown
---

## P1 Case 16: Create Public IP VM

- RunTime: {ISO_DATETIME}
- Lab: {labName}
- VM Name: {vmName}
- Base: {baseName}
- User Name: {userName}
- IP Config: Public

### Result Table
| CheckNo | Requirement | Status | Notes | Evidence |
|---|---|---|---|---|
| 1 | VM creation started, Windows base selected (non-RedHat) | PASS/FAIL | ... | ... |
| 2 | Password selected from secret store | PASS/FAIL | ... | ... |
| 3 | ARM template page opened successfully | PASS/FAIL | ... | ... |
| 4 | IP address set to Public | PASS/FAIL | ... | ... |
| 5 | Create button clicked after validation | PASS/FAIL | ... | ... |
| 6 | Blade closed, notification appeared | PASS/FAIL | ... | ... |
| 7 | Notification shows VM creation in progress | PASS/FAIL | ... | ... |
| 8 | VM status reached Running | PASS/FAIL | ... | ... |
| 9 | VM list: name, base, auto-start=No, auto-shutdown=No | PASS/FAIL | ... | ... |
| 10 | VM blade: title, size, OS, base, auto-start/shutdown, NAT=Public | PASS/FAIL | ... | ... |
| 11 | Connect via RDP succeeded (expected) | PASS/FAIL | ... | ... |
| 12 | Public IP address resource exists in Resources tab | PASS/FAIL | ... | ... |

### Failure Screenshots
- {file1}
- {file2}

### Case Summary
- TotalChecks: 12
- Passed: {count}
- Failed: {count}
- CaseStatus: PASS/FAIL
```

### JSON 结构（追加到日报的 `cases` 数组）

```json
{
	"case": "P1-16",
	"runTime": "{ISO_DATETIME}",
	"lab": "{labName}",
	"vm": {
		"vmName": "{vmName}",
		"base": "{baseName}",
		"userName": "{userName}",
		"ipConfig": "Public"
	},
	"checks": [
		{ "checkNo": 1, "status": "PASS", "notes": "...", "evidence": "..." }
	],
	"summary": { "total": 12, "passed": 0, "failed": 0, "caseStatus": "PASS" }
}
```

## Post-create Validations Summary

| CheckNo | Description |
|---------|------------|
| 1 | 选择 Windows base 并进入创建 VM 流程（排除 RedHat） |
| 2 | 从密码库选择已有 secret |
| 3 | View ARM template 页面成功打开 |
| 4 | Advanced Settings 中 IP 设置为 Public |
| 5 | 验证通过后点击 Create |
| 6 | 创建 blade 关闭，通知弹出 |
| 7 | Notifications 中显示 VM 创建进度 |
| 8 | VM 状态最终变为 Running |
| 9 | VM 列表信息正确（name, base, auto-start=No, auto-shutdown=No） |
| 10 | VM blade 详情正确（title, size, OS, base, auto-start/shutdown, NAT=Public） |
| 11 | Connect 下载 RDP 后连接成功（预期行为） |
| 12 | VM 的 Resources 选项卡中存在 Public IP address 类型的资源 |

## Evidence and Reporting

Always generate a test report whether the run passes or fails.

- For each validation item, record: `PASS` or `FAIL`.
- On every `FAIL`, capture at least one screenshot as failure evidence.
- Include lab name, VM name, base info, run timestamp.

### Report Output

- 统一日报文件: `test-report/daily-report-{MMDD}.md`
- 可选 JSON: `test-report/daily-report-{MMDD}.json`
- 本 case 作为日报中的一个 section 追加，不单独生成文件。

### Minimum Report Fields

1. Run context (portal/account/lab).
2. VM info (name, base, user name, IP config).
3. Validation checklist 1-12 with PASS/FAIL and notes.
4. Failure screenshot file list.
5. Case result summary.

## Pass Criteria

- VM 创建成功，状态为 Running。
- NAT protocol 为 Public。
- Connect 连接成功（预期行为）。
- VM 的 Resources 选项卡中存在 Public IP address 资源。
- 所有验证项均为 PASS。
- 若任何项 FAIL，整体结果为 FAIL，但报告必须完整生成并附带截图。

## One-shot Run Checklist

1. 打开 Portal 并确认账号。
2. 计算 `MMDD`，根据 Portal URL 确定 lab 名称并定位。
3. 点击 + Add 创建 Windows VM（选非 RedHat base，用 secret 密码）。
4. 验证 ARM template 页面打开。
5. Advanced Settings 中将 IP 改为 Public。
6. 点击 Create，验证 blade 关闭与通知弹出。
7. 验证 Notifications 中创建进度。
8. 不断 Refresh 等待 VM 状态变为 Running。
9. 验证 VM 列表信息（name, base, auto-start, auto-shutdown）。
10. 进入 VM blade 验证详情（含 NAT protocol=Public）。
11. Connect 下载 RDP 并验证连接成功。
12. 进入 VM 的 Resources 选项卡，验证存在 Public IP address 资源。
13. 将结果追加到当天日报 `test-report/daily-report-{MMDD}.md`；可选追加 `.json`。
14. 返回最终状态与 pass/fail 计数。
