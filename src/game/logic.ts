import { LEVELS } from "../data/levels";
import type { GameData, LevelState, SongState } from "./types";

export const PER_LEVEL = 30;
export const TOTAL_LEVELS = LEVELS.length;
export const TOTAL_TRACKS = TOTAL_LEVELS * PER_LEVEL;
/**
 * 原单文件版定义了 PASS_NEED = 20，但全脚本从未引用它：
 * 实际过关条件是本关 30 首全部配对（lv.matched >= PER_LEVEL）。
 * 这里保留常量仅作记录，判定逻辑不要用它。
 */
export const PASS_NEED = 20;

/** Fisher–Yates 打乱（与原版算法一致），返回新数组，不改原数组。 */
export function shuffle<T>(arr: readonly T[], rng: () => number = Math.random): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const t = a[i];
    a[i] = a[j];
    a[j] = t;
  }
  return a;
}

/** 全局曲目下标 → 所在关卡。 */
export function levelOf(qi: number): number {
  return Math.floor(qi / PER_LEVEL);
}

/** 某一关的全局曲目下标范围 [start, start + PER_LEVEL)。 */
export function levelRange(li: number): number[] {
  const start = li * PER_LEVEL;
  return Array.from({ length: PER_LEVEL }, (_, k) => start + k);
}

/** 第一关未过关的关卡下标（全部过关时返回最后一关），与原版 firstUnpassed 一致。 */
export function firstUnpassed(levels: readonly LevelState[]): number {
  let f = 0;
  while (f < TOTAL_LEVELS - 1 && levels[f].passed) f++;
  return f;
}

/** 本关第一首未配对歌曲的全局下标，没有则 -1。 */
export function firstUnmatchedOfLevel(states: readonly SongState[], li: number): number {
  const start = li * PER_LEVEL;
  for (let k = 0; k < PER_LEVEL; k++) {
    if (!states[start + k].matched) return start + k;
  }
  return -1;
}

/**
 * qi 之后（本关内环绕）的第一首未配对歌曲下标，没有则 -1。
 * 原版用于预加载下一首候选与配对成功后自动切歌。
 */
export function nextUnmatchedAfter(states: readonly SongState[], qi: number): number {
  if (qi < 0) return -1;
  const li = levelOf(qi);
  const start = li * PER_LEVEL;
  const from = qi - start;
  for (let step = 1; step <= PER_LEVEL; step++) {
    const cand = start + ((from + step) % PER_LEVEL);
    if (cand !== qi && !states[cand].matched) return cand;
  }
  return -1;
}

/** 从逐首/逐关明细重算汇总数（与原版读档时的重算口径一致）。 */
export function computeTotals(game: Pick<GameData, "levels" | "states">): {
  matchedTotal: number;
  firstTryTotal: number;
  levelsPassed: number;
} {
  let matchedTotal = 0;
  let firstTryTotal = 0;
  for (const st of game.states) {
    if (st.matched) {
      matchedTotal += 1;
      if (st.firstTry) firstTryTotal += 1;
    }
  }
  let levelsPassed = 0;
  for (const lv of game.levels) if (lv.passed) levelsPassed += 1;
  return { matchedTotal, firstTryTotal, levelsPassed };
}

/** 过关判定：本关全部配对即过关（原版 lv.matched >= PER_LEVEL，与 PASS_NEED 无关）。 */
export function isLevelPassed(lv: LevelState): boolean {
  return lv.matched >= PER_LEVEL;
}

/** 新开一局的初始数据：每关歌名顺序独立打乱。 */
export function createGameData(rng: () => number = Math.random): GameData {
  const levels: LevelState[] = [];
  const titleOrder: number[][] = [];
  for (let li = 0; li < TOTAL_LEVELS; li++) {
    levels.push({ matched: 0, firstTry: 0, done: false, passed: false });
    titleOrder.push(shuffle(levelRange(li), rng));
  }
  const states: SongState[] = Array.from({ length: TOTAL_TRACKS }, () => ({
    matched: false,
    wrongs: 0,
    hintUsed: false,
    firstTry: false,
    heard: false,
  }));
  return { currentLevel: 0, levels, states, titleOrder };
}
