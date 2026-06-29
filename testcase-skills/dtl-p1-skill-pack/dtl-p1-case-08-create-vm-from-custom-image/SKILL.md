---
name: dtl-p1-case-08-create-vm-from-custom-image
description: "Automate P1 testcase 8 Create VM from custom image. WHEN: run P1 case 8, custom image VM automation, DTL VHD based VM creation."
---

# P1 Case 08 Create VM from Custom Image

## Scope

验证以 custom image 创建 VM 的成功率与结果一致性。

## Preconditions

- daily-selected-testcases.md 包含 P1 Case 8
- lab 中有可用 custom image

## Steps

1. 打开 Add VM 并搜索目标 image（Portal 入口见 daily-testcase-reader 的 Weekday Plan 链接）。
2. 选择 custom image，填写 VM 参数。
3. 提交创建并跟踪通知。
4. 验证 VM 出现在列表并最终 Running。
5. 打开 VM blade 核对 size/os/base。
6. 执行 Connect 验证可登录。

## Pass Criteria

- VM 成功创建并可连接，属性与所选 image 一致。

## Reporting

- 无论通过或失败都将结果追加到当天统一日报。
- 失败时至少保存一张截图作为证据。
- 输出建议：追加到当天统一日报 `test-report/daily-report-{MMDD}.md`，不单独生成文件。
