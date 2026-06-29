---
name: dtl-p1-case-10-compute-vm-shutdown
description: "Automate P1 testcase 10 Compute VM shutdown. WHEN: run P1 case 10, compute VM auto-shutdown, Azure VM shutdown policy validation."
---

# P1 Case 10 Compute VM Shutdown

## Scope

验证非 lab 计算 VM 的自动关机配置与执行效果。

## Preconditions

- daily-selected-testcases.md 包含 P1 Case 10
- 已有非 lab compute VM

## Steps

1. 打开 compute VM 的 Auto-shutdown 页面（Portal 入口见 daily-testcase-reader 的 Weekday Plan 链接）。
2. 配置时间和通知。
3. 保存并等待触发窗口。
4. 验证 VM 自动停止。

## Pass Criteria

- 配置可保存，触发后 VM 状态变为 stopped/deallocated。

## Reporting

- 无论通过或失败都将结果追加到当天统一日报。
- 失败时至少保存一张截图作为证据。
- 输出建议：追加到当天统一日报 `test-report/daily-report-{MMDD}.md`，不单独生成文件。
