---
name: dtl-p1-case-05-create-vm
description: "自动化执行 P1 用例 5（Windows + Linux 创建 VM），包含脚本化密码处理、ARM 模板校验、状态流转追踪和 CSE 扩展检查。适用于周一 P1 用例执行与 DTL VM 创建验证。"
---

# P1 用例 05 创建 VM

## 范围

在当天创建的 lab 中分别创建一台 Windows VM 和一台 Linux VM，验证 VM 创建流程、状态流转与 Custom Script Extension 安装。

## 固定测试上下文

- Portal 地址：请参考 daily-testcase-reader 的 Weekday Plan 链接
- 用户账号：`v-yuhanding@microsoft.com`
- 目标实验室：当天创建的编号为 1 的 lab（根据 Portal URL 决定 lab 名称）
	- 固定为：`ding{MMDD}-e-1`

## 前置条件

- daily-selected-testcases.md 包含 P1 Case 5
- 已通过 P1 Case 2 创建了当天的 lab
- 可访问 Portal（见 daily-testcase-reader 的 Weekday Plan 链接）
- 可切换/确认登录用户为 `v-yuhanding@microsoft.com`

## VM 创建参数

本 case 需要创建 **两台 VM**：一台 Windows、一台 Linux。

### Windows VM 参数

- Base: 任意 Windows base
- VM name: 使用默认值
- User name: 使用默认值
- Password: 由脚本自动处理（优先选择密码库中任一可用 secret；若传 `--secret-name` 则优先匹配该名称；不存在可用 secret 时再填新随机密码并设为默认）
- 其他参数保持默认

### Linux VM 参数

- Base: 任意 Linux base（禁止选择 Red Hat / RedHat）
- VM name: 使用默认值
- User name: 使用默认值
- Password: 由脚本自动处理（优先选择密码库中任一可用 secret；若传 `--secret-name` 则优先匹配该名称；不存在可用 secret 时再填新随机密码并设为默认）
- 其他参数保持默认

### Linux Base 选择强制规则

- 仅 Linux 创建时执行以下约束。
- 必须排除任何包含 `Red Hat`、`RedHat`、`RHEL` 的 base。
- 推荐优先选择 Ubuntu 系列 base（如 Ubuntu 22.04 / 24.04）。

## 创建流程唯一依据

创建流程不再在本 skill 里重复描述，统一以以下脚本实现为准：

- `features/basic-operations/create-vm.mjs`

该脚本已经覆盖：

- 密码自动处理：优先选择密码库中任一可用 secret；若传 `--secret-name` 则优先匹配该名称；不存在可用 secret 时再填新随机密码并设为默认
- ARM template 打开校验与返回创建页
- Create 后 VM 出现检查 + Refresh 重试
- Linux/Windows 状态流转校验
- Notifications 成功消息校验

Skill 仅负责：

- 按 Windows 与 Linux 各执行一次脚本
- 收集运行产物
- 汇总并输出 case 报告

## Playwright CLI 执行（复用现有脚本）

本 skill 不再生成新的 `scripts/p1-case-05-create-vm.mjs`，直接复用仓库已有脚本：

- `features/basic-operations/create-vm.mjs`

该脚本已包含以下关键逻辑：

- 密码优先选择密码库中任一可用 secret；若传 `--secret-name` 则优先匹配该名称；不存在可用 secret 时自动填新随机密码并设为默认。
- 创建前 ARM Template 校验（打开 View ARM template、验证页面与 JSON 内容、关闭并返回创建页）。
- 创建后 VM 出现检查与 Refresh 重试。
- 状态流转校验：
	- Linux: `Creating` → `Preparing` → `Running`
	- Windows: `Creating` → `Awaiting VM Agent` → `Preparing` → `Running`
- Notifications 成功消息校验（出现创建成功消息才判定成功）。

### 运行方式

必须并发执行（不新增并发脚本），并使用以下页面策略：

- 先统一执行一次登录脚本，打开浏览器与首个 Portal tab。
- Windows VM：在该首个 tab 中执行创建。
- Linux VM：在 Windows 执行过程中，于同一浏览器中新开第二个 Portal tab 执行创建。
- 第 4 步要求：两个已打开 tab 一一对应。
- Tab 1（先打开的 tab）只执行 Windows 创建。
- Tab 2（后打开的 tab）只执行 Linux 创建。

在两个终端按下述方式运行：

```bash
## 终端 A（Windows VM）
node features/basic-operations/login-azure-account.mjs --cdp-url http://127.0.0.1:9222 --account v-yuhanding@microsoft.com --portal-url <PortalUrl>
node features/basic-operations/create-vm.mjs --cdp-url http://127.0.0.1:9222 --portal-url <PortalUrl> --lab-name ding{MMDD}-e-1 --vm-os windows --tab-index 1 --output-dir test-report/p1-case-05/windows

## 终端 B（Linux VM）
node features/basic-operations/create-vm.mjs --cdp-url http://127.0.0.1:9222 --portal-url <PortalUrl> --lab-name ding{MMDD}-e-1 --vm-os linux --tab-index 2 --output-dir test-report/p1-case-05/linux
```

约束：

- Terminal A 与 Terminal B 需在同一时间窗口启动（并发）。
- Terminal A 必须先执行 login 脚本，待其完成后立刻执行 Windows 创建脚本。
- Terminal B 不再执行 login 脚本，直接复用 Terminal A 的同一个 `--cdp-url` 执行 Linux 创建脚本。
- Terminal B 在执行 Linux 创建脚本前，必须在同一浏览器会话中手动新开一个 Portal tab，并保持该 tab 为当前活动页。
- 两个分支必须显式绑定 tab：Windows 使用 `--tab-index 1`，Linux 使用 `--tab-index 2`，禁止省略。
- 禁止在 skill 中写死或假设 secret 名称为 `ding`；`ding` 仅用于 lab 命名规则，不用于密码 secret 名称规则。
- 必须使用不同 `--output-dir`，避免并发写入同一路径造成产物覆盖。

### 参数说明

- 必填：`--lab-name`
- 推荐：`--portal-url`、`--vm-os`、`--cdp-url`
- 可选覆盖：`--vm-name`、`--user-name`、`--secret-name`、`--secret-value`
- `--secret-name` 为可选“偏好匹配”，未传时不使用默认 secret 名。
- Windows 推荐：`node features/basic-operations/login-azure-account.mjs --cdp-url <CdpUrl> --account v-yuhanding@microsoft.com --portal-url <PortalUrl>`
- Linux 推荐：`node features/basic-operations/create-vm.mjs --cdp-url <SameCdpUrlAsWindows> --portal-url <PortalUrl> --lab-name ding{MMDD}-e-1 --vm-os linux --tab-index 2 --output-dir test-report/p1-case-05/linux`

### 执行产物与结果

- 每次执行会在对应 `--output-dir` 下产出 `run.log`、`result.json` 和截图目录。
- Skill 在报告中需合并两次执行结果（Windows + Linux）。

### Windows 与 Linux 结果聚合规则

执行完两条命令后，按以下规则聚合为一个 P1-05 case 结果：

1. 分别读取两次执行生成的 `result.json`（一条 Windows，一条 Linux）。
2. 按 `inputs.vmOsHint` 或执行命令中的 `--vm-os` 识别类型：
	- `windows` -> Windows VM 结果
	- `linux` -> Linux VM 结果
3. `密码处理` 状态判定：
	- 任一运行里 `inputs.passwordMode` 为 `secret` 或 `manual` 且整体 `status=PASS`，可记为 `PASS`；
	- 两次均失败则记为 `FAIL`。
4. 每台 VM（Windows/Linux）结果映射：
	- VM Name: `inputs.vmName`
	- User Name: `inputs.userName`
	- Status Flow: `observed.statusFlow`
	- Notification: `observed.notification`
	- 脚本返回 `status=PASS` 则该 VM 创建主检查通过，否则失败。
5. 用例总体状态：
	- Windows 与 Linux 两条都 `PASS` -> `CaseStatus=PASS`
	- 任意一条 `FAIL` -> `CaseStatus=FAIL`
6. 计数建议：
	- `TotalChecks=20`（每台 10 项）
	- `Passed/Failed/Skipped` 按各检查项映射后统计；
	- 若某项未覆盖，按 `SKIP` 计。
7. 失败证据汇总：
	- 汇总两次 run 的 `screenshots/99-error.png`（若存在）
	- 以及每次 run 目录下其他失败截图到“失败截图”段落。

## 报告写入模板

每个 case 的测试结果作为一个 section 追加到当天的统一日报文件中，而不是每个 case 单独写一个文件。

- **日报文件**: `test-report/daily-report-{MMDD}.md`
- **可选 JSON**: `test-report/daily-report-{MMDD}.json`

若日报文件已存在，则追加本 case 的 section；若不存在，则先写文件头再写本 case section。

### 本 case 追加的 section

```markdown
---

## P1 用例 05：创建 VM

- 运行时间: {ISO_DATETIME}
- Lab: {labName}

### 密码处理
- 模式: secret/manual
- 状态: PASS/FAIL

### Windows 虚拟机
- VM 名称: {winVmName}
- Base: {winBase}
- 用户名: {winUserName}

#### 结果表
| 检查序号 | 检查项 | 状态 | 备注 | 证据 |
|---|---|---|---|---|
| 1 | 已进入 VM 创建流程，并选择了 Windows base | PASS/FAIL | ... | ... |
| 2 | 密码由脚本处理（已有 secret 或新随机默认密码） | PASS/FAIL | ... | ... |
| 3 | ARM template 页面成功打开 | PASS/FAIL | ... | ... |
| 4 | 验证通过后点击 Create | PASS/FAIL | ... | ... |
| 5 | 创建 blade 关闭，通知出现，状态流转正确 | PASS/FAIL | ... | ... |
| 6 | 通知中出现 VM 创建进度 | PASS/FAIL | ... | ... |
| 7 | VM 状态达到 Running | PASS/FAIL | ... | ... |
| 8 | VM 列表字段正确（name/base/auto-start/auto-shutdown） | PASS/FAIL | ... | ... |
| 9 | VM 详情字段正确（title/size/OS/base/auto-start/auto-shutdown） | PASS/FAIL | ... | ... |
| 10 | 存在 Custom Script Extension | PASS/FAIL | ... | ... |

### Linux 虚拟机
- VM 名称: {linuxVmName}
- Base: {linuxBase}
- 用户名: {linuxUserName}

#### 结果表
| 检查序号 | 检查项 | 状态 | 备注 | 证据 |
|---|---|---|---|---|
| 1 | 已进入 VM 创建流程，且 Linux base 不为 Red Hat / RedHat | PASS/FAIL | ... | ... |
| ... | ... | ... | ... | ... |
| 10 | 存在 Custom Script Extension | PASS/FAIL | ... | ... |

### 失败截图
- {file1}
- {file2}

### 用例汇总
- TotalChecks: 20 (每台 VM 10 项)
- Passed: {count}
- Failed: {count}
- Skipped: {count}
- CaseStatus: PASS/FAIL
```

### JSON 结构（追加到日报的 `cases` 数组）

```json
{
	"case": "P1-05",
	"runTime": "{ISO_DATETIME}",
	"lab": "{labName}",
	"passwordHandling": { "mode": "secret|manual", "status": "PASS" },
	"vms": [
		{
			"type": "windows",
			"vmName": "{winVmName}",
			"base": "{winBase}",
			"userName": "{winUserName}",
			"checks": [
				{ "checkNo": 1, "status": "PASS", "notes": "...", "evidence": "..." }
			]
		},
		{
			"type": "linux",
			"vmName": "{linuxVmName}",
			"base": "{linuxBase}",
			"userName": "{linuxUserName}",
			"checks": [
				{ "checkNo": 1, "status": "PASS", "notes": "...", "evidence": "..." }
			]
		}
	],
	"summary": { "total": 20, "passed": 0, "failed": 0, "skipped": 0, "caseStatus": "PASS" }
}
```

## 创建后验证汇总

| 检查序号 | 检查描述 | 适用范围 |
|---------|------------|-----------|
| 1 | 选择 base 并进入创建 VM 流程（Linux 必须排除 Red Hat / RedHat） | Both |
| 2 | 密码由脚本处理（已有 secret 或新随机默认密码） | Both |
| 3 | View ARM template 页面成功打开 | Both |
| 4 | 验证通过后点击 Create | Both |
| 5 | 创建 blade 关闭，通知弹出，状态正确流转 | Both |
| 6 | Notifications 中显示 VM 创建进度 | Both |
| 7 | VM 状态最终变为 Running | Both |
| 8 | VM 列表信息正确（name, base, auto-start, auto-shutdown） | Both |
| 9 | VM blade 详情正确（title, size, OS, base, auto-start/shutdown） | Both |
| 10 | Resource group > Compute VM > Extensions 中存在 Custom Script Extension | Both |

## 证据与报告

无论执行通过或失败，都必须生成测试报告。

- 每个验证项都要记录：`PASS`、`FAIL` 或 `SKIP`。
- 每个 `FAIL` 至少要有一张失败截图作为证据。
- 报告需包含 lab 名称、VM 名称、base 信息、执行时间戳。

### 报告输出

- 统一日报文件: `test-report/daily-report-{MMDD}.md`
- 可选 JSON: `test-report/daily-report-{MMDD}.json`
- 本 case 作为日报中的一个 section 追加，不单独生成文件。

### 最小报告字段

1. 执行上下文（portal/account/lab）。
2. 密码处理状态。
3. 每台 VM 的名称、base、用户名，以及 1-10 检查项的 PASS/FAIL/SKIP 与备注。
4. 失败截图文件清单。
5. 用例结果汇总。

## 通过标准

- 密码处理成功（`secret` 或 `manual`）。
- Windows VM 和 Linux VM 均成功 Running。
- 所有适用的验证项均为 PASS。
- 若任何项 FAIL，整体结果为 FAIL，但报告必须完整生成并附带截图。

## 一次性执行清单

1. 打开 Portal 并确认账号。
2. 计算 `MMDD`，根据 Portal URL 确定 lab 名称并定位。
3. Terminal A 使用当前已打开页面执行 Windows VM 创建（选非 RedHat base，密码由脚本处理，验证 ARM template，Create）。
4. Terminal B 先执行 login 脚本新开 Portal 页面。
5. Terminal B 在新页面执行 Linux VM 创建（同样流程，密码由脚本处理）。
6. 跟踪 Windows VM 状态流转直到 Running。
7. 验证 Windows VM 列表信息和 blade 详情。
8. 验证 Windows VM 的 Custom Script Extension。
9. 跟踪 Linux VM 状态流转直到 Running。
10. 验证 Linux VM 列表信息和 blade 详情。
11. 验证 Linux VM 的 Custom Script Extension。
12. 将结果追加到当天日报 `test-report/daily-report-{MMDD}.md`；可选追加 `.json`。
13. 返回最终状态与 pass/fail 计数。
