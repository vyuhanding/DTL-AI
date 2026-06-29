---
name: dtl-p1-case-13-compute-vm-auto-shutdown-email
description: "Automate P1 testcase 13 Configure auto-shutdown during Compute VM creation with email notification. WHEN: run P1 case 13, compute VM create auto-shutdown email."
---

# P1 Case 13 Compute VM Create with Auto-shutdown Email

## Scope

验证在 compute VM 创建阶段配置 auto-shutdown 与邮件通知。

## Preconditions

- daily-selected-testcases.md 包含 P1 Case 13
- 有可用邮箱用于通知验证

## Steps

1. 创建 compute VM 时启用 auto-shutdown（Portal 入口见 daily-testcase-reader 的 Weekday Plan 链接）。
2. 配置通知邮箱并保存。
3. 验证输入校验与保存状态。
4. 在触发前窗口确认通知邮件到达。

## Pass Criteria

- 创建流程可完成，通知配置有效并能收到邮件。

## Reporting

- 无论通过或失败都将结果追加到当天统一日报。
- 失败时至少保存一张截图作为证据。
- 输出建议：追加到当天统一日报 `test-report/daily-report-{MMDD}.md`，不单独生成文件。
