---
name: dtl-daily-testcase-reader
description: "Generate daily-selected-testcases.md from weekday plan by reading P1/P2/P3 testcase markdown files. Supports auto weekday and --day override. WHEN: 生成今日测试清单, daily testcase reader, run daily testcase selection, 读取今天要跑的case, build daily-selected-testcases, 按星期筛选测试用例."
metadata:
	author: v-yuhanding
	version: "1.0.0"
---

# DTL Daily Testcase Reader

## Purpose

根据星期计划自动从以下源文件抽取 case，并生成当天执行清单：

- `catch/testcases/P1-testcases.md`
- `catch/testcases/P2-testcases.md`
- `catch/testcases/P3-testcases.md`

输出文件默认写入：`catch/testcases/daily-selected-testcases.md`

---

## Source Script

该 skill 调用脚本：`catch/testcases/load_daily_testcases.py`

脚本能力：

1. 自动识别当天星期（Monday-Friday）
2. 支持 `--day` 手动覆盖星期
3. 读取并解析各 P-level markdown 中的 `## Test Case N:` 段落
4. 生成当天 case 合集，并附带 Selection Plan 与 Warnings

---

## Weekday Plan

按脚本内置 `DAY_PLAN` 选择：

| Day | Selection |
|---|---|
| Monday | P1(all), P2(1-24) |
| Tuesday | P1(all), P2(25-47) |
| Wednesday | P1(all), P3(all) |
| Thursday | P1(all), P2(1-24) |
| Friday | P1(all), P2(25-47) |

---

## Execution

### Default (today)

```powershell
D:/Python/Python311/python.exe catch/testcases/load_daily_testcases.py
```

### Override day

```powershell
D:/Python/Python311/python.exe catch/testcases/load_daily_testcases.py --day Monday
```

支持英文缩写和中文别名，例如：`Mon`, `Tue`, `周一`, `周二`。

### Custom output path

```powershell
D:/Python/Python311/python.exe catch/testcases/load_daily_testcases.py --output catch/testcases/daily-selected-testcases.md
```

---

## Validation Checklist

执行后必须确认：

1. 终端输出包含：`Generated: ...daily-selected-testcases.md`
2. 终端输出包含：`Day plan : <weekday>`
3. 输出文件存在且包含：
	 - `# Daily Testcases - <Day>`
	 - `## Selection Plan`
	 - 对应 P-level 章节，例如 `## P1 Selected Test Cases`
4. 如存在源文件缺失或 case 范围缺口，应在输出中出现 `## Warnings`

---

## Error Handling

若生成失败，按以下顺序排查：

1. 检查脚本路径：`catch/testcases/load_daily_testcases.py`
2. 检查源文件是否存在：`P1-testcases.md`, `P2-testcases.md`, `P3-testcases.md`
3. 检查 Python 路径：`D:/Python/Python311/python.exe`
4. 若传了 `--day`，确认 day 值在支持集合内（Monday-Friday 或其别名）

---

## Output Contract

该 skill 仅负责生成 daily case 清单，不执行任何 portal 自动化。后续由上游 orchestration skill（如 `dtl-daily-master-runner`）读取输出并触发 P1/P2/P3 suite。

---

## Quick Start Phrases

用户可用以下表达触发：

- "生成今天的 testcase 清单"
- "run daily testcase reader"
- "按周三生成 daily-selected-testcases"
- "生成 Monday 的测试清单"
