---
name: dtl-p1-case-18-search-lab-vm-global
description: "Automate P1 testcase 18 Search lab VM in global search. WHEN: run P1 case 18, global search lab VM automation, Azure portal global search validation."
---

# P1 Case 18 Search Lab VM in Global Search

## Scope

验证 Azure Portal 全局搜索能正确定位 lab VM。

## Preconditions

- daily-selected-testcases.md 包含 P1 Case 18
- 至少存在一个可搜索的 lab VM

## Steps

1. 在 portal 全局搜索框输入 VM 全名（Portal 入口见 daily-testcase-reader 的 Weekday Plan 链接）。
2. 验证结果中资源类型与名称匹配。
3. 点击搜索结果进入 VM blade。
4. 验证落地页面与目标 VM 一致。

## Pass Criteria

- 可从全局搜索准确命中并打开目标 lab VM。

## Reporting

- 无论通过或失败都将结果追加到当天统一日报。
- 失败时至少保存一张截图作为证据。
- 输出建议：追加到当天统一日报 `test-report/daily-report-{MMDD}.md`，不单独生成文件。
