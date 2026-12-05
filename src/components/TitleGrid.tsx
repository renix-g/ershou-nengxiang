import { TRACKS } from "../data/tracks";
import type { GameApi } from "../game/useGame";

interface Props {
  api: GameApi;
}

/** 上半区：本关 30 个歌名（按存档/新局的打乱顺序）。 */
export default function TitleGrid({ api }: Props) {
  const { game, selectedQi, chipPops, flash } = api;
  if (!game)
    return <div className="title-grid" id="title-grid" aria-label="本关歌名（打乱顺序）"></div>;
  const li = game.currentLevel;
  return (
    <div
      className={"title-grid" + (selectedQi >= 0 ? " armed" : "")}
      id="title-grid"
      aria-label="本关歌名（打乱顺序）"
    >
      {game.titleOrder[li].map((qi) => {
        const st = game.states[qi];
        let cls = "title-chip";
        if (st.matched) cls += chipPops.has(qi) ? " pop" : " gone";
        if (flash && flash.chip === qi) cls += " wrong-flash";
        return (
          <button
            type="button"
            className={cls}
            id={"chip-t-" + qi}
            key={qi + "-" + (flash && flash.chip === qi ? flash.n : 0)}
            aria-label={"歌名：" + TRACKS[qi].title}
            onClick={() => api.pickTitle(qi)}
          >
            <span className="t-name">{TRACKS[qi].title}</span>
          </button>
        );
      })}
    </div>
  );
}
