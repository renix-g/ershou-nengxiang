import { describe, expect, it } from "vitest";
import { createGameData } from "./logic";
import { SAVE_KEY, loadProgress, parseSave, saveProgress, serializeSave } from "./storage";

function memStorage() {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
    map: m,
  };
}

describe("存档兼容（与单文件版 v1 结构一致）", () => {
  it("SAVE_KEY 不变", () => {
    expect(SAVE_KEY).toBe("ershou-nengxiang-progress-v1");
  });

  it("save → load 往返一致，序列化字段与原版相同", () => {
    const s = memStorage();
    const g = createGameData(() => 0.5);
    g.currentLevel = 3;
    g.states[0].matched = true;
    saveProgress(g, s);
    const raw = s.map.get(SAVE_KEY)!;
    const parsed = JSON.parse(raw);
    expect(Object.keys(parsed).sort()).toEqual(
      ["currentLevel", "levels", "states", "titleOrder", "total", "v"].sort(),
    );
    expect(parsed.v).toBe(1);
    expect(parsed.total).toBe(600);
    const loaded = loadProgress(s);
    expect(loaded).toEqual(g);
  });

  it("能读单文件版写下的存档（手工构造的 v1 原始 JSON）", () => {
    const g = createGameData(() => 0.5);
    const legacy = JSON.stringify({
      v: 1,
      total: 600,
      currentLevel: 700, // 越界应被钳制到 19（与原版一致）
      levels: g.levels,
      states: g.states,
      titleOrder: g.titleOrder,
    });
    const loaded = parseSave(legacy);
    expect(loaded?.currentLevel).toBe(19);
    expect(loaded?.states).toHaveLength(600);
  });

  it("非法存档被拒绝", () => {
    expect(parseSave(null)).toBeNull();
    expect(parseSave("not json")).toBeNull();
    expect(parseSave(JSON.stringify({ v: 2, total: 600 }))).toBeNull();
    expect(parseSave(JSON.stringify({ v: 1, total: 599 }))).toBeNull();
    const g = createGameData(() => 0.5);
    const bad = serializeSave(g);
    bad.titleOrder[0] = bad.titleOrder[0].slice(0, 29);
    expect(parseSave(JSON.stringify(bad))).toBeNull();
  });
});
