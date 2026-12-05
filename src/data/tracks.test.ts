import { describe, expect, it } from "vitest";
import type { Track } from "../game/types";
import { LEVEL_HUES, LEVELS } from "./levels";
import { TRACKS } from "./tracks";

const REQUIRED_FIELDS = [
  "title",
  "artist",
  "album",
  "year",
  "genre",
  "cat",
  "preview",
  "link",
  "art",
] as const;

describe("曲库数据完整性", () => {
  it("共 600 首，20 关 × 每关 30 首", () => {
    expect(TRACKS).toHaveLength(600);
    expect(LEVELS).toHaveLength(20);
    expect(LEVEL_HUES).toHaveLength(20);
  });

  it("每首必填字段非空", () => {
    for (const [i, t] of TRACKS.entries()) {
      for (const f of REQUIRED_FIELDS) {
        expect(t[f], `track #${i} field ${f}`).toBeTruthy();
      }
    }
  });

  it("无重复的 title+artist+preview 组合", () => {
    const seen = new Set<string>();
    for (const t of TRACKS) {
      const key = `${t.title}${t.artist}${t.preview}`;
      expect(seen.has(key), `duplicate: ${t.title} / ${t.artist}`).toBe(false);
      seen.add(key);
    }
    expect(seen.size).toBe(600);
  });

  it("preview / art / link 均为 Apple / iTunes 官方域名", () => {
    for (const t of TRACKS) {
      expect(new URL(t.preview).hostname).toBe("audio-ssl.itunes.apple.com");
      expect(new URL(t.art).hostname.endsWith("mzstatic.com")).toBe(true);
      expect(new URL(t.link).hostname).toBe("music.apple.com");
    }
  });

  it("按关拆分文件：tracks/level-01.json … level-20.json 各 30 首，拼接与 TRACKS 一致", () => {
    const modules = import.meta.glob<{ default: Track[] }>("./tracks/*.json", {
      eager: true,
    });
    const names = Object.keys(modules).sort();
    expect(names).toHaveLength(20);
    const concatenated: Track[] = [];
    for (const [i, name] of names.entries()) {
      expect(name).toBe(
        `./tracks/level-${String(i + 1).padStart(2, "0")}.json`,
      );
      const chunk = modules[name].default;
      expect(chunk, name).toHaveLength(30);
      concatenated.push(...chunk);
    }
    expect(concatenated).toEqual(TRACKS);
  });

  it("分组顺序：每 30 首构成一关，600 首预览链接互不重复", () => {
    const previews = new Set(TRACKS.map((t) => t.preview));
    expect(previews.size).toBe(600);
    for (let li = 0; li < 20; li++) {
      expect(TRACKS.slice(li * 30, li * 30 + 30)).toHaveLength(30);
    }
  });
});
