---
name: dtl-p1-case-07-start-vm
description: "Automate P1 testcase 7 Manually start VM. WHEN: run P1 case 7, start VM automation, DTL VM start flow."
---

# P1 Case 07 Manually Start VM

## Scope

验证 stopped VM 手动启动流程与操作菜单变化。

## Preconditions

- daily-selected-testcases.md 包含 P1 Case 7
- 目标 VM 处于 stopped

## Steps

1. 选中 stopped VM 并打开菜单（Portal 入口见 daily-testcase-reader 的 Weekday Plan 链接）。
2. 验证 start 可用且 connect/stop/artifacts 不可用。
3. 点击 Start 并跟踪通知。
4. 验证状态转移到 Running。
5. 运行后再次检查菜单项。

## Pass Criteria

- 启动成功，状态与菜单项符合预期。

## Reporting

- 无论通过或失败都将结果追加到当天统一日报。
- 失败时至少保存一张截图作为证据。
- 输出建议：追加到当天统一日报 `test-report/daily-report-{MMDD}.md`，不单独生成文件。
