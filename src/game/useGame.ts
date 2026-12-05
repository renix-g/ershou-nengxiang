import { useCallback, useEffect, useRef, useState } from "react";
import { TRACKS } from "../data/tracks";
import {
  PER_LEVEL,
  TOTAL_LEVELS,
  computeTotals,
  createGameData,
  firstUnmatchedOfLevel,
  levelOf,
  nextUnmatchedAfter,
} from "./logic";
import { loadProgress, saveProgress } from "./storage";
import type { GameData } from "./types";

export type StatusKind = "" | "good" | "bad" | "hint";
export interface Status {
  text: string;
  kind: StatusKind;
}

export type View = "list" | "game";
/** 配对成功后播放按钮的消除阶段：reveal（封面变清晰）→ pop（缩小消失）→ gone（matched 渲染）。 */
export type BtnAnim = "reveal" | "pop";

const DEFAULT_STATUS: Status = { text: "点下面一首歌，再点它的歌名。", kind: "" };

/**
 * 游戏状态机：原单文件版全局函数的一一对应移植。
 * 播放/预加载仍走两个真实 <audio> 元素（player + 隐藏 preloader 双缓冲），
 * 与原版一致；进度在同样的时机落盘（选歌/选错/配对/提示/切关/新开局/切后台/关页）。
 */
export function useGame() {
  const [game, setGame] = useState<GameData | null>(() => loadProgress());
  const [view, setView] = useState<View>("list");
  const [selectedQi, setSelectedQi] = useState(-1);
  const [activeQi, setActiveQi] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [status, setStatusState] = useState<Status>(DEFAULT_STATUS);
  const [linkQi, setLinkQi] = useState(-1);
  const [overlayOpen, setOverlayOpen] = useState(false);
  /** 正在播放 pop 动画的歌名格（300ms 后转 gone）。 */
  const [chipPops, setChipPops] = useState<ReadonlySet<number>>(new Set());
  const [btnAnims, setBtnAnims] = useState<ReadonlyMap<number, BtnAnim>>(new Map());
  /** 选错时的闪烁目标：{chip: 点错的歌名格, btn: 已选歌曲按钮, n: 触发计数}。 */
  const [flash, setFlash] = useState<{ chip: number; btn: number; n: number } | null>(null);

  const playerRef = useRef<HTMLAudioElement | null>(null);
  const preloaderRef = useRef<HTMLAudioElement | null>(null);
  const fillRefs = useRef(new Map<number, HTMLElement>());
  const gameRef = useRef(game);
  const selectedRef = useRef(selectedQi);
  const activeRef = useRef(activeQi);
  const viewRef = useRef(view);
  /* 状态镜像给定时器/音频回调读最新值用（事件与回调里也会同步更新） */
  useEffect(() => {
    gameRef.current = game;
    selectedRef.current = selectedQi;
    activeRef.current = activeQi;
    viewRef.current = view;
  }, [game, selectedQi, activeQi, view]);
  const preloadQiRef = useRef(-1);
  const timersRef = useRef<number[]>([]);

  const later = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  }, []);

  useEffect(() => {
    const timers = timersRef.current;
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, []);

  const setStatus = useCallback((text: string, kind: StatusKind) => {
    setStatusState({ text, kind });
  }, []);

  /* ---------- 预加载（双缓冲暖缓存，与原版一致：preloader 只 load、永不 play） ---------- */
  const preloadSong = useCallback((qi: number, g: GameData | null) => {
    const preloader = preloaderRef.current;
    if (!preloader || !g || qi < 0 || g.states[qi].matched) return;
    if (qi === activeRef.current) return;
    if (preloadQiRef.current === qi && preloader.src) return;
    preloadQiRef.current = qi;
    preloader.src = TRACKS[qi].preview;
    try {
      preloader.load();
    } catch {
      /* 忽略 */
    }
  }, []);

  const clearPreload = useCallback(() => {
    preloadQiRef.current = -1;
    const preloader = preloaderRef.current;
    if (!preloader) return;
    try {
      preloader.pause();
      preloader.removeAttribute("src");
      preloader.load();
    } catch {
      /* 忽略 */
    }
  }, []);

  const setFill = useCallback((qi: number, pct: string) => {
    const el = fillRefs.current.get(qi);
    if (el) el.style.width = pct;
  }, []);

  /* ---------- 关卡切换 ---------- */
  const switchLevel = useCallback(
    (li: number, base: GameData) => {
      playerRef.current?.pause();
      clearPreload();
      setActiveQi(-1);
      setSelectedQi(-1);
      setOverlayOpen(false);
      setChipPops(new Set());
      setBtnAnims(new Map());
      setFlash(null);
      const ng: GameData = { ...base, currentLevel: li };
      setGame(ng);
      gameRef.current = ng;
      saveProgress(ng);
      setStatus(DEFAULT_STATUS.text, "");
      setLinkQi(-1);
      /* 进关先把第一首未配对的歌暖进缓存，第一下点播也不用等网络 */
      preloadSong(firstUnmatchedOfLevel(ng.states, li), ng);
    },
    [clearPreload, preloadSong, setStatus],
  );

  const startGame = useCallback(
    (firstLevel: number) => {
      playerRef.current?.pause();
      clearPreload();
      setActiveQi(-1);
      setSelectedQi(-1);
      const fresh = createGameData();
      setView("game");
      /* 新开一局即覆盖旧存档（含「重新开始」清空进度） */
      switchLevel(firstLevel || 0, fresh);
    },
    [clearPreload, switchLevel],
  );

  const openLevel = useCallback(
    (li: number) => {
      const g = gameRef.current;
      if (!g) {
        startGame(li);
      } else {
        setView("game");
        switchLevel(li, g);
      }
    },
    [startGame, switchLevel],
  );

  const showList = useCallback(() => {
    playerRef.current?.pause();
    clearPreload();
    setActiveQi(-1);
    setSelectedQi(-1);
    setOverlayOpen(false);
    setView("list");
    window.scrollTo(0, 0);
  }, [clearPreload]);

  /* ---------- 播放与点选 ---------- */
  const revealInDock = useCallback((qi: number) => {
    const dock = document.getElementById("dock");
    const btn = document.getElementById("sbtn-" + qi);
    if (!dock || !btn) return;
    const dr = dock.getBoundingClientRect();
    const br = btn.getBoundingClientRect();
    if (br.left >= dr.left + 2 && br.right <= dr.right - 2) return;
    const target = dock.scrollLeft + (br.left - dr.left) - (dock.clientWidth - br.width) / 2;
    const smooth = !(
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
    try {
      dock.scrollTo({ left: target, behavior: smooth ? "smooth" : "auto" });
    } catch {
      dock.scrollLeft = target;
    }
  }, []);

  const selectSong = useCallback(
    (qi: number) => {
      const g = gameRef.current;
      const player = playerRef.current;
      if (!g || !player || g.states[qi].matched) return;
      const ng: GameData = {
        ...g,
        states: g.states.map((st, i) => (i === qi ? { ...st, heard: true } : st)),
      };
      setGame(ng);
      gameRef.current = ng;
      setSelectedQi(qi);
      saveProgress(ng);
      const startedNew = !(qi === activeRef.current && player.src);
      if (qi === activeRef.current && player.src) {
        if (player.paused) {
          const p = player.play();
          if (p && p.catch) p.catch(() => {});
        } else {
          player.pause();
        }
      } else {
        setActiveQi(qi);
        activeRef.current = qi;
        player.src = TRACKS[qi].preview;
        player.currentTime = 0;
        setFill(qi, "0%");
        const p2 = player.play();
        if (p2 && p2.catch) p2.catch(() => {});
      }
      /* 这首一开播就预加载它的下一首候选，配对成功自动切歌时直接出声 */
      preloadSong(nextUnmatchedAfter(ng.states, qi), ng);
      setStatus("第 " + ((qi % PER_LEVEL) + 1) + " 首在放，点它的歌名。", "");
      setLinkQi(qi);
      /* 只在切到一首新歌时才把碟面滚进视野；点同一首暂停/继续不滚 */
      if (startedNew) {
        requestAnimationFrame(() => revealInDock(qi));
      }
    },
    [preloadSong, revealInDock, setFill, setStatus],
  );

  /* ---------- 配对 ---------- */
  const matchSong = useCallback(
    (qi: number) => {
      const g = gameRef.current;
      if (!g) return;
      const track = TRACKS[qi];
      const li = levelOf(qi);
      const st = g.states[qi];
      const firstTry = st.wrongs === 0;
      const states = g.states.map((s, i) => (i === qi ? { ...s, matched: true, firstTry } : s));
      const lvBefore = g.levels[li];
      const lv = {
        ...lvBefore,
        matched: lvBefore.matched + 1,
        firstTry: lvBefore.firstTry + (firstTry ? 1 : 0),
      };
      const justPassed = lv.matched >= PER_LEVEL && !lv.done;
      if (justPassed) {
        lv.done = true;
        lv.passed = true;
      }
      const levels = g.levels.map((l, i) => (i === li ? lv : l));
      const ng: GameData = { ...g, states, levels };
      setGame(ng);
      gameRef.current = ng;
      saveProgress(ng);
      if (qi === activeRef.current) {
        playerRef.current?.pause();
        setActiveQi(-1);
        activeRef.current = -1;
      }
      setSelectedQi(-1);
      /* 配对成功：歌名格 pop 后消失，播放按钮先 reveal 再 pop 后消失（时序与原版一致） */
      setChipPops((prev) => new Set(prev).add(qi));
      later(() => {
        setChipPops((prev) => {
          const next = new Set(prev);
          next.delete(qi);
          return next;
        });
      }, 300);
      setBtnAnims((prev) => new Map(prev).set(qi, "reveal"));
      later(() => {
        setBtnAnims((prev) => new Map(prev).set(qi, "pop"));
      }, 380);
      later(() => {
        setBtnAnims((prev) => {
          const next = new Map(prev);
          next.delete(qi);
          return next;
        });
      }, 700);
      setStatus(
        "《" + track.title + "》— " + track.artist + "，还剩 " + (PER_LEVEL - lv.matched) + " 首",
        "good",
      );
      setLinkQi(qi);
      if (justPassed) {
        /* 过关状态已立刻落盘；浮层稍后出现（原版 650ms） */
        later(() => {
          const cur = gameRef.current;
          if (!cur || viewRef.current !== "game" || cur.currentLevel !== li) return;
          if (!cur.levels[li].done) return;
          setOverlayOpen(true);
        }, 650);
      } else {
        /* 自动切到本关下一首未配对的歌 */
        const nextQi = nextUnmatchedAfter(states, qi);
        if (nextQi >= 0) {
          preloadSong(nextQi, ng);
          const titleCopy = track.title;
          later(() => {
            const cur = gameRef.current;
            if (!cur || cur.currentLevel !== li || selectedRef.current >= 0) return;
            if (cur.states[nextQi].matched) return;
            selectSong(nextQi);
            setStatus(
              "《" +
                titleCopy +
                "》配对成功 · 接着第 " +
                ((nextQi % PER_LEVEL) + 1) +
                " 首，点它的歌名",
              "good",
            );
          }, 520);
        }
      }
    },
    [later, preloadSong, selectSong, setStatus],
  );

  const pickTitle = useCallback(
    (qi: number) => {
      const g = gameRef.current;
      if (!g) return;
      if (g.states[qi].matched) return;
      const sel = selectedRef.current;
      if (sel < 0 || g.states[sel].matched) {
        setStatus("先点下面一首歌。", "bad");
        return;
      }
      if (qi === sel) {
        matchSong(qi);
        return;
      }
      /* 选错：不锁题、不扣分，只给已选歌曲记一次错误，可以重新点其他歌名 */
      const ng: GameData = {
        ...g,
        states: g.states.map((s, i) => (i === sel ? { ...s, wrongs: s.wrongs + 1 } : s)),
      };
      setGame(ng);
      gameRef.current = ng;
      saveProgress(ng);
      setFlash((prev) => ({ chip: qi, btn: sel, n: (prev?.n ?? 0) + 1 }));
      later(() => setFlash(null), 360);
      setStatus("《" + TRACKS[qi].title + "》不对，再点一个。", "bad");
    },
    [later, matchSong, setStatus],
  );

  /* ---------- 歌手提示（对已点选的那首，每首限一次；不影响一次猜对判定） ---------- */
  const useHint = useCallback(() => {
    const g = gameRef.current;
    const sel = selectedRef.current;
    if (!g || sel < 0) return;
    const st = g.states[sel];
    if (st.matched || st.hintUsed) return;
    const ng: GameData = {
      ...g,
      states: g.states.map((s, i) => (i === sel ? { ...s, hintUsed: true } : s)),
    };
    setGame(ng);
    gameRef.current = ng;
    saveProgress(ng);
    setStatus("第 " + ((sel % PER_LEVEL) + 1) + " 首 · 歌手「" + TRACKS[sel].artist + "」", "hint");
  }, [setStatus]);

  /* ---------- 过关浮层 ---------- */
  const overlayNext = useCallback(() => {
    const g = gameRef.current;
    if (!g) return;
    setOverlayOpen(false);
    if (g.currentLevel < TOTAL_LEVELS - 1) switchLevel(g.currentLevel + 1, g);
    else showList();
  }, [showList, switchLevel]);

  const restart = useCallback(() => {
    startGame(0);
  }, [startGame]);

  /* ---------- 音频事件（等价于原版 syncDock 的播放态同步） ---------- */
  const onAudioPlay = useCallback(() => setIsPlaying(true), []);
  const onAudioPause = useCallback(() => setIsPlaying(false), []);
  const onAudioEnded = useCallback(() => {
    setIsPlaying(false);
    /* 播完立刻收回播放态：进度条归零、光环与均衡器熄灭 */
    if (activeRef.current >= 0) setFill(activeRef.current, "0%");
  }, [setFill]);
  const onAudioTimeUpdate = useCallback(() => {
    const player = playerRef.current;
    if (!player || activeRef.current < 0) return;
    const d = player.duration || 30;
    setFill(activeRef.current, (player.currentTime / d) * 100 + "%");
  }, [setFill]);

  /* 兜底：切后台/关页前再存一次，确保最后一次操作不丢 */
  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === "hidden" && gameRef.current) {
        saveProgress(gameRef.current);
      }
    };
    const onHide = () => {
      if (gameRef.current) saveProgress(gameRef.current);
    };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pagehide", onHide);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pagehide", onHide);
    };
  }, []);

  const totals = game
    ? computeTotals(game)
    : { matchedTotal: 0, firstTryTotal: 0, levelsPassed: 0 };

  return {
    game,
    totals,
    view,
    selectedQi,
    activeQi,
    isPlaying,
    status,
    linkQi,
    overlayOpen,
    chipPops,
    btnAnims,
    flash,
    playerRef,
    preloaderRef,
    fillRefs,
    openLevel,
    showList,
    selectSong,
    pickTitle,
    useHint,
    overlayNext,
    restart,
    onAudioPlay,
    onAudioPause,
    onAudioEnded,
    onAudioTimeUpdate,
  };
}

export type GameApi = ReturnType<typeof useGame>;
