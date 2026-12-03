import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { Link } from "react-router-dom";
import type { Card } from "../lib/types";
import { tmdbSize, tmdbSrcSet } from "../lib/img";
import { IconPlay, IconStar } from "./SpIcons";

export default function MediaCard({ card, rank, showType, premium = true, tilt = false, hidePlay = false }: { card: Card; rank?: number; showType?: boolean; premium?: boolean; tilt?: boolean; hidePlay?: boolean }) {
  const [broken, setBroken] = useState(false);
  const cardRef = useRef<HTMLAnchorElement | null>(null);
  const kind = card.type === "tv" ? "Series" : "Movie";

  const resetTilt = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty("--sp-tilt-x", "0deg");
    el.style.setProperty("--sp-tilt-y", "0deg");
    el.style.setProperty("--sp-glare-x", "50%");
    el.style.setProperty("--sp-glare-y", "50%");
    el.style.setProperty("--sp-shadow-x", "0px");
    el.style.setProperty("--sp-shadow-y", "0px");
  };

  const handlePointerOut = (event: ReactPointerEvent<HTMLAnchorElement>) => {
    if (!tilt) return;
    const el = cardRef.current;
    if (!el) return;
    const next = event.relatedTarget as Node | null;
    if (next && el.contains(next)) return;
    resetTilt();
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLAnchorElement>) => {
    if (!tilt || event.pointerType !== "mouse") return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    const y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
    el.style.setProperty("--sp-tilt-x", `${((0.5 - y) * 5.2).toFixed(2)}deg`);
    el.style.setProperty("--sp-tilt-y", `${((x - 0.5) * 6.4).toFixed(2)}deg`);
    el.style.setProperty("--sp-glare-x", `${(x * 100).toFixed(1)}%`);
    el.style.setProperty("--sp-glare-y", `${(y * 100).toFixed(1)}%`);
    el.style.setProperty("--sp-shadow-x", `${((0.5 - x) * 22).toFixed(1)}px`);
    el.style.setProperty("--sp-shadow-y", `${(y * 8).toFixed(1)}px`);
  };

  return (
    <Link
      ref={cardRef}
      className={`sp-card${rank ? " sp-card-ranked" : ""}${premium ? " sp-card-premium" : ""}${tilt ? " sp-card-3d" : ""}`}
      to={`/title/${card.type}/${card.id}`}
      aria-label={`${rank ? `${rank}. ` : ""}${card.title}`}
      onPointerMove={tilt ? handlePointerMove : undefined}
      onPointerOut={tilt ? handlePointerOut : undefined}
      onPointerCancel={tilt ? resetTilt : undefined}
      onBlur={tilt ? resetTilt : undefined}
    >
      {rank ? <span className="sp-card-rank" aria-hidden="true">{rank}</span> : null}
      <div className="sp-card-art">
        {card.posterUrl && !broken ? (
          <img
            src={tmdbSize(card.posterUrl, 342)}
            srcSet={tmdbSrcSet(card.posterUrl, [185, 342, 500])}
            sizes="(max-width: 640px) 42vw, (max-width: 1179px) 28vw, 232px"
            width={342}
            height={513}
            alt="" loading="lazy" decoding="async" draggable={false}
            onError={() => setBroken(true)}
          />
        ) : (
          <span className="sp-card-ph">{card.title}</span>
        )}
        <div className="sp-card-shade" aria-hidden="true" />
        {tilt ? <span className="sp-card-glare" aria-hidden="true" /> : null}
        {card.voteAverage ? (
          <span className="sp-card-rating"><IconStar size={11} />{card.voteAverage.toFixed(1)}</span>
        ) : null}
        {premium ? <span className="sp-card-crown" aria-hidden="true">P</span> : null}
        {hidePlay ? null : <span className="sp-card-hover" aria-hidden="true"><span className="sp-card-play"><IconPlay size={16} /></span></span>}
        <span className="sp-card-quality" aria-hidden="true">4K</span>
      </div>
      <div className="sp-card-text">
        <strong>{card.title}</strong>
        <span className="sp-card-meta">
          {card.year || "—"}
          <i />
          {showType ? kind : kind === "Movie" ? "Film" : "Series"}
        </span>
      </div>
    </Link>
  );
}
