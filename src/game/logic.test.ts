import { describe, expect, it } from "vitest";
import {
  PER_LEVEL,
  TOTAL_LEVELS,
  TOTAL_TRACKS,
  computeTotals,
  createGameData,
  firstUnmatchedOfLevel,
  firstUnpassed,
  isLevelPassed,
  levelOf,
  levelRange,
  nextUnmatchedAfter,
  shuffle,
} from "./logic";
import type { LevelState, SongState } from "./types";

function freshStates(): SongState[] {
  return Array.from({ length: TOTAL_TRACKS }, () => ({
    matched: false,
    wrongs: 0,
    hintUsed: false,
    firstTry: false,
    heard: false,
  }));
}
function freshLevels(): LevelState[] {
  return Array.from({ length: TOTAL_LEVELS }, () => ({
    matched: 0,
    firstTry: 0,
    done: false,
    passed: false,
  }));
}

describe("shuffle", () => {
  it("返回排列且不改原数组", () => {
    const src = [1, 2, 3, 4, 5, 6, 7, 8];
    const out = shuffle(src, () => 0.42);
    expect([...out].sort((a, b) => a - b)).toEqual(src);
    expect(src).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });
  it("rng 恒为 0 时结果确定（与原版 Fisher–Yates 一致）", () => {
    expect(shuffle([0, 1, 2, 3], () => 0)).toEqual([1, 2, 3, 0]);
  });
});

describe("关卡切片", () => {
  it("levelOf / levelRange", () => {
    expect(levelOf(0)).toBe(0);
    expect(levelOf(29)).toBe(0);
    expect(levelOf(30)).toBe(1);
    expect(levelOf(599)).toBe(19);
    expect(levelRange(2)).toEqual(Array.from({ length: 30 }, (_, k) => 60 + k));
    expect(PER_LEVEL).toBe(30);
    expect(TOTAL_TRACKS).toBe(600);
  });
});

describe("未配对查找", () => {
  it("firstUnmatchedOfLevel 跳过已配对", () => {
    const states = freshStates();
    states[30].matched = true;
    states[31].matched = true;
    expect(firstUnmatchedOfLevel(states, 1)).toBe(32);
    for (let k = 0; k < 30; k++) states[k].matched = true;
    expect(firstUnmatchedOfLevel(states, 0)).toBe(-1);
  });
  it("nextUnmatchedAfter 本关内环绕且不返回自己", () => {
    const states = freshStates();
    expect(nextUnmatchedAfter(states, 5)).toBe(6);
    expect(nextUnmatchedAfter(states, 29)).toBe(0);
    states[6].matched = true;
    expect(nextUnmatchedAfter(states, 5)).toBe(7);
    for (let k = 0; k < 30; k++) if (k !== 5) states[k].matched = true;
    expect(nextUnmatchedAfter(states, 5)).toBe(-1);
    expect(nextUnmatchedAfter(states, -1)).toBe(-1);
  });
});

describe("过关与汇总", () => {
  it("isLevelPassed 需要 30 首全配对（PASS_NEED=20 不参与判定）", () => {
    const lv: LevelState = { matched: 20, firstTry: 20, done: false, passed: false };
    expect(isLevelPassed(lv)).toBe(false);
    lv.matched = 30;
    expect(isLevelPassed(lv)).toBe(true);
  });
  it("firstUnpassed 返回第一个未过关关卡，全过关时停在最后一关", () => {
    const levels = freshLevels();
    expect(firstUnpassed(levels)).toBe(0);
    levels[0].passed = true;
    levels[1].passed = true;
    expect(firstUnpassed(levels)).toBe(2);
    levels.forEach((l) => (l.passed = true));
    expect(firstUnpassed(levels)).toBe(19);
  });
  it("computeTotals 从明细重算", () => {
    const states = freshStates();
    const levels = freshLevels();
    states[0] = { ...states[0], matched: true, firstTry: true };
    states[1] = { ...states[1], matched: true, firstTry: false };
    levels[3].passed = true;
    expect(computeTotals({ levels, states })).toEqual({
      matchedTotal: 2,
      firstTryTotal: 1,
      levelsPassed: 1,
    });
  });
  it("createGameData 生成合法新局：20 关 titleOrder 各含本关 30 个下标", () => {
    const g = createGameData(() => 0.5);
    expect(g.levels).toHaveLength(20);
    expect(g.states).toHaveLength(600);
    for (let li = 0; li < 20; li++) {
      expect([...g.titleOrder[li]].sort((a, b) => a - b)).toEqual(levelRange(li));
    }
  });
});
