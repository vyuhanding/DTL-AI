---
name: dtl-p1-case-11-lab-vm-shutdown-delay
description: "Automate P1 testcase 11 Lab VM shutdown with delay. WHEN: run P1 case 11, lab VM shutdown delay, skip shutdown link validation."
---

# P1 Case 11 Lab VM Shutdown with Delay

## Scope

验证 auto-shutdown 延时和 skip 链接行为。

## Preconditions

- daily-selected-testcases.md 包含 P1 Case 11
- lab VM 正在运行且开启通知

## Steps

1. 配置 auto-shutdown 并开启通知（email/webhook）（Portal 入口见 daily-testcase-reader 的 Weekday Plan 链接）。
2. 在提醒到达时打开 skip 链接。
3. 到达关机时间后观察 VM 状态。
4. 记录通知和 skip 结果。

## Pass Criteria

- skip 后 VM 不应被关机，通知链路正常。

## Reporting

- 无论通过或失败都将结果追加到当天统一日报。
- 失败时至少保存一张截图作为证据。
- 输出建议：追加到当天统一日报 `test-report/daily-report-{MMDD}.md`，不单独生成文件。
