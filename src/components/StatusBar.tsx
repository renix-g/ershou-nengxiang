import { TRACKS } from "../data/tracks";
import type { GameApi } from "../game/useGame";

interface Props {
  api: GameApi;
}

/** 状态行：均衡器动画 + 状态文案 + 本曲 Apple Music 链接 + 歌手提示按钮。 */
export default function StatusBar({ api }: Props) {
  const { game, status, linkQi, selectedQi, isPlaying } = api;
  const link = linkQi >= 0 && game ? TRACKS[linkQi].link : "";
  const selState = game && selectedQi >= 0 ? game.states[selectedQi] : undefined;
  const hintDisabled = !game || selectedQi < 0 || !selState || selState.matched;
  const hintUsed = !!selState && selState.hintUsed;

  return (
    <div className="status-bar">
      <span className={"eq" + (isPlaying ? " on" : "")} id="eq" aria-hidden="true">
        <i></i>
        <i></i>
        <i></i>
        <i></i>
      </span>
      <p className={"status-text" + (status.kind ? " " + status.kind : "")} id="status-text">
        {status.text}
      </p>
      {link ? (
        <a className="track-link" id="track-link" href={link} target="_blank" rel="noopener">
          在 Apple Music 打开 ↗
        </a>
      ) : (
        <a className="track-link" id="track-link" hidden>
          在 Apple Music 打开 ↗
        </a>
      )}
      <button
        type="button"
        className="tool-btn"
        id="btn-hint"
        disabled={hintDisabled || hintUsed}
        onClick={api.useHint}
      >
        {hintUsed ? "提示已用" : "歌手提示"}
      </button>
    </div>
  );
}
