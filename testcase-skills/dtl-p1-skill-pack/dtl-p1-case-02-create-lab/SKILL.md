---
name: dtl-p1-case-02-create-lab
description: "使用固定 Portal、账号、订阅和区域自动执行 P1 用例 2 Create lab，并完成创建后校验和日报输出。WHEN: run P1 case 2, create lab automation, DTL lab creation check, Monday testcase execution."
---

# P1 Case 02 Create Lab

## Scope

按固定 Portal、账号、订阅和区域创建 Azure DevTest Lab，然后执行 case 2 的 post-create 校验 4-16，并将结果追加到当日日报。

## Shared Capability Reference

本 case 复用共享实现，不重复维护登录、创建和校验细节：

- 登录说明: `features/basic-operations/login-azure-account.md`
- 登录脚本: `features/basic-operations/login-azure-account.mjs`
- 创建说明: `features/basic-operations/create-lab.md`
- 创建脚本: `features/basic-operations/create-lab.mjs`
- 校验脚本: `features/validate-operations/scripts/validate-p1-case-02.mjs`

本 case 仅负责：

1. 调用共享 login 能力确认账号。
2. 按固定规则生成 `rgName` 和 `labName`。
3. 调用共享 create-lab 能力完成创建。
4. 调用共享 validate 能力执行 4-16 校验并输出日报。

## Fixed Test Context

- 批次: Monday
- Portal URL: 请参考 daily-testcase-reader 的 Weekday Plan 链接
- 用户账号: `v-yuhanding@microsoft.com`
- 创建服务: Azure DevTest Lab

## Runtime Parameters

- 订阅: `DevTest Labs - Testing - CTI`
- 区域: `East US 2 EUAP`
- Resource group 和 lab 名称: 使用固定命名规则

### 命名规则

统一使用以下命名模式：

| Portal URL | rgName | labName |
|---|---|---|
| `https://ms.portal.azure.com/#home` | `ding{MMDD}-rg-{seq}` | `ding{MMDD}-e-{seq}` |

### `{seq}` 规则

1. `MMDD` 使用本地运行日期，例如 `0424`。
2. **不要在 `MMDD` 后追加时间片段**（`HH`、`mm`、`ss`）。
	- ✅ Valid: `ding0527-e-1`, `ding0527-rg-1`
	- ❌ Invalid: `ding0527-e-100937`, `ding0527-rg-1011`
3. 查找已存在的同前缀资源：RG prefix `ding{MMDD}-rg-`，Lab prefix `ding{MMDD}-e-`。
4. 从 `seq=1` 开始递增，直到找到第一个未使用的整数。
5. 同一次运行中的 RG 和 Lab 必须使用相同的 `seq`。

## Preconditions

- daily-selected-testcases.md 包含 P1 Case 2
- 可访问 Portal（见 daily-testcase-reader 的 Weekday Plan 链接）
- 可切换/确认登录用户为 `v-yuhanding@microsoft.com`
- 具备在 `DevTest Labs - Testing - CTI` 下创建资源权限

## 执行入口与约束

本 case 的执行顺序固定为：

1. 打开 Portal，并调用共享 login 能力确认账号。
2. 计算 `MMDD` + `seq`，生成 `rgName` 和 `labName`。
3. 调用 `create-lab.mjs` 完成创建。
4. 等待 `Go to resource` 按钮出现并点击，进入创建后的 lab 资源页（若打开新 tab/新页面，必须切换过去）。
5. 调用 `validate-p1-case-02.mjs` 执行 4-16 校验。
6. 将结果追加到当日日报。

本 case 统一复用共享脚本 `features/basic-operations/login-azure-account.mjs`、`features/basic-operations/create-lab.mjs`、`features/validate-operations/scripts/validate-p1-case-02.mjs`。其中，**create-lab 必须新开一个独立的 Edge 浏览器实例**，不能复用用户当前正在使用的 Portal 窗口；validate 必须复用这个新开的浏览器会话，保证创建后的上下文连续。

```bash
node features/basic-operations/login-azure-account.mjs --account "v-yuhanding@microsoft.com"
node features/basic-operations/create-lab.mjs --subscription "DevTest Labs - Testing - CTI" --location "East US 2 EUAP" --lab-name "<labName>"
node features/validate-operations/scripts/validate-p1-case-02.mjs --lab-name "<labName>" --subscription "DevTest Labs - Testing - CTI" --location "East US 2 EUAP" --account "v-yuhanding@microsoft.com"
```

### 浏览器与会话要求

- 使用 Playwright CLI 方式执行页面操作，库为 `playwright`，不是 `@playwright/test`。
- `create-lab` 必须连接到**新开**的 Edge 实例，而不是现有人工操作中的浏览器窗口。
- 新开的 Edge 应使用独立的 `user-data-dir` 和单独的 CDP 端口，例如 `9223`。
- `login-azure-account.mjs`、`create-lab.mjs`、`validate-p1-case-02.mjs` 应连接同一个新开的 Edge 会话。
- Portal 长轮询较多，避免强依赖 `waitForLoadState('networkidle')`；优先使用更稳妥的 selector/retry 策略。
- 校验标准以本文件的 4-16 清单为准；validate 入口统一为 `validate-p1-case-02.mjs`。
- 失败项要截图留证，但不能中断后续校验。

示例：先启动一个带 `--remote-debugging-port=9223` 和独立 `--user-data-dir` 的新 Edge，再由脚本通过 CDP 接管。

```javascript
import { chromium } from 'playwright';
const browser = await chromium.connectOverCDP('http://localhost:9223');
const context = browser.contexts()[0];
const page = context.pages()[0] || await context.newPage();
```

### 运行时规则

1. 用 `new Date()` 计算 `MMDD`。
2. 通过 `page.url()` 检测当前 Portal URL。
3. 用 Azure CLI 或 Azure SDK 查询已存在的同前缀资源，确定可用 `seq`。
4. 根据 Portal URL 生成命名：
  - **`ms.portal.azure.com`**: `rgName = ding{MMDD}-rg-{seq}`, `labName = ding{MMDD}-e-{seq}`

### 创建与校验模式

1. 导航到 DevTest Lab 创建页面。
2. 填写固定输入：Subscription=`DevTest Labs - Testing - CTI`，Resource group=`rgName`，Lab name=`labName`，Location=`East US 2 EUAP`。
3. 点击 `Review + create`，等待验证成功后点击 `Create`。
4. 点击 `Create` 后持续轮询，等待 `Go to resource` 按钮出现（不可跳过等待）。
5. 点击 `Go to resource` 并处理页面跳转：
	- 若在当前页跳转，继续后续流程；
	- 若打开新 tab/新页面，切换到新页面并以该页面作为后续 validate 上下文。
6. 确认已进入目标 Lab 资源页面后，再调用 `validate-p1-case-02.mjs`。
7. 调用 `validate-p1-case-02.mjs` 按 4 -> 16 顺序执行校验。
8. 每项记录 `checkNo`、`status`、`notes`、`evidence`；失败时截图后继续执行。

### 失败截图规范

失败步骤截图保存到：

- `test-report/screenshots/`

文件命名规则：

- `p1-case-02-{MMDD}-{seq}-check-{checkNo}-fail.png`

## 创建后校验项

4. Blade 标题应等于 lab 名称。
5. Essentials 区域应显示资源组，Status 为 Ready，Location 和 Subscription 与创建时输入一致。
6. （无特定校验）
7. 确认存在 1 个 lab、1 个或以上 key vault、1 个 storage account、1 个 virtual network。
8. 应为空，并显示提示信息 `Nothing to display`。
9. （无特定校验）
10. 编辑 support message 并保存。
11. 各项值应与默认值（或显式覆盖值）一致。
12. Policy 为 Off。
13. Policy 为 Off。
14. Virtual machines 和 Premium OS disks 均为 No，默认限制为 1。
15. Virtual machines 和 Premium OS disks 均为 No，默认限制为 1。
16. 应出现 Public Repo 项。点击打开后，字段应为只读。Git clone URI 应为 `https://github.com/Azure/azure-devtestlab.git`，Folder path 为 `/Artifacts`，Branch 为 `master`，Personal access token 应显示密码保存在 KeyVault 中的提示。

## 报告输出

每个 case 的结果作为一个 section 追加到当天统一日报，不单独生成 case 文件。

- **日报文件**: `test-report/daily-report-{MMDD}.md`
- **可选 JSON**: `test-report/daily-report-{MMDD}.json`

若日报文件已存在，则追加本 case section；若不存在，则先写文件头再写本 case section。

### 日报文件头

```markdown
# DTL Daily Test Report — {MMDD}

- Date: {YYYY-MM-DD}
- Account: v-yuhanding@microsoft.com
- Portal: 见 daily-testcase-reader 的 Weekday Plan 链接
```

### Case 追加段落

```markdown
---

## P1 Case 02: Create Lab

- RunTime: {ISO_DATETIME}
- Subscription: DevTest Labs - Testing - CTI
- Location: East US 2 EUAP
- ResourceGroup: {rgName}
- LabName: {labName}

### 结果表
| CheckNo | Requirement | Status | Notes | Evidence |
|---|---|---|---|---|
| 4 | Blade 标题等于 lab 名称 | PASS/FAIL | ... | snapshot/screenshot name |
| 5 | Essentials 字段与输入一致 | PASS/FAIL | ... | snapshot/screenshot name |
| ... | ... | ... | ... | ... |
| 16 | Public Repo 值正确且为只读 | PASS/FAIL | ... | snapshot/screenshot name |

### 失败截图
- {file1}
- {file2}

### Case 汇总
- TotalChecks: 13
- Passed: {count}
- Failed: {count}
- CaseStatus: PASS/FAIL
```

### JSON 结构

```json
{
	"date": "{YYYY-MM-DD}",
	"account": "v-yuhanding@microsoft.com",
	"cases": [
		{
			"case": "P1-02",
			"runTime": "{ISO_DATETIME}",
			"subscription": "DevTest Labs - Testing - CTI",
			"location": "East US 2 EUAP",
			"resourceGroup": "{rgName}",
			"labName": "{labName}",
			"checks": [
				{ "checkNo": 4, "status": "PASS", "notes": "...", "evidence": "..." }
			],
			"summary": { "total": 13, "passed": 0, "failed": 0, "caseStatus": "PASS" }
		}
	]
}
```

无论运行成功还是失败，都必须生成测试报告，并满足以下最小要求：

- 对每个校验项（4-16）记录 `PASS` 或 `FAIL`。
- 每个 `FAIL` 至少保留一张失败截图作为证据。
- 报告中必须包含创建出的资源名称、订阅、区域和运行时间戳。

### 报告最小字段

1. Run context (portal/account/subscription/location).
2. Created RG name and Lab name.
3. Validation checklist 4-16 with PASS/FAIL and notes.
4. Failure screenshot file list.
5. Case result summary.

## 通过标准

- Lab 创建成功，且 4-16 所有校验项均为 PASS。
- 任一项失败则本次运行记为 FAIL，但仍必须输出带截图证据的报告。
