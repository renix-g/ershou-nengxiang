import { LEVEL_HUES, LEVELS } from "../data/levels";
import { firstUnpassed } from "../game/logic";
import type { GameApi } from "../game/useGame";

interface Props {
  api: GameApi;
  active: boolean;
}

/** 关卡列表页：深色唱片店。全部关卡开放，不做顺序限制。 */
export default function StartScreen({ api, active }: Props) {
  const { game, totals } = api;
  const passed = totals.levelsPassed;
  const cur = game ? firstUnpassed(game.levels) : 0;

  return (
    <section className={"screen" + (active ? " active" : "")} id="screen-start">
      <div className="hero">
        <div className="hero-main">
          <h1>
            耳熟，<span className="thin">能详</span>
            <span className="qmark">？</span>
          </h1>
          <div className="hero-sub">
            <span className="hs-progress num" id="hero-progress">
              <b>{passed}</b>/20 <small>已过关</small>
            </span>
          </div>
        </div>
        <div className="hero-vinyl" aria-hidden="true"></div>
      </div>
      <div className="shelf-line" aria-hidden="true"></div>

      <div className="level-grid" id="level-grid">
        {LEVELS.map((name, li) => {
          const lv = game?.levels[li];
          const isCurrent = (!game && li === 0) || (!!lv && li === cur && !lv.done);
          const cls =
            "level-tile" +
            (lv && lv.done && lv.passed ? " passed" : "") +
            (isCurrent ? " current" : "");
          const stateText = lv
            ? lv.done
              ? "已过关"
              : lv.matched > 0
                ? lv.matched + "/30"
                : isCurrent
                  ? "当前关卡"
                  : ""
            : li === 0
              ? "当前关卡"
              : "";
          return (
            <button
              type="button"
              className={cls}
              id={"chip-" + li}
              key={li}
              style={
                {
                  "--lv-hue": LEVEL_HUES[li],
                  "--d": li * 30 + "ms",
                } as React.CSSProperties
              }
              aria-label={"第 " + (li + 1) + " 关：" + name + "，30 首歌"}
              onClick={() => api.openLevel(li)}
            >
              <span className="lc-badge check" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d="M4.5 12.5l5 5L19.5 7" />
                </svg>
              </span>
              <span className="lc-big num">{(li + 1 < 10 ? "0" : "") + (li + 1)}</span>
              <span className="lc-text">
                <span className="lc-name">{name}</span>
                <span className="lc-state num">{stateText}</span>
              </span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        className={"restart-btn" + (game ? " show" : "")}
        id="btn-restart"
        onClick={api.restart}
      >
        重新开始（清空本局进度）
      </button>

      <p className="attribution">
        试听与专辑封面由 iTunes 提供
        <br />
        Previews and artwork provided courtesy of iTunes
      </p>
    </section>
  );
}
