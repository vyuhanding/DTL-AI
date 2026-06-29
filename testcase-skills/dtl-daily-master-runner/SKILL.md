---
name: dtl-daily-master-runner
description: "One-click daily DTL automation: auto-detect weekday, generate testcase list, then sequentially run P1/P2/P3 suites. WHEN: 每日一键执行, run today's DTL tests, daily master run, 今天的测试, 一键跑所有, run all daily testcases, 开始今天的自动化, start daily automation, run daily, 执行今日测试."
metadata:
  author: v-yuhanding
  version: "1.0.0"
---

# DTL Daily Master Runner

## Purpose

**一键启动**每日 DTL 自动化测试。自动完成以下三步：

1. 读取星期几 → 确定今天要跑哪些 P-level / case 范围
2. 调用 `dtl-daily-testcase-reader` 生成 `daily-selected-testcases.md`
3. 按顺序串联执行对应的 P1 / P2 / P3 automation suite skill

用户只需说 **"帮我执行今天的 DTL 测试"** 即可。

---

## Weekday Schedule

| 星期 | Suite 1 | Suite 2 |
|------|---------|---------|
| **周一 Monday** | P1 (all 18) | P2 (1-24) |
| **周二 Tuesday** | P1 (all 18) | P2 (25-47) |
| **周三 Wednesday** | P1 (all 18) | P3 (all 17) |
| **周四 Thursday** | P1 (all 18) | P2 (1-24) |
| **周五 Friday** | P1 (all 18) | P2 (25-47) |

---

## Execution Flow

### Step 1: Generate Daily Testcase List

运行 `dtl-daily-testcase-reader` skill：

```powershell
D:/Python/Python311/python.exe catch/testcases/load_daily_testcases.py
```

这会根据今天星期几生成 `catch/testcases/daily-selected-testcases.md`。

确认文件已生成且包含正确的 P-level 章节。

### Step 2: Determine Today's Suite Execution Plan

读取上方 **Weekday Schedule** 表，确定今天要执行的两个 suite。

登录入口由各自的 `login-azure-account.mjs` 脚本负责，不在本 skill 中维护。

### Step 3: Execute Suite 1

根据今天的 Suite 1 类型，读取对应 skill 并执行：

| P-Level | Skill 文件路径 |
|---------|---------------|
| P1 | `dtl-p1-skill-pack/dtl-p1-daily-automation-suite/SKILL.md` |
| P2 (1-24) | `dtl-p2-skill-pack/dtl-p2-daily-automation-suite/skill1.md` |
| P2 (25-47) | `dtl-p2-skill-pack/dtl-p2-daily-automation-suite/skill2.md` |
| P3 | `dtl-p3-skill-pack/dtl-p3-daily-automation-suite/SKILL.md` |

**执行时由各自的 login 脚本接管登录入口**，suite 内所有 case 不再从本 skill 读取入口配置。

Suite 1 执行完毕后，收集汇总结果。

### Step 4: Execute Suite 2

与 Step 3 相同流程，执行第二个 suite。

Suite 2 执行完毕后，收集汇总结果。

### Step 5: Generate Daily Summary Report

合并两个 suite 的结果，输出最终日报。

---

## Suite-to-Skill Reference

| Suite | Skill Name | 读取方式 |
|-------|-----------|---------|
| P1 (all 18 cases) | `dtl-p1-daily-automation-suite` | 读取 SKILL.md → 按 6-phase 依赖顺序执行 CASE-LIST.md 中的 18 个 case skill |
| P2 (case 1-24) | `dtl-p2-daily-automation-suite` skill1 | 读取 skill1.md → 按顺序执行 case 1-24 |
| P2 (case 25-47) | `dtl-p2-daily-automation-suite` skill2 | 读取 skill2.md → 按顺序执行 case 25-47 |
| P3 (all 17 cases) | `dtl-p3-daily-automation-suite` | 读取 SKILL.md → 按顺序执行 case 1-17 |

---

## Orchestration Rules

1. **必须先执行 Step 1**（生成 daily testcase 文件），再执行 suite。
2. **Suite 1 必须完成后**再开始 Suite 2（避免同时操作同一 portal 资源）。
3. 若某 suite 不在今天计划中，跳过并标记 `N/A`。
4. 每个 suite 内部的执行规则由各自的 automation suite skill 控制（P1 按依赖顺序，P2/P3 按编号顺序）。
5. 单个 case fail 不阻断后续 case，记录 fail 继续执行。
6. 登录入口由各自的 login 脚本负责，**不要在本 skill 中维护入口配置**。

---

## Daily Summary Report Format

执行完毕后输出以下汇总：

```markdown
# DTL Daily Test Report — {YYYY-MM-DD} ({Weekday})

## Execution Summary

| Suite | Total | Passed | Failed | Skipped |
|-------|-------|--------|--------|---------|
| {Suite1 name} | ... | ... | ... | ... |
| {Suite2 name} | ... | ... | ... | ... |
| **Total** | **...** | **...** | **...** | **...** |

## Suite 1: {name}

| # | Case | Skill | Status | Evidence |
|---|------|-------|--------|----------|
| 1 | ... | ... | PASS/FAIL/SKIP | ... |
| ... | | | | |

## Suite 2: {name}

| # | Case | Skill | Status | Evidence |
|---|------|-------|--------|----------|
| 1 | ... | ... | PASS/FAIL/SKIP | ... |
| ... | | | | |

## Failures (if any)

- Case X: {failure reason + screenshot path}
```

---

## Override: Run Specific Day

如需补跑某天的计划（例如周一未跑，周三补跑周一的）：

告诉 agent: **"按周一的计划执行"** 或 **"run Monday's plan"**

agent 将：
1. 运行 `load_daily_testcases.py --day Monday` 生成对应文件
2. 按周一的 Schedule 执行

---

## Quick Start

用户只需说以下任意一句：

- "帮我执行今天的 DTL 测试"
- "run today's DTL tests"
- "开始今天的自动化"
- "一键跑所有"

Agent 将自动：
1. 检测今天星期几
2. 生成 daily testcase 清单
3. 串行执行两个 suite
4. 输出日报
