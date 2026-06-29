---
name: dtl-p1-case-09-lab-vm-shutdown
description: "Automate P1 testcase 9 Lab VM shutdown. WHEN: run P1 case 9, shutdown lab VM automation, DTL stop VM validation."
---

# P1 Case 09 Lab VM Shutdown

## Scope

验证 lab VM 在自动关机策略下的关机行为。

## Preconditions

- daily-selected-testcases.md 包含 P1 Case 9
- 目标 lab VM 为 running

## Steps

1. 配置或确认 lab auto-shutdown 策略（Portal 入口见 daily-testcase-reader 的 Weekday Plan 链接）。
2. 等待策略触发窗口。
3. 观察 VM 状态由 running 到 stopped(deallocated)。
4. 记录通知与状态变化时间。

## Pass Criteria

- 在预期时间窗口内完成关机且状态正确。

## Reporting

- 无论通过或失败都将结果追加到当天统一日报。
- 失败时至少保存一张截图作为证据。
- 输出建议：追加到当天统一日报 `test-report/daily-report-{MMDD}.md`，不单独生成文件。
