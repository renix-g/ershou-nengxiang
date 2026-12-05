import { LEVEL_HUES, LEVELS } from "../data/levels";
import { PER_LEVEL, TOTAL_TRACKS } from "../game/logic";
import type { GameApi } from "../game/useGame";
import LevelOverlay from "./LevelOverlay";
import PlayDock from "./PlayDock";
import StatusBar from "./StatusBar";
import TitleGrid from "./TitleGrid";

interface Props {
  api: GameApi;
  active: boolean;
}

/** 关卡详情页：固定一屏，上面歌名、底部播放按钮。 */
export default function GameScreen({ api, active }: Props) {
  const { game, totals, selectedQi } = api;
  const li = game?.currentLevel ?? 0;
  const lv = game?.levels[li];
  const start = li * PER_LEVEL;

  return (
    <section
      className={"screen" + (active ? " active" : "")}
      id="screen-game"
      style={{ "--lv-hue": LEVEL_HUES[li] } as React.CSSProperties}
    >
      <div className="game-top">
        <button
          type="button"
          className="back-btn"
          id="btn-back"
          aria-label="返回关卡列表"
          onClick={api.showList}
        >
          ←
        </button>
        <span className="gt-title">
          <span className="gt-name" id="gt-name">
            {game ? LEVELS[li] : ""}
          </span>
        </span>
        <span className="pill num" id="hud-round">
          已配对 {lv ? lv.matched : 0} / {PER_LEVEL}
        </span>
        <span className="pill num hide-sm" id="hud-first">
          一次猜对 {lv ? lv.firstTry : 0}
        </span>
      </div>
      <div className="progress-track">
        <div
          className="progress-fill"
          id="progress-fill"
          style={{
            width: (game ? (totals.matchedTotal / TOTAL_TRACKS) * 100 : 0) + "%",
          }}
        ></div>
      </div>
      <div className="seg-track" id="seg-track" aria-hidden="true">
        {game &&
          Array.from({ length: PER_LEVEL }, (_, k) => {
            const qi = start + k;
            const st = game.states[qi];
            const cls =
              "seg" +
              (st.matched ? (st.firstTry ? " first" : " retry") : qi === selectedQi ? " now" : "");
            return <span className={cls} id={"seg-" + k} key={k}></span>;
          })}
      </div>

      <TitleGrid api={api} />
      <StatusBar api={api} />
      <PlayDock api={api} />
      <LevelOverlay api={api} />
    </section>
  );
}
