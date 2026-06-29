#!/usr/bin/env python3
import argparse
import datetime as dt
import re
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent

DAY_PLAN = {
    "monday": [("P1", "all"), ("P2", (1, 24))],
    "tuesday": [("P1", "all"), ("P2", (25, 47))],
    "wednesday": [("P1", "all"), ("P3", "all")],
    "thursday": [("P1", "all"), ("P2", (1, 24))],
    "friday": [("P1", "all"), ("P2", (25, 47))],
}

CASE_HEADING = re.compile(r"^## Test Case (\d+):\s*(.+?)\s*$")


def normalize_day(day_value: str) -> str:
    value = day_value.strip().lower()
    aliases = {
        "mon": "monday",
        "tue": "tuesday",
        "tues": "tuesday",
        "wed": "wednesday",
        "thu": "thursday",
        "thur": "thursday",
        "thurs": "thursday",
        "fri": "friday",
        "周一": "monday",
        "周二": "tuesday",
        "周三": "wednesday",
        "周四": "thursday",
        "周五": "friday",
    }
    return aliases.get(value, value)


def current_weekday_name() -> str:
    return dt.datetime.now().strftime("%A").lower()


def parse_cases(markdown_file: Path):
    lines = markdown_file.read_text(encoding="utf-8").splitlines()
    cases = []
    current = None

    for line in lines:
        match = CASE_HEADING.match(line)
        if match:
            if current is not None:
                cases.append(current)
            current = {
                "num": int(match.group(1)),
                "title": match.group(2).strip(),
                "lines": [line],
            }
            continue

        if current is not None:
            current["lines"].append(line)

    if current is not None:
        cases.append(current)

    return cases


def pick_cases(cases, selector):
    if selector == "all":
        return cases
    start, end = selector
    return [c for c in cases if start <= c["num"] <= end]


def build_output(day_key: str):
    plan = DAY_PLAN.get(day_key)
    if not plan:
        supported = ", ".join(DAY_PLAN.keys())
        raise ValueError(f"Unsupported day '{day_key}'. Supported: {supported}")

    output_lines = []
    output_lines.append(f"# Daily Testcases - {day_key.title()}")
    output_lines.append("")
    output_lines.append("## Selection Plan")

    for source, selector in plan:
        if selector == "all":
            scope = "all"
        else:
            scope = f"{selector[0]}-{selector[1]}"
        output_lines.append(f"- {source}: {scope}")

    output_lines.append("")

    warnings = []

    for source, selector in plan:
        source_file = BASE_DIR / f"{source}-testcases.md"
        if not source_file.exists():
            warnings.append(f"Missing source file: {source_file.name}")
            continue

        cases = parse_cases(source_file)
        chosen = pick_cases(cases, selector)

        output_lines.append(f"## {source} Selected Test Cases")
        output_lines.append("")

        if selector != "all":
            expected_start, expected_end = selector
            found_nums = {c["num"] for c in chosen}
            missing = [n for n in range(expected_start, expected_end + 1) if n not in found_nums]
            if missing:
                warnings.append(
                    f"{source} missing case numbers in requested range {expected_start}-{expected_end}: {missing}"
                )

        if not chosen:
            output_lines.append("_No matching test cases found._")
            output_lines.append("")
            continue

        for case in chosen:
            output_lines.extend(case["lines"])
            output_lines.append("")

    if warnings:
        output_lines.append("## Warnings")
        output_lines.append("")
        for item in warnings:
            output_lines.append(f"- {item}")
        output_lines.append("")

    return "\n".join(output_lines).rstrip() + "\n"


def main():
    parser = argparse.ArgumentParser(
        description="Generate daily testcase bundle based on weekday plan."
    )
    parser.add_argument(
        "--day",
        default=None,
        help="Day override, e.g. Monday/Tuesday or 周一/周二. Default: today.",
    )
    parser.add_argument(
        "--output",
        default=str(BASE_DIR / "daily-selected-testcases.md"),
        help="Output markdown file path.",
    )

    args = parser.parse_args()
    day_key = normalize_day(args.day) if args.day else current_weekday_name()
    content = build_output(day_key)

    out_path = Path(args.output)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(content, encoding="utf-8")

    print(f"Generated: {out_path}")
    print(f"Day plan : {day_key}")


if __name__ == "__main__":
    main()
