---
name: dtl-p1-case-12-claim-any-vm
description: "Automate P1 testcase 12 Claim any VM. WHEN: run P1 case 12, claim any VM automation, DTL claimable VM flow."
---

# P1 Case 12 Claim Any VM

## Scope

验证 Claim any VM 的抢占与状态迁移。

## Preconditions

- daily-selected-testcases.md 包含 P1 Case 12
- lab 中存在 claimable VM

## Steps

1. 在 Claimable virtual machines 页面点击 Claim any（Portal 入口见 daily-testcase-reader 的 Weekday Plan 链接）。
2. 跟踪通知状态。
3. 验证目标 VM 从 claimable 移到 my virtual machines。
4. 验证 VM 后续可执行 stop/delete 等操作。

## Pass Criteria

- Claim 成功，列表归属变化正确。

## Reporting

- 无论通过或失败都将结果追加到当天统一日报。
- 失败时至少保存一张截图作为证据。
- 输出建议：追加到当天统一日报 `test-report/daily-report-{MMDD}.md`，不单独生成文件。
