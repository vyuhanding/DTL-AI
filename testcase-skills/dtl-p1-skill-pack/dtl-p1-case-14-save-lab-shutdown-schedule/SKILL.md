---
name: dtl-p1-case-14-save-lab-shutdown-schedule
description: "Automate P1 testcase 14 Save lab shutdown schedule. WHEN: run P1 case 14, save lab shutdown schedule automation."
---

# P1 Case 14 Save Lab Shutdown Schedule

## Scope

验证 lab shutdown schedule 的保存与回显。

## Preconditions

- daily-selected-testcases.md 包含 P1 Case 14
- 目标 lab 可编辑策略

## Steps

1. 打开 lab Auto-shutdown 配置（Portal 入口见 daily-testcase-reader 的 Weekday Plan 链接）。
2. 修改时间、时区、通知项并保存。
3. 刷新页面后复核配置值。
4. 记录保存结果与配置快照。

## Pass Criteria

- 保存成功，刷新后配置不丢失。

## Reporting

- 无论通过或失败都将结果追加到当天统一日报。
- 失败时至少保存一张截图作为证据。
- 输出建议：追加到当天统一日报 `test-report/daily-report-{MMDD}.md`，不单独生成文件。
