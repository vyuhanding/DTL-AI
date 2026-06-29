---
name: dtl-p1-daily-automation-suite
description: "Run P1 automation by daily testcase selection and orchestrate all 18 P1 testcase skills. WHEN: P1 daily automation, 按每天 testcase 执行 P1 自动化, run all P1 testcase skills, orchestrate P1 cases."
metadata:
  author: v-yuhanding
  version: "1.0.0"
---

# DTL P1 Daily Automation Suite

## Purpose

根据每日读取结果文件，按顺序执行 P1 的 18 个 testcase skill，形成一套总控流程。

## Input

- catch/testcases/daily-selected-testcases.md
- catch/testcases/P1-testcases.md

## Orchestration Rules

1. 先确认 daily-selected-testcases.md 已由 daily reader 生成。
2. 检查文件中是否包含 P1 章节和对应 testcase。
3. 若包含 P1，则按**依赖顺序**（见下方 Execution Order）执行对应 skill，而非按 case 编号 1→18。
4. 若某 case 在 daily 文件中不存在，则跳过并记录 skipped。
5. 每个 case 结束后记录 pass/fail/skipped 和关键证据（截图、提示信息、状态字段）。

## Execution Order (按依赖关系排列)

按以下顺序执行，确保每个 case 执行时所需的资源已经创建好：

### Phase 1: 基础资源创建
| 顺序 | Case | Skill | 说明 |
|------|------|-------|------|
| 1 | Case 2 | dtl-p1-case-02-create-lab | 创建 lab（几乎所有 case 的前置） |
| 2 | Case 4 | dtl-p1-case-04-browse-lab | 浏览 lab（仅需 lab 存在） |
| 3 | Case 14 | dtl-p1-case-14-save-lab-shutdown-schedule | 配置 lab shutdown 策略（仅需 lab） |

### Phase 2: 创建 VM
| 顺序 | Case | Skill | 说明 |
|------|------|-------|------|
| 4 | Case 5 | dtl-p1-case-05-create-vm | 创建 Windows + Linux VM（后续 VM 操作的前置） |
| 5 | Case 15 | dtl-p1-case-15-create-private-ip-vm | 创建 Private IP VM |
| 6 | Case 16 | dtl-p1-case-16-create-public-ip-vm | 创建 Public IP VM |

### Phase 3: VM 操作与验证
| 顺序 | Case | Skill | 说明 |
|------|------|-------|------|
| 7 | Case 1 | dtl-p1-case-01-connect-vm | 连接 VM（需 Running 的 Windows VM） |
| 8 | Case 9 | dtl-p1-case-09-lab-vm-shutdown | Lab VM 关机 |
| 9 | Case 7 | dtl-p1-case-07-start-vm | 启动已停止的 VM（需先关机） |
| 10 | Case 11 | dtl-p1-case-11-lab-vm-shutdown-delay | Lab VM shutdown 延迟验证 |
| 11 | Case 12 | dtl-p1-case-12-claim-any-vm | Claim VM |
| 12 | Case 18 | dtl-p1-case-18-search-lab-vm-global | 全局搜索 lab VM |

### Phase 4: Compute VM（独立，不依赖 lab VM）
| 顺序 | Case | Skill | 说明 |
|------|------|-------|------|
| 13 | Case 10 | dtl-p1-case-10-compute-vm-shutdown | Compute VM 关机 |
| 14 | Case 13 | dtl-p1-case-13-compute-vm-auto-shutdown-email | Compute VM 自动关机邮件 |

### Phase 5: 高级场景
| 顺序 | Case | Skill | 说明 |
|------|------|-------|------|
| 15 | Case 8 | dtl-p1-case-08-create-vm-from-custom-image | 从自定义镜像创建 VM |
| 16 | Case 17 | dtl-p1-case-17-create-environment-system-identity | 创建 Environment（系统标识） |

### Phase 6: 清理
| 顺序 | Case | Skill | 说明 |
|------|------|-------|------|
| 17 | Case 6 | dtl-p1-case-06-delete-vm | 删除 VM（在 VM 测试完成后） |
| 18 | Case 3 | dtl-p1-case-03-delete-lab | 删除 lab（最后执行，销毁所有资源） |

## Case Dependency Map

```
Case 2 (Create Lab)
├── Case 4 (Browse Lab)
├── Case 14 (Lab Shutdown Schedule)
├── Case 5 (Create VM)
│   ├── Case 1 (Connect VM)
│   ├── Case 9 (Lab VM Shutdown)
│   │   └── Case 7 (Start VM — 需先停止)
│   ├── Case 11 (Lab VM Shutdown Delay)
│   ├── Case 12 (Claim VM)
│   ├── Case 18 (Search Lab VM)
│   └── Case 6 (Delete VM — 最后清理)
├── Case 15 (Private IP VM)
├── Case 16 (Public IP VM)
├── Case 8 (Custom Image VM)
├── Case 17 (Environment System Identity)
└── Case 3 (Delete Lab — 最后执行)

独立: Case 10, Case 13 (Compute VM，不依赖 lab VM)
```

## Output Format

建议汇总输出为以下结构：

- runDate
- sourceFile
- total: 18
- passed
- failed
- skipped
- details: [{caseNo, skillName, status, evidence}]

## Execution Guidance

1. 读取 daily-selected-testcases.md。
2. 逐个触发 case skill。
3. 汇总结果为 daily 执行报告。
