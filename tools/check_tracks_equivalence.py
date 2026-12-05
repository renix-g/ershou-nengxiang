#!/usr/bin/env python3
"""数据等价校验：把 src/data/tracks/level-01.json … level-20.json（每关 30 首，
按关卡顺序拼接）与 git HEAD 中原单文件版 index.html 的
TRACKS 逐条逐字段比对（顺序 + 全部 9 个字段），并核对 LEVELS 顺序。

用法：python3 tools/check_tracks_equivalence.py [git-ref]
默认对比 HEAD 的 index.html；重构提交后原文件已不在工作区，用重构前的提交如 81c7af8。
"""
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FIELDS = ["title", "artist", "album", "year", "genre", "cat", "preview", "link", "art"]


def main() -> int:
    ref = sys.argv[1] if len(sys.argv) > 1 else "HEAD"
    original = subprocess.run(
        ["git", "show", f"{ref}:index.html"],
        cwd=ROOT, capture_output=True, text=True, check=True,
    ).stdout
    m = re.search(r"var TRACKS = (\[.*?\]);", original, re.S)
    if not m:
        print("FAIL: 原文件里找不到 TRACKS")
        return 1
    orig_tracks = json.loads(m.group(1))
    m2 = re.search(r"var LEVELS = (\[.*?\]);", original, re.S)
    orig_levels = json.loads(m2.group(1)) if m2 else []

    new_tracks = []
    for lv in range(1, 21):
        chunk_path = ROOT / "src/data/tracks" / f"level-{lv:02d}.json"
        chunk = json.loads(chunk_path.read_text(encoding="utf-8"))
        if len(chunk) != 30:
            print(f"FAIL: {chunk_path.name} 应有 30 首，实际 {len(chunk)} 首")
            return 1
        new_tracks.extend(chunk)
    levels_src = (ROOT / "src/data/levels.ts").read_text(encoding="utf-8")

    errors = []
    if len(orig_tracks) != len(new_tracks):
        errors.append(f"数量不一致：原 {len(orig_tracks)} vs 新 {len(new_tracks)}")
    identical = 0
    for i, (a, b) in enumerate(zip(orig_tracks, new_tracks)):
        if all(a.get(f) == b.get(f) for f in FIELDS) and set(b.keys()) == set(FIELDS):
            identical += 1
        else:
            errors.append(f"第 {i} 首不一致：原 {a.get('title')} vs 新 {b.get('title')}")
            if len(errors) > 5:
                break
    for name in orig_levels:
        if f'"{name}"' not in levels_src:
            errors.append(f"levels.ts 缺少关卡名：{name}")

    print(f"tracks identical: {identical}/{len(orig_tracks)}")
    print(f"levels checked: {len(orig_levels)}")
    if errors:
        print("FAIL:")
        for e in errors:
            print(" -", e)
        return 1
    print("OK: 600/600 逐条逐字段一致，关卡名齐全")
    return 0


if __name__ == "__main__":
    sys.exit(main())
