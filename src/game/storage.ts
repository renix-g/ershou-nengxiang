import { PER_LEVEL, TOTAL_LEVELS, TOTAL_TRACKS } from "./logic";
import type { GameData, SaveData } from "./types";

/**
 * 进度存档（本机保存，关掉页面再打开接着玩）。
 * key 与结构与原单文件版完全一致，单文件版的存档可被本版直接读取，反之亦然。
 * 存档只存在这台设备这个浏览器里，不上传。
 */
export const SAVE_KEY = "ershou-nengxiang-progress-v1";

type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function defaultStorage(): StorageLike | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function serializeSave(game: GameData): SaveData {
  return {
    v: 1,
    total: TOTAL_TRACKS,
    currentLevel: game.currentLevel,
    levels: game.levels,
    states: game.states,
    titleOrder: game.titleOrder,
  };
}

/** 立刻落盘；隐私模式/存储被禁时静默跳过，本局仍可正常玩（与原版一致）。 */
export function saveProgress(game: GameData, storage: StorageLike | null = defaultStorage()): void {
  if (!storage) return;
  try {
    storage.setItem(SAVE_KEY, JSON.stringify(serializeSave(game)));
  } catch {
    /* 静默跳过 */
  }
}

export function clearSavedProgress(storage: StorageLike | null = defaultStorage()): void {
  if (!storage) return;
  try {
    storage.removeItem(SAVE_KEY);
  } catch {
    /* 静默跳过 */
  }
}

/** 校验存档结构（与原版 loadProgress 的校验逐项一致），合法则返回游戏数据，否则 null。 */
export function parseSave(raw: string | null): GameData | null {
  if (!raw) return null;
  try {
    const d = JSON.parse(raw) as Partial<SaveData>;
    if (!d || d.v !== 1 || d.total !== TOTAL_TRACKS) return null;
    if (!Array.isArray(d.levels) || d.levels.length !== TOTAL_LEVELS) return null;
    if (!Array.isArray(d.states) || d.states.length !== TOTAL_TRACKS) return null;
    if (!Array.isArray(d.titleOrder) || d.titleOrder.length !== TOTAL_LEVELS) return null;
    for (let li = 0; li < TOTAL_LEVELS; li++) {
      if (!Array.isArray(d.titleOrder[li]) || d.titleOrder[li].length !== PER_LEVEL) return null;
    }
    const currentLevel = Math.min(Math.max(d.currentLevel || 0, 0), TOTAL_LEVELS - 1);
    return {
      currentLevel,
      levels: d.levels,
      states: d.states,
      titleOrder: d.titleOrder,
    };
  } catch {
    return null;
  }
}

export function loadProgress(storage: StorageLike | null = defaultStorage()): GameData | null {
  if (!storage) return null;
  let raw: string | null;
  try {
    raw = storage.getItem(SAVE_KEY);
  } catch {
    return null;
  }
  return parseSave(raw);
}
