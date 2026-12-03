import { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useBrowse } from "../lib/queries";
import MediaCard from "../components/MediaCard";
import {
  IconBolt, IconChevronLeft, IconChevronRight, IconCompass, IconCrosshair, IconDrama, IconFilm,
  IconFlame, IconGrid, IconHeart, IconKids, IconRocket, IconSearch, IconShield, IconSpark, IconStar,
} from "../components/SpIcons";

type Section = "movies" | "series" | "anime" | "asian";

const META: Record<Section, { title: string; eyebrow: string; blurb: string; types: boolean }> = {
  movies: {
    title: "Movies",
    eyebrow: "The big screen, at home",
    blurb: "Blockbusters, festival favourites, cult classics and everything in between.",
    types: false,
  },
  series: {
    title: "Series",
    eyebrow: "One more episode",
    blurb: "Prestige drama, addictive thrillers and the shows everyone is talking about.",
    types: false,
  },
  anime: {
    title: "Anime",
    eyebrow: "Sub &amp; dub ready",
    blurb: "Seasons, cours and films — from seasonal standouts to all-time classics.",
    types: true,
  },
  asian: {
    title: "Asian Drama",
    eyebrow: "K · C · J drama",
    blurb: "Romance, revenge and slow-burn storytelling from Korea, China and Japan.",
    types: true,
  },
};

const CATS = [
  { key: "popular", label: "Popular" },
  { key: "trending", label: "Trending" },
  { key: "newest", label: "Newest" },
  { key: "toprated", label: "Top rated" },
];

const GENRES = [
  ["action", "Action", IconBolt], ["adventure", "Adventure", IconCompass], ["comedy", "Comedy", IconDrama], ["drama", "Drama", IconDrama],
  ["romance", "Romance", IconHeart], ["scifi", "Sci-Fi", IconRocket], ["fantasy", "Fantasy", IconSpark], ["horror", "Horror", IconFlame],
  ["thriller", "Thriller", IconCrosshair], ["mystery", "Mystery", IconSearch], ["crime", "Crime", IconShield], ["family", "Family", IconKids],
  ["documentary", "Documentary", IconFilm], ["music", "Music", IconStar],
] as const;

export default function Browse({ section }: { section: Section }) {
  const [params, setParams] = useSearchParams();
  const cat = params.get("cat") || "popular";
  const genre = params.get("genre") || "";
  const type = params.get("type") || "";
  const page = Math.max(1, Number(params.get("page") || 1) || 1);

  const meta = META[section];
  useEffect(() => { document.title = `${meta.title} · StreamPlay`; }, [meta.title]);

  const { data, isPending, isError, refetch, isFetching } = useBrowse(section, {
    cat,
    genres: genre ? [genre] : [],
    type: type || undefined,
    page,
  });

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    if (key !== "page") next.delete("page");
    setParams(next, { replace: true });
  };

  const items = data?.items ?? [];
  const totalPages = Math.min(data?.totalPages ?? 1, 50);

  return (
    <div className="sp-browse">
      <header className="sp-page-head">
        <p className="sp-eyebrow">{meta.eyebrow}</p>
        <h1>{meta.title}</h1>
        <p>{meta.blurb}</p>
      </header>

      <div className="sp-filterbar">
        <div className="sp-filter-row">
          <div className="sp-seg">
            {CATS.map((c) => (
              <button key={c.key} className={cat === c.key ? "is-active" : ""} onClick={() => set("cat", c.key)}>
                {c.label}
              </button>
            ))}
          </div>
          {meta.types && (
            <div className="sp-seg sp-seg-sm">
              {[["", "All"], ["movie", "Movies"], ["tv", "Series"]].map(([v, l]) => (
                <button key={l} className={type === v ? "is-active" : ""} onClick={() => set("type", v)}>{l}</button>
              ))}
            </div>
          )}
        </div>
        <div className="sp-chip-row sp-genre-row">
          <button className={`sp-chip${!genre ? " is-active" : ""}`} onClick={() => set("genre", "")}>
            <span className="ng-chip-ico"><IconGrid size={12} /></span>All genres
          </button>
          {GENRES.map(([key, label, GenreIcon]) => (
            <button key={key} className={`sp-chip${genre === key ? " is-active" : ""}`} onClick={() => set("genre", genre === key ? "" : key)}>
              <span className="ng-chip-ico"><GenreIcon size={12} /></span>{label}
            </button>
          ))}
        </div>
      </div>

      <div className={`sp-results${isFetching && !isPending ? " is-refreshing" : ""}`}>
        {isPending ? (
          <div className="sp-grid">
            {Array.from({ length: 18 }).map((_, i) => <div key={i} className="sp-skeleton sp-poster-skeleton" />)}
          </div>
        ) : isError ? (
          <div className="sp-empty">
            <h3>Couldn’t load this shelf.</h3>
            <p>The catalogue is taking a moment. Try again?</p>
            <button className="sp-btn sp-btn-solid" onClick={() => refetch()}>Retry</button>
          </div>
        ) : !items.length ? (
          <div className="sp-empty">
            <h3>Nothing here yet.</h3>
            <p>Try another genre or category — the catalogue shifts daily.</p>
            <button className="sp-btn sp-btn-ghost" onClick={() => setParams(new URLSearchParams(), { replace: true })}>Reset filters</button>
          </div>
        ) : (
          <>
            <div className="sp-results-meta">
              <span>{items.length} titles · page {page} of {totalPages}</span>
              <span className="sp-results-note">Updated daily</span>
            </div>
            <div className="sp-grid">
              {items.map((c) => <MediaCard key={`${c.type}-${c.id}`} card={c} showType />)}
            </div>
            <div className="sp-pager">
              <button
                className="sp-btn sp-btn-ghost"
                disabled={page <= 1}
                onClick={() => set("page", String(page - 1))}
              >
                <IconChevronLeft size={16} /> Previous
              </button>
              <span>Page <b>{page}</b> / {totalPages}</span>
              <button
                className="sp-btn sp-btn-ghost"
                disabled={page >= totalPages}
                onClick={() => set("page", String(page + 1))}
              >
                Next <IconChevronRight size={16} />
              </button>
            </div>
          </>
        )}
      </div>

      <div className="sp-browse-foot">
        <p>Looking for something specific?</p>
        <Link className="sp-btn sp-btn-solid" to="/search">Search the full catalogue</Link>
      </div>
    </div>
  );
}
