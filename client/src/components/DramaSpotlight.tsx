import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { drama, type DramaCard } from "../lib/drama";
import { IconChevronRight, IconPlay, IconSpark } from "./SpIcons";
import "../styles/shorts.css";

/**
 * Home · Drama spotlight.
 *
 * Two curated rails from the two healthy vertical mini-series platforms:
 * GoodShort (90-second chapters) and DramaBox (full binge). DesiSerials is
 * intentionally absent — it could not be trusted to play.
 */

function SpotCard({ card }: { card: DramaCard }) {
  const art = card.coverProxy || card.cover;
  return (
    <Link className="sd-spot-card" to={`/shorts/${card.provider}/${card.id}`}>
      <span className="sd-spot-art">
        {art ? <img src={art} alt="" loading="lazy" /> : null}
        <span className="sd-spot-shade" aria-hidden="true" />
        {card.episodes ? <span className="sd-spot-pill is-count">{card.episodes} ch</span> : null}
        <span className="sd-spot-play"><IconPlay size={14} /></span>
      </span>
      <span className="sd-spot-name">{card.title}</span>
      <span className="sd-spot-meta">
        {card.subtitle || card.tags?.slice(0, 2).join(" · ") || card.providerName}
      </span>
    </Link>
  );
}

function Rail({ title, items, pending }: {
  title: string; items: DramaCard[]; pending: boolean;
}) {
  if (!pending && !items.length) return null;
  return (
    <div className="sd-spot-rail">
      <div className="sd-spot-rail-head">
        <h3>{title}</h3>
        <span>{items.length ? `${items.length} titles` : ""}</span>
      </div>
      <div className="sd-spot-track is-portrait">
        {pending
          ? Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className="sp-skeleton sd-spot-skel" />
            ))
          : items.map((c) => <SpotCard key={`${c.provider}-${c.id}`} card={c} />)}
      </div>
    </div>
  );
}

export default function DramaSpotlight() {
  const good = useQuery({
    queryKey: ["drama", "spot", "goodshort"],
    queryFn: ({ signal }) => drama.feed("goodshort", signal),
    staleTime: 10 * 60_000,
    retry: 1,
  });
  const box = useQuery({
    queryKey: ["drama", "spot", "dramabox"],
    queryFn: ({ signal }) => drama.feed("dramabox", signal),
    staleTime: 10 * 60_000,
    retry: 1,
  });

  const goodItems = (good.data?.items ?? []).slice(0, 16);
  const boxItems = (box.data?.items ?? []).slice(0, 16);
  const nothing = !good.isPending && !box.isPending && !goodItems.length && !boxItems.length;
  if (nothing) return null;

  return (
    <section className="sd-spot" aria-labelledby="sd-spot-title">
      <header className="sd-spot-head">
        <div>
          <p className="sp-eyebrow"><IconSpark size={14} /> StreamPlay Drama</p>
          <h2 id="sd-spot-title">Short chapters. Big emotions.</h2>
          <p className="sd-spot-lede">
            Ninety-second stories built for a commute, a coffee break or a 2am binge.
            No sign-in, no coins — press play and the next chapter follows.
          </p>
        </div>
        <Link to="/shorts" className="sd-spot-all">All drama <IconChevronRight size={15} /></Link>
      </header>

      <Rail
        title="GoodShort · 90-second chapters"
        items={goodItems}
        pending={good.isPending}
      />
      <Rail
        title="DramaBox · One more chapter"
        items={boxItems}
        pending={box.isPending}
      />
    </section>
  );
}
