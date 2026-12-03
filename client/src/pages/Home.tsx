import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import { useHome } from "../lib/queries";
import { continueWatching, useStore, watchHref, type HistoryEntry } from "../lib/store";
import Shelf from "../components/Shelf";
import DramaSpotlight from "../components/DramaSpotlight";
import MediaCard from "../components/MediaCard";
import {
  IconChevronRight, IconCrown, IconDiamond, IconInfo, IconPlay, IconSpark, IconStar,
} from "../components/SpIcons";
import type { Card } from "../lib/types";

const mins = (s: number) => `${Math.max(1, Math.round(s / 60))}m`;

const CATEGORIES = [
  { label: "Movies", to: "/movies" },
  { label: "Series", to: "/series" },
  { label: "Anime", to: "/anime" },
  { label: "Action", to: "/movies?genre=action" },
  { label: "Drama", to: "/shorts" },
  { label: "Thriller", to: "/movies?genre=thriller" },
  { label: "Romance", to: "/movies?genre=romance" },
  { label: "More", to: "/search" },
] as const;

type CatName = (typeof CATEGORIES)[number]["label"];

function CatGlyph({ name, size = 46 }: { name: CatName; size?: number }) {
  const p = { width: size, height: size, viewBox: "0 0 48 48", "aria-hidden": true as const };
  switch (name) {
    case "Movies":
      return (
        <svg {...p}>
          <path d="M9 7h31l-2.5 10H6.5L9 7Z" fill="url(#ng-gold)" />
          <path d="M12 9.5h5l-1.2 6h-5l1.2-6Zm11 0h5l-1.2 6h-5l1.2-6Z" fill="#2a1b07" opacity=".62" />
          <rect x="6" y="19" width="36" height="23" rx="4" fill="url(#ng-gold)" />
          <path d="M20 25.5 31 30.5l-11 5.5v-10.5Z" fill="#241706" />
          <path d="M8.5 20.5h31" stroke="#fff6d0" strokeOpacity=".35" strokeWidth="1.2" />
        </svg>
      );
    case "Series":
      return (
        <svg {...p}>
          <rect x="5" y="11" width="38" height="26" rx="4" fill="url(#ng-gold)" />
          <rect x="9" y="15" width="30" height="17" rx="2" fill="#1c1205" />
          <path d="M21 18.5 28.5 23 21 27.5v-9Z" fill="url(#ng-gold)" />
          <path d="m17 38-3 6M31 38l3 6" stroke="url(#ng-gold)" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M7 12.5h34" stroke="#fff6d0" strokeOpacity=".35" strokeWidth="1.2" />
        </svg>
      );
    case "Anime":
      return (
        <svg {...p}>
          <path d="M23 4c2 13 6 17 19 19-13 2-17 6-19 19-2-13-6-17-19-19 13-2 17-6 19-19Z" fill="url(#ng-gold)" />
          <path d="M38 5c.7 3.5 1.8 4.6 5.3 5.3-3.5.7-4.6 1.8-5.3 5.3-.7-3.5-1.8-4.6-5.3-5.3 3.5-.7 4.6-1.8 5.3-5.3Z" fill="url(#ng-gold)" />
          <path d="M22 9c-1 6-3 8-8.5 9" stroke="#fff4c6" strokeOpacity=".45" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case "Action":
      return (
        <svg {...p}>
          <path d="M28 3 9 27h11l-4 18 21-27H26l2-15Z" fill="url(#ng-gold)" />
          <path d="M26 8 15 22h7l-2 9" stroke="#fff4c6" strokeOpacity=".36" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case "Drama":
      return (
        <svg {...p}>
          <path d="M5 17c4-2 9-2 13 0v12c0 5-4 9-9 11-3-2-4-5-4-9V19c0-1 0-2 0-2Z" fill="#b9842b" opacity=".5" />
          <path d="M18 9c6-2 14-2 20 0 1 0 2 1 2 3v14c0 8-6 13-12 16-1 .5-2 .5-3 0-6-3-12-8-12-16V12c0-2 1-3 2-3Z" fill="url(#ng-gold)" />
          <path d="M21 22c.8-1.5 2.8-1.5 3.6 0M31 22c.8-1.5 2.8-1.5 3.6 0M23 30c2.5 3 6.5 3 9 0" stroke="#241706" strokeWidth="2.3" strokeLinecap="round" fill="none" />
          <path d="M20 12c5-1 10-1 15 0" stroke="#fff4c6" strokeOpacity=".35" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case "Thriller":
      return (
        <svg {...p}>
          <circle cx="24" cy="24" r="14" stroke="url(#ng-gold)" strokeWidth="3.4" fill="none" />
          <circle cx="24" cy="24" r="7" stroke="url(#ng-gold)" strokeWidth="2" fill="none" />
          <path d="M24 3v9M24 36v9M3 24h9M36 24h9" stroke="url(#ng-gold)" strokeWidth="3.4" strokeLinecap="round" />
          <circle cx="24" cy="24" r="2.6" fill="url(#ng-gold)" />
        </svg>
      );
    case "Romance":
      return (
        <svg {...p}>
          <path d="M24 42S6 31 6 18.5C6 11.8 11 7.5 16.5 7.5c3.5 0 6 2 7.5 4.2 1.5-2.2 4-4.2 7.5-4.2C37 7.5 42 11.8 42 18.5 42 31 24 42 24 42Z" fill="url(#ng-gold)" />
          <path d="M14 13c-3.2 0-5.5 2.1-5.5 5.4" stroke="#fff4c6" strokeOpacity=".44" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg {...p}>
          <path d="M24 4 41 17 24 44 7 17 24 4Z" fill="url(#ng-gold)" />
          <path d="M7 17h34M24 4l-8 13 8 27 8-27-8-13" stroke="#5b3a09" strokeOpacity=".55" strokeWidth="1.4" fill="none" />
          <path d="M24 4 17 14h14L24 4Z" fill="#fff1bb" opacity=".35" />
        </svg>
      );
  }
}

function GoldDefs() {
  return (
    <svg className="ng-gold-defs" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="ng-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff9df" />
          <stop offset=".3" stopColor="#f8dc94" />
          <stop offset=".62" stopColor="#e2b34e" />
          <stop offset="1" stopColor="#9c671b" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function ContinueCard({ entry }: { entry: HistoryEntry }) {
  const pct = entry.duration > 0 ? Math.min(100, Math.max(3, (entry.position / entry.duration) * 100)) : 5;
  const art = entry.backdropUrl || entry.posterUrl;
  return (
    <Link to={watchHref(entry)} className="ng-continue">
      <div className="ng-continue-art">
        {art ? <img src={art} alt="" loading="lazy" /> : <span className="sp-card-ph">{entry.title}</span>}
        <span className="ng-continue-play"><IconPlay size={18} /></span>
        <span className="ng-continue-progress"><i style={{ width: `${pct}%` }} /></span>
      </div>
      <div className="ng-continue-copy">
        <strong>{entry.title}</strong>
        <span>
          {entry.season != null ? `S${entry.season} · E${entry.episode ?? 1}` : "Film"}
          {entry.duration > 0 ? ` · ${mins(entry.duration - entry.position)} left` : ""}
        </span>
      </div>
    </Link>
  );
}

function Hero({ items, trending }: { items: Card[]; trending: Card[] }) {
  const [i, setI] = useState(0);

  useEffect(() => {
    if (items.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setI((v) => (v + 1) % items.length), 9000);
    return () => window.clearInterval(t);
  }, [items.length]);

  useEffect(() => { if (i >= items.length) setI(0); }, [items.length, i]);

  const card = items[Math.min(i, items.length - 1)];
  if (!card) return null;

  const match = Math.round((card.voteAverage ?? 0) * 10);
  const isTv = card.type === "tv";
  const mini = trending
    .filter((c) => c.id !== card.id && c.posterUrl && c.title.trim().length > 2 && /[a-z]/i.test(c.title))
    .slice(0, 3);
  const lead = trending.find(
    (c) => c.posterUrl && c.id !== card.id && c.title.trim().length > 3 && /[a-z]/i.test(c.title) && (c.voteAverage ?? 0) >= 6,
  ) ?? trending.find((c) => c.posterUrl && c.id !== card.id);

  return (
    <section className="ng-hero" aria-label="Featured title">
      <div className="ng-hero-frame">
        <div className="ng-hero-media" aria-hidden="true">
          {items.map((c, n) => (
            <div key={`${c.type}-${c.id}`} className={`ng-hero-layer${n === i ? " is-active" : ""}`}>
              {c.backdropUrl ? <img className="ng-hero-bd" src={c.backdropUrl} alt="" fetchPriority={n === 0 ? "high" : "low"} /> : null}
              {c.posterUrl ? <img className="ng-hero-pt" src={c.posterUrl} alt="" loading={n === 0 ? "eager" : "lazy"} /> : null}
            </div>
          ))}
          <div className="ng-hero-shade" />
        </div>

        <div className="ng-hero-copy" key={`${card.type}-${card.id}`}>
          <span className="ng-hero-pill"><IconCrown size={12} /> Featured tonight</span>
          <h1>{card.title}</h1>
          <div className="ng-hero-meta">
            {match > 0 ? <span className="ng-match">{match}% match</span> : null}
            {card.voteAverage ? <span><IconStar size={11} /> {card.voteAverage.toFixed(1)}</span> : null}
            {card.year ? <span>{card.year}</span> : null}
            <span>4K</span>
            <span>{isTv ? "Series" : "Film"}</span>
          </div>
          {card.overview ? <p className="ng-hero-overview">{card.overview}</p> : null}
          <div className="ng-hero-actions">
            <Link className="ng-btn ng-btn-gold" to={isTv ? `/watch/tv/${card.id}/1/1` : `/watch/movie/${card.id}`}>
              <IconPlay size={16} /> Watch Now
            </Link>
            <Link className="ng-btn ng-btn-ghost" to={`/title/${card.type}/${card.id}`}>
              <IconInfo size={16} /> More Info
            </Link>
          </div>
          <div className="ng-hero-dots" role="tablist" aria-label="Featured titles">
            {items.map((c, n) => (
              <button
                key={`${c.type}-${c.id}`}
                className={n === i ? "is-active" : ""}
                onClick={() => setI(n)}
                aria-label={c.title}
                aria-selected={n === i}
                role="tab"
              />
            ))}
          </div>
        </div>

        {lead ? (
          <aside className="ng-trending" aria-label="Trending now">
            <span className="ng-trending-label"><IconSpark size={12} /> Trending now</span>
            <div className="ng-trending-thumbs">
              {mini.map((c) => (
                <Link key={`${c.type}-${c.id}`} to={`/title/${c.type}/${c.id}`} aria-label={c.title}>
                  <img src={c.posterUrl!} alt="" loading="lazy" />
                </Link>
              ))}
            </div>
            <Link className="ng-trending-title" to={`/title/${lead.type}/${lead.id}`}>
              <strong>{lead.title}</strong>
              {lead.voteAverage ? <span><IconStar size={10} /> {lead.voteAverage.toFixed(1)}</span> : null}
            </Link>
          </aside>
        ) : null}
      </div>
    </section>
  );
}

const VOYAGE = [
  { id: "golden", eyebrow: "01 · SOFT FOCUS", title: "Golden hour", note: "Slow cinema · 28 picks", icon: "Anime" },
  { id: "midnight", eyebrow: "02 · LIGHTS LOW", title: "After midnight", note: "Dark thrillers · 42 picks", icon: "Thriller" },
  { id: "weekend", eyebrow: "03 · FEEL-GOOD", title: "Weekend lift", note: "Kindred favourites · 56 picks", icon: "Romance" },
] as const;

function Voyage() {
  const [active, setActive] = useState(0);
  return (
    <section className="ng-voyage" aria-labelledby="signature-streams">
      <div className="ng-voyage-head">
        <div>
          <p className="sp-eyebrow">Shelf 02 · Signature streams</p>
          <h2 id="signature-streams">Your evening, <em>precisely cut.</em></h2>
        </div>
        <button
          type="button"
          className="ng-voyage-shuffle"
          onClick={() => setActive((v) => (v + 1) % VOYAGE.length)}
        >
          <IconSpark size={13} /> New path
        </button>
      </div>
      <div className="ng-voyage-grid">
        {VOYAGE.map((path, i) => (
          <button
            key={path.id}
            type="button"
            className={`ng-voyage-card${i === active ? " is-current" : ""}`}
            aria-pressed={i === active}
            onClick={() => setActive(i)}
          >
            <span className="ng-voyage-art"><CatGlyph name={path.icon} size={33} /></span>
            <span className="ng-voyage-copy">
              <small>{path.eyebrow}</small>
              <strong>{path.title}</strong>
              <span>{path.note}</span>
            </span>
          </button>
        ))}
      </div>
      <div className="ng-voyage-meter">
        <b>Curated to flow</b><i /><span>One beautiful story after another</span>
      </div>
    </section>
  );
}

const MOODS = [
  { name: "Wonder", color: "#ebc269", icon: "Anime", angle: 0 },
  { name: "Edge", color: "#e6a451", icon: "Thriller", angle: 90 },
  { name: "Feel", color: "#e8b86a", icon: "Romance", angle: 180 },
  { name: "Escape", color: "#dec078", icon: "Action", angle: 270 },
] as const;

function MoodLab() {
  const [active, setActive] = useState(0);
  const mood = MOODS[active];
  return (
    <section
      className="ng-mood"
      aria-labelledby="mood-dial"
      style={{ "--dial-glow": mood.color } as CSSProperties}
    >
      <div className="ng-mood-layout">
        <div className="ng-mood-copy">
          <p className="sp-eyebrow">StreamPlay mood dial</p>
          <h2 id="mood-dial">Tune the night to <em>your frequency.</em></h2>
          <p>Choose a feeling and let the collection shift around it. One quiet choice, a completely different world.</p>
          <div className="ng-mood-readout">
            <i>✦</i>
            <span aria-live="polite"><b>{mood.name}</b> mode is illuminated</span>
          </div>
        </div>
        <div className="ng-mood-stage">
          <div className="ng-dial" style={{ transform: `rotate(${mood.angle * 0.08}deg)` }}>
            <div className="ng-dial-orbit" style={{ transform: `rotate(${-mood.angle}deg)` }}>
              {MOODS.map((m, i) => (
                <button
                  key={m.name}
                  type="button"
                  className={`ng-mood-node${i === active ? " is-active" : ""}`}
                  aria-label={`Select ${m.name}`}
                  aria-pressed={i === active}
                  onClick={() => setActive(i)}
                >
                  <CatGlyph name={m.icon} size={23} />
                </button>
              ))}
            </div>
            <div className="ng-dial-core">
              <CatGlyph name={mood.icon} size={31} />
              <strong>{mood.name}</strong>
              <small>Selected</small>
            </div>
          </div>
          <span className="ng-mood-hint">Tap a feeling</span>
          <div className="ng-mood-dots">
            {MOODS.map((m, i) => <i key={m.name} className={i === active ? "is-active" : ""} />)}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const { data: rows, isPending, isError, refetch } = useHome();
  const [activeCat, setActiveCat] = useState<string>("Movies");
  useStore();
  const cont = continueWatching().slice(0, 8);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.home = "true";
    return () => { delete root.dataset.home; };
  }, []);

  const anime = useQuery({
    queryKey: ["home-anime"],
    queryFn: ({ signal }) => api.browse("anime", { cat: "popular", page: 1 }, signal),
    staleTime: 15 * 60_000,
    retry: 1,
  });

  const list = useMemo(() => (rows ?? []).filter((r) => r.items.length), [rows]);
  const trending = useMemo(
    () => list.find((r) => r.key === "trending")?.items ?? list[0]?.items ?? [],
    [list],
  );
  const heroItems = useMemo(() => {
    const withArt = trending.filter((c) => c.backdropUrl);
    const films = withArt.filter((c) => c.type === "movie");
    const pool = films.length >= 3 ? films : withArt;
    return [...pool].sort((a, b) => (b.voteAverage ?? 0) - (a.voteAverage ?? 0)).slice(0, 5);
  }, [trending]);

  if (isPending) {
    return (
      <div className="sp-home-loading" aria-busy="true">
        <div className="sp-skeleton sp-hero-skeleton" />
        <div className="sp-rail-skeleton">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="sp-skeleton sp-poster-skeleton" />)}
        </div>
        <div className="sp-rail-skeleton">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="sp-skeleton sp-poster-skeleton" />)}
        </div>
      </div>
    );
  }

  if (isError || !list.length) {
    return (
      <div className="sp-empty sp-empty-page">
        <p className="sp-eyebrow">Connection</p>
        <h1>We lost the signal.</h1>
        <p>The catalogue couldn’t load right now. Check your connection and try again.</p>
        <button className="sp-btn sp-btn-solid" onClick={() => refetch()}>Try again</button>
      </div>
    );
  }

  const showcase = trending.filter((c) => c.title.trim().length > 2 && /[a-z]/i.test(c.title));
  const top10 = (showcase.length >= 8 ? showcase : trending).slice(0, 10);

  return (
    <div className="sp-home ng-home">
      <GoldDefs />

      <Hero items={heroItems.length ? heroItems : trending.slice(0, 1)} trending={trending} />

      <section className="ng-categories" aria-labelledby="premium-categories">
        <header className="ng-section-head">
          <div className="ng-head-title">
            <span className="ng-coin ng-coin-lg"><IconCrown size={24} /></span>
            <div>
              <h2 id="premium-categories">Premium <em>Categories</em></h2>
              <p>Explore our premium content</p>
            </div>
          </div>
          <Link to="/search" className="ng-view">View All <IconChevronRight size={14} /></Link>
        </header>

        <div className="ng-cat-cloud">
          {CATEGORIES.map(({ label, to }) => (
            <Link
              key={label}
              to={to}
              className={`ng-cat-pill${activeCat === label ? " is-active" : ""}`}
              aria-current={activeCat === label ? "page" : undefined}
              onClick={() => setActiveCat(label)}
              onPointerMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                e.currentTarget.style.setProperty("--x", `${((e.clientX - r.left) / r.width) * 100}%`);
                e.currentTarget.style.setProperty("--y", `${((e.clientY - r.top) / r.height) * 100}%`);
              }}
            >
              <span className="ng-cat-pill-icon"><CatGlyph name={label} size={20} /></span>
              <span>{label}</span>
            </Link>
          ))}
        </div>
        <div className="ng-cat-status" aria-live="polite">
          <i />
          <span><b>{activeCat}</b> collection is ready to explore</span>
        </div>
      </section>

      {cont.length > 0 && (
        <section className="ng-continue-section" aria-labelledby="continue-watching">
          <header className="ng-section-head">
            <div className="ng-head-title">
              <span className="ng-coin"><IconPlay size={16} /></span>
              <div>
                <h2 id="continue-watching">Continue <em>Watching</em></h2>
                <p>Pick up exactly where you left off</p>
              </div>
            </div>
            <Link to="/library?tab=continue" className="ng-view">View all <IconChevronRight size={14} /></Link>
          </header>
          <div className="ng-continue-track">
            {cont.map((e) => <ContinueCard key={e.key} entry={e} />)}
          </div>
        </section>
      )}

      <Voyage />

      <MoodLab />

      <div className="ng-shelf-wrap">
        <Shelf title="Top 10 this week" eyebrow="Most watched this week" seeAll="/movies?cat=trending">
          {top10.map((c, n) => <MediaCard key={`${c.type}-${c.id}`} card={c} rank={n + 1} />)}
        </Shelf>
      </div>

      <div className="ng-shelf-wrap">
        <DramaSpotlight />
      </div>

      {list.filter((r) => r.key !== "trending").map((row) => (
        <div className="ng-shelf-wrap" key={row.key}>
          <Shelf
            title={row.name}
            eyebrow={row.type === "tv" ? "Series spotlight" : "Movie spotlight"}
            seeAll={row.type === "tv" ? "/series" : "/movies"}
          >
            {row.items.map((c) => <MediaCard key={`${c.type}-${c.id}`} card={c} />)}
          </Shelf>
        </div>
      ))}

      {anime.data?.items?.length ? (
        <div className="ng-shelf-wrap">
          <Shelf title="Top anime" eyebrow="Sub &amp; dub ready" seeAll="/anime">
            {anime.data.items.slice(0, 18).map((c) => <MediaCard key={`${c.type}-${c.id}`} card={c} />)}
          </Shelf>
        </div>
      ) : null}

      <section className="ng-premium-band">
        <div className="ng-band-copy">
          <span className="ng-coin ng-coin-lg"><IconDiamond size={23} /></span>
          <div>
            <p className="sp-eyebrow">The Premium Experience</p>
            <h2>No ads. No noise. <em>Just cinema.</em></h2>
            <p>Every story in 4K, every device, every night.</p>
          </div>
        </div>
        <Link to="/movies?cat=toprated" className="ng-btn ng-btn-gold">Explore Premium <IconCrown size={13} /></Link>
      </section>
    </div>
  );
}
