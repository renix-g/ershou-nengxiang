import { useEffect } from "react";
import GameScreen from "./components/GameScreen";
import StartScreen from "./components/StartScreen";
import { LEVEL_HUES } from "./data/levels";
import { firstUnpassed } from "./game/logic";
import { useGame } from "./game/useGame";

export default function App() {
  const api = useGame();
  const { game, view, playerRef, preloaderRef } = api;
  const { onAudioPlay, onAudioPause, onAudioEnded, onAudioTimeUpdate } = api;

  /* 列表页背景光晕跟随当前关主题色（原版 refreshStart 设置 --current-hue） */
  useEffect(() => {
    if (view !== "list") return;
    const cur = game ? firstUnpassed(game.levels) : 0;
    document.documentElement.style.setProperty("--current-hue", String(LEVEL_HUES[cur]));
  }, [view, game]);

  return (
    <>
      <main className="wrap">
        <StartScreen api={api} active={view === "list"} />
        <GameScreen api={api} active={view === "game"} />
      </main>
      <audio
        id="player"
        preload="auto"
        ref={playerRef}
        onPlay={onAudioPlay}
        onPause={onAudioPause}
        onEnded={onAudioEnded}
        onTimeUpdate={onAudioTimeUpdate}
      ></audio>
      <audio
        id="preloader"
        preload="auto"
        muted
        aria-hidden="true"
        style={{ display: "none" }}
        ref={preloaderRef}
      ></audio>
    </>
  );
}
