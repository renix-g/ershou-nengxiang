import { useEffect, useRef } from "react";
import { TRACKS } from "../data/tracks";
import { PER_LEVEL } from "../game/logic";
import type { GameApi } from "../game/useGame";

interface Props {
  api: GameApi;
}

function PlayIcon({ playing }: { playing: boolean }) {
  return (
    <svg className="icon-play" viewBox="0 0 24 24" style={{ display: playing ? "none" : "block" }}>
      <path d="M8 5.5v13l11-6.5z" />
    </svg>
  );
}
function PauseIcon({ playing }: { playing: boolean }) {
  return (
    <svg className="icon-pause" viewBox="0 0 24 24" style={{ display: playing ? "block" : "none" }}>
      <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
    </svg>
  );
}

/** 底部：播放按钮横排，左右滑动；带位置指示 thumb（算法与原版 updateDockThumb 一致）。 */
export default function PlayDock({ api }: Props) {
  const { game, selectedQi, activeQi, isPlaying, btnAnims, flash, fillRefs } = api;
  const dockRef = useRef<HTMLDivElement | null>(null);
  const thumbRef = useRef<HTMLDivElement | null>(null);
  const li = game?.currentLevel ?? 0;

  const updateThumb = () => {
    const dock = dockRef.current;
    const thumb = thumbRef.current;
    if (!dock || !thumb) return;
    const w =
      dock.scrollWidth > 0 ? Math.max(12, (dock.clientWidth / dock.scrollWidth) * 100) : 100;
    thumb.style.width = w + "%";
    const max = dock.scrollWidth - dock.clientWidth;
    const p = max > 0 ? dock.scrollLeft / max : 0;
    thumb.style.left = p * (100 - w) + "%";
  };

  useEffect(() => {
    if (dockRef.current) dockRef.current.scrollLeft = 0;
    updateThumb();
    window.addEventListener("resize", updateThumb);
    return () => window.removeEventListener("resize", updateThumb);
  }, [li]);

  if (!game) {
    return (
      <div className="dock">
        <div className="dock-scroll" id="dock" aria-label="本关播放按钮"></div>
        <div className="dock-track" aria-hidden="true">
          <div className="dock-thumb" id="dock-thumb"></div>
        </div>
      </div>
    );
  }

  const start = li * PER_LEVEL;
  return (
    <div className="dock">
      <div
        className="dock-scroll"
        id="dock"
        aria-label="本关播放按钮"
        ref={dockRef}
        onScroll={updateThumb}
      >
        {Array.from({ length: PER_LEVEL }, (_, k) => {
          const qi = start + k;
          const st = game.states[qi];
          const anim = btnAnims.get(qi);
          const playing = qi === activeQi && isPlaying;
          let cls = "song-btn";
          if (st.matched && !anim) cls += " gone";
          if (anim === "reveal") cls += " reveal";
          if (anim === "pop") cls += " pop";
          if (qi === selectedQi) cls += " selected";
          if (playing) cls += " playing";
          if (st.heard && !st.matched) cls += " heard";
          if (flash && flash.btn === qi) cls += " bad-flash";
          const art = TRACKS[qi].art || "";
          return (
            <button
              type="button"
              className={cls}
              id={"sbtn-" + qi}
              key={qi + "-" + (flash && flash.btn === qi ? flash.n : 0)}
              aria-label={"播放本关第 " + (k + 1) + " 首"}
              onClick={() => api.selectSong(qi)}
            >
              <span className="disc">
                <span
                  className="disc-cover"
                  style={art ? { backgroundImage: "url(" + art + ")" } : undefined}
                ></span>
                <PlayIcon playing={playing} />
                <PauseIcon playing={playing} />
                <span className="dot"></span>
              </span>
              <span className="sb-num num">第 {k + 1} 首</span>
              <span className="sb-prog">
                <span
                  className="sb-fill"
                  ref={(el) => {
                    if (el) fillRefs.current.set(qi, el);
                    else fillRefs.current.delete(qi);
                  }}
                  style={{ width: st.matched ? "100%" : "0%" }}
                ></span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="dock-track" aria-hidden="true">
        <div className="dock-thumb" id="dock-thumb" ref={thumbRef}></div>
      </div>
    </div>
  );
}
