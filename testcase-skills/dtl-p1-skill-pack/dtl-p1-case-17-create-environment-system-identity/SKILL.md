---
name: dtl-p1-case-17-create-environment-system-identity
description: "Automate P1 testcase 17 Create environment with permission by system assigned identity. WHEN: run P1 case 17, system identity environment creation."
---

# P1 Case 17 Create Environment by System Assigned Identity

## Scope

验证 system assigned identity 场景下环境创建权限。

## Preconditions

- daily-selected-testcases.md 包含 P1 Case 17
- lab 已开启系统托管身份并具备目标资源权限

## Steps

1. 检查或启用 lab 的 system assigned identity（Portal 入口见 daily-testcase-reader 的 Weekday Plan 链接）。
2. 配置环境模板仓库与权限。
3. 发起环境创建。
4. 跟踪通知并验证环境状态。

## Pass Criteria

- 环境创建成功，权限链路可用。

## Reporting

- 无论通过或失败都将结果追加到当天统一日报。
- 失败时至少保存一张截图作为证据。
- 输出建议：追加到当天统一日报 `test-report/daily-report-{MMDD}.md`，不单独生成文件。
