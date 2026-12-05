import { fireEvent, render, screen } from "@testing-library/react";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import { SAVE_KEY } from "./game/storage";

beforeAll(() => {
  // jsdom 未实现媒体播放，做最小桩（与真实浏览器行为无关，仅供渲染冒烟测试）
  window.HTMLMediaElement.prototype.play = vi.fn().mockResolvedValue(undefined);
  window.HTMLMediaElement.prototype.pause = vi.fn();
  window.HTMLMediaElement.prototype.load = vi.fn();
  window.HTMLElement.prototype.scrollTo = vi.fn();
  window.scrollTo = vi.fn();
});

beforeEach(() => {
  localStorage.clear();
});

describe("App 冒烟", () => {
  it("列表页渲染 20 关与进度", () => {
    render(<App />);
    expect(screen.getByText("耳熟，", { exact: false })).toBeTruthy();
    expect(document.querySelectorAll(".level-tile")).toHaveLength(20);
    expect(document.getElementById("hero-progress")?.textContent).toContain("0/20");
  });

  it("点第一关进入详情页：30 个歌名格 + 30 个播放按钮，并写下存档", () => {
    render(<App />);
    fireEvent.click(document.getElementById("chip-0")!);
    expect(document.getElementById("screen-game")?.classList.contains("active")).toBe(true);
    expect(document.querySelectorAll(".title-chip")).toHaveLength(30);
    expect(document.querySelectorAll(".song-btn")).toHaveLength(30);
    expect(document.getElementById("gt-name")?.textContent).toBe("启程 · 全民金曲");
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY)!);
    expect(saved.v).toBe(1);
    expect(saved.states).toHaveLength(600);
  });

  it("选歌 → 点对歌名：配对计数 +1；点错只闪烁不配对", () => {
    render(<App />);
    fireEvent.click(document.getElementById("chip-0")!);
    // 第一首（qi=0）的歌名格
    const titleChip0 = document.getElementById("chip-t-0")!;
    const wrongChip = document.getElementById("chip-t-1")!;
    fireEvent.click(document.getElementById("sbtn-0")!);
    fireEvent.click(wrongChip);
    expect(document.getElementById("hud-round")?.textContent).toContain("已配对 0 / 30");
    fireEvent.click(titleChip0);
    expect(document.getElementById("hud-round")?.textContent).toContain("已配对 1 / 30");
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY)!);
    expect(saved.states[0].matched).toBe(true);
    expect(saved.states[0].firstTry).toBe(false); // 先错了一次，所以不是一次猜对
    expect(saved.states[0].wrongs).toBe(1);
  });
});
