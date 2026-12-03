import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useSeason, useTitle } from "../lib/queries";
import { formatRuntime } from "../lib/format";
import { isFav, latestFor, toggleFav, useStore } from "../lib/store";
import Shelf from "../components/Shelf";
import MediaCard from "../components/MediaCard";
import { IconBookmark, IconCheck, IconClose, IconInfo, IconPlay, IconStar } from "../components/SpIcons";

export default function Title() {
  const { type, id } = useParams();
  const ttype = type === "tv" ? "tv" : "movie";
  const tid = Number(id);
  const nav = useNavigate();
  useStore();

  const { data, isPending, isError, error, refetch } = useTitle(ttype, Number.isFinite(tid) ? tid : 0);

  const [season, setSeason] = useState<number | null>(null);
  const [trailer, setTrailer] = useState(false);

  useEffect(() => {
    setSeason(null);
    setTrailer(false);
  }, [tid, ttype]);

  useEffect(() => {
    if (data && season == null) setSeason(data.seasons[0]?.seasonNumber ?? 1);
  }, [data, season]);

  useEffect(() => {
    if (data) document.title = `${data.title} · StreamPlay`;
    return () => { document.title = "StreamPlay — Movies, Series & Anime"; };
  }, [data]);

  const { data: seasonData, isPending: epsLoading } = useSeason(
    data?.id ?? 0,
    data?.type === "tv" && season != null ? season : null,
    !!data && data.type === "tv",
    data?.metaSource,
  );

  const episodes = seasonData?.episodes ?? [];
  const meta = useMemo(() => data, [data]);

  if (isPending) {
    return (
      <div className="sp-title-loading" aria-busy="true">
        <div className="sp-skeleton sp-title-bg-skeleton" />
        <div className="sp-title-loading-inner">
          <div className="sp-skeleton sp-title-poster-skeleton" />
          <div className="sp-title-loading-copy">
            <div className="sp-skeleton" style={{ height: 54, width: "70%" }} />
            <div className="sp-skeleton" style={{ height: 20, width: "40%" }} />
            <div className="sp-skeleton" style={{ height: 92, width: "100%" }} />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !data) {
    const gone = (error as { status?: number })?.status === 404;
    return (
      <div className="sp-empty sp-empty-page">
        <p className="sp-eyebrow">{gone ? "Unavailable" : "Something went wrong"}</p>
        <h1>{gone ? "This title isn’t available." : "We couldn’t load this title."}</h1>
        <p>{gone ? "It may have been removed from the catalogue." : (error as Error)?.message || "Check your connection and try again."}</p>
        <div className="sp-empty-actions">
          <Link className="sp-btn sp-btn-solid" to="/">Go home</Link>
          <button className="sp-btn sp-btn-ghost" onClick={() => refetch()}>Try again</button>
        </div>
      </div>
    );
  }

  if (!meta) return null;

  const last = latestFor(meta.type, meta.id);
  const firstSeason = meta.seasons[0]?.seasonNumber ?? 1;
  const isTv = meta.type === "tv";
  const resumeSeason = last?.season ?? firstSeason;
  const resumeEpisode = last?.episode ?? 1;
  const watchHref = isTv ? `/watch/tv/${meta.id}/${resumeSeason}/${resumeEpisode}` : `/watch/movie/${meta.id}`;
  const fav = isFav(meta.type, meta.id);
  const match = Math.round((meta.voteAverage ?? 0) * 10);
  const totalEpisodes = meta.seasons.reduce((n, s) => n + s.episodeCount, 0);

  const onFav = () => {
    toggleFav({
      id: meta.id, type: meta.type, title: meta.title, posterUrl: meta.posterUrl,
      backdropUrl: meta.backdropUrl, year: meta.year, voteAverage: meta.voteAverage,
    });
  };

  return (
    <article className="sp-title">
      <header className="sp-title-hero">
        <div className="sp-title-art" aria-hidden="true">
          {meta.backdropUrl ? <img src={meta.backdropUrl} alt="" fetchPriority="high" /> : null}
          <div className="sp-title-art-shade" />
        </div>

        <div className="sp-title-inner">
          <div className="sp-title-poster">
            {meta.posterUrl ? <img src={meta.posterUrl} alt={`${meta.title} poster`} /> : <span className="sp-card-ph">{meta.title}</span>}
            <span className="sp-title-quality">4K · HDR</span>
          </div>

          <div className="sp-title-info">
            <p className="sp-eyebrow">
              {meta.classification?.isAnime ? "Anime" : isTv ? "Series" : "Film"}
              {meta.year ? ` · ${meta.year}` : ""}
              {meta.originalLanguage ? ` · ${meta.originalLanguage.toUpperCase()}` : ""}
            </p>
            <h1>{meta.title}</h1>

            <div className="sp-title-meta">
              <span className="sp-score-ring" style={{ background: `conic-gradient(#4ade80 ${match}%, rgba(255,255,255,.14) 0)` }}>
                <i>{match}%</i>
              </span>
              <span className="sp-rating"><IconStar size={13} /> {meta.voteAverage?.toFixed(1) ?? "—"}</span>
              {meta.runtime ? <span>{formatRuntime(meta.runtime)}</span> : null}
              {isTv ? <span>{meta.seasons.length} season{meta.seasons.length === 1 ? "" : "s"} · {totalEpisodes} eps</span> : null}
              <span className="sp-hd">HD</span>
            </div>

            <div className="sp-genres">
              {meta.genres.slice(0, 5).map((g) => <span key={g} className="sp-genre">{g}</span>)}
            </div>

            {meta.overview && <p className="sp-title-overview">{meta.overview}</p>}

            <div className="sp-title-actions">
              <button className="sp-btn sp-btn-solid sp-btn-lg" onClick={() => nav(watchHref)}>
                <IconPlay size={19} /> {last ? `Resume ${isTv ? `S${resumeSeason} E${resumeEpisode}` : ""}` : isTv ? "Play episode 1" : "Play now"}
              </button>
              <button className={`sp-icon-action${fav ? " is-on" : ""}`} onClick={onFav} aria-pressed={fav} title={fav ? "In my list" : "Add to my list"}>
                {fav ? <IconCheck size={20} /> : <IconBookmark size={20} />}
                <span>{fav ? "In my list" : "My list"}</span>
              </button>
              {meta.trailerKeys?.length ? (
                <button className="sp-icon-action" onClick={() => setTrailer(true)} title="Watch trailer">
                  <IconInfo size={20} /><span>Trailer</span>
                </button>
              ) : null}
            </div>

            <dl className="sp-facts">
              {meta.cast.length ? (
                <div><dt>Starring</dt><dd>{meta.cast.slice(0, 4).map((c) => c.name).join(", ")}</dd></div>
              ) : null}
              <div><dt>Audio</dt><dd>Original · English · Multi</dd></div>
              <div><dt>Subtitles</dt><dd>English + 20 languages</dd></div>
            </dl>
          </div>
        </div>
      </header>

      {isTv && (
        <section className="sp-section sp-episodes">
          <div className="sp-shelf-head">
            <div>
              <p className="sp-eyebrow">Episodes</p>
              <h2>{meta.seasons.find((s) => s.seasonNumber === season)?.name || `Season ${season}`}</h2>
            </div>
            <div className="sp-season-pills">
              {meta.seasons.map((s) => (
                <button key={s.seasonNumber} className={season === s.seasonNumber ? "is-active" : ""} onClick={() => setSeason(s.seasonNumber)}>
                  {meta.seasons.length > 6 ? `S${s.seasonNumber}` : s.name || `Season ${s.seasonNumber}`}
                </button>
              ))}
            </div>
          </div>

          {epsLoading ? (
            <div className="sp-ep-grid">
              {Array.from({ length: 6 }).map((_, i) => <div key={i} className="sp-skeleton sp-ep-skeleton" />)}
            </div>
          ) : episodes.length ? (
            <div className="sp-ep-grid">
              {episodes.map((e) => (
                <Link key={String(e.id)} className="sp-ep" to={`/watch/tv/${meta.id}/${e.seasonNumber}/${e.episodeNumber}`}>
                  <span className="sp-ep-still">
                    {e.stillUrl ? <img src={e.stillUrl} alt="" loading="lazy" /> : <span className="sp-ep-still-ph" />}
                    <span className="sp-ep-play"><IconPlay size={14} /></span>
                  </span>
                  <span className="sp-ep-text">
                    <span className="sp-ep-num">E{String(e.episodeNumber).padStart(2, "0")}</span>
                    <strong>{e.name || `Episode ${e.episodeNumber}`}</strong>
                    <small>{[e.runtime ? `${e.runtime}m` : "", e.airDate].filter(Boolean).join(" · ")}</small>
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="sp-muted">Episode data isn’t available for this season yet.</p>
          )}
        </section>
      )}

      {meta.cast.length > 0 && (
        <section className="sp-section">
          <div className="sp-shelf-head"><div><p className="sp-eyebrow">Cast</p><h2>Top billed</h2></div></div>
          <div className="sp-cast">
            {meta.cast.map((c) => (
              <div key={`${c.name}-${c.character ?? ""}`} className="sp-cast-person">
                <span className="sp-cast-avatar">
                  {c.profileUrl ? <img src={c.profileUrl} alt="" loading="lazy" /> : <b>{c.name.slice(0, 1)}</b>}
                </span>
                <strong>{c.name}</strong>
                {c.character ? <small>{c.character}</small> : null}
              </div>
            ))}
          </div>
        </section>
      )}

      {meta.recommendations.length > 0 && (
        <Shelf title="More like this" eyebrow="Because you're watching">
          {meta.recommendations.map((c) => <MediaCard key={`${c.type}-${c.id}`} card={c} />)}
        </Shelf>
      )}

      {trailer && meta.trailerKeys[0] && (
        <div className="sp-trailer" role="dialog" aria-modal="true" aria-label="Trailer">
          <div className="sp-trailer-scrim" onClick={() => setTrailer(false)} />
          <div className="sp-trailer-box">
            <button className="sp-trailer-close" onClick={() => setTrailer(false)} aria-label="Close trailer"><IconClose size={20} /></button>
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${meta.trailerKeys[0]}?autoplay=1&rel=0`}
              title={`${meta.title} trailer`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      )}
    </article>
  );
}
