import type { Track } from "../game/types";
import level01 from "./tracks/level-01.json";
import level02 from "./tracks/level-02.json";
import level03 from "./tracks/level-03.json";
import level04 from "./tracks/level-04.json";
import level05 from "./tracks/level-05.json";
import level06 from "./tracks/level-06.json";
import level07 from "./tracks/level-07.json";
import level08 from "./tracks/level-08.json";
import level09 from "./tracks/level-09.json";
import level10 from "./tracks/level-10.json";
import level11 from "./tracks/level-11.json";
import level12 from "./tracks/level-12.json";
import level13 from "./tracks/level-13.json";
import level14 from "./tracks/level-14.json";
import level15 from "./tracks/level-15.json";
import level16 from "./tracks/level-16.json";
import level17 from "./tracks/level-17.json";
import level18 from "./tracks/level-18.json";
import level19 from "./tracks/level-19.json";
import level20 from "./tracks/level-20.json";

/**
 * 全部 600 首曲库，顺序与原单文件版 TRACKS 完全一致：每 30 首一关。
 * 曲库按关拆分存放于 ./tracks/level-01.json … level-20.json（每关 30 首），
 * 这里按关卡顺序拼接回完整曲库。
 */
export const TRACKS: Track[] = [
  ...(level01 as Track[]),
  ...(level02 as Track[]),
  ...(level03 as Track[]),
  ...(level04 as Track[]),
  ...(level05 as Track[]),
  ...(level06 as Track[]),
  ...(level07 as Track[]),
  ...(level08 as Track[]),
  ...(level09 as Track[]),
  ...(level10 as Track[]),
  ...(level11 as Track[]),
  ...(level12 as Track[]),
  ...(level13 as Track[]),
  ...(level14 as Track[]),
  ...(level15 as Track[]),
  ...(level16 as Track[]),
  ...(level17 as Track[]),
  ...(level18 as Track[]),
  ...(level19 as Track[]),
  ...(level20 as Track[]),
];
