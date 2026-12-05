import { LEVELS } from "../data/levels";
import { TOTAL_LEVELS } from "../game/logic";
import type { GameApi } from "../game/useGame";

interface Props {
  api: GameApi;
}

/** 过关结算浮层：本关 30 首全部配对后出现。 */
export default function LevelOverlay({ api }: Props) {
  const { game, overlayOpen } = api;
  if (!game) return null;
  const li = game.currentLevel;
  const lv = game.levels[li];
  if (!overlayOpen || !lv.done) return <div className="overlay" id="level-overlay"></div>;
  const isLast = li >= TOTAL_LEVELS - 1;
  return (
    <div className="overlay show" id="level-overlay">
      <div className="overlay-card">
        <span className="ov-badge num pass" id="lo-badge">
          过关
        </span>
        <h3 className="ov-title" id="lo-title">
          第 {li + 1} 关 · {LEVELS[li]} 完成
        </h3>
        <p className="ov-text" id="lo-text">
          {isLast
            ? "30 首全部配对，全部关卡通关！"
            : "30 首全部配对。回列表可以任选一关继续，也可以直接进下一关。"}
        </p>
        <div className="ov-actions">
          <button type="button" className="ov-primary" id="btn-lo-next" onClick={api.overlayNext}>
            {isLast ? "回关卡列表" : "下一关 · 第 " + (li + 2) + " 关 →"}
          </button>
          <button type="button" className="ov-ghost" id="btn-lo-list" onClick={api.showList}>
            回关卡列表
          </button>
        </div>
      </div>
    </div>
  );
}
