import { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  clearHistory, continueWatching, listFavs, recentHistory, removeHistory, toggleFav, useStore, watchHref,
} from "../lib/store";
import MediaCard from "../components/MediaCard";
import { IconClock, IconPlay, IconTrash } from "../components/SpIcons";

const TABS = [
  { key: "list", label: "My list" },
  { key: "continue", label: "Continue watching" },
  { key: "history", label: "History" },
];

const mins = (s: number) => `${Math.max(1, Math.round(s / 60))}m`;

export default function Library() {
  useStore();
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") || "list";

  useEffect(() => { document.title = "My library · StreamPlay"; }, []);

  const favs = listFavs();
  const cont = continueWatching();
  const history = recentHistory();

  return (
    <div className="sp-library">
      <header className="sp-page-head">
        <p className="sp-eyebrow">Your space</p>
        <h1>My library</h1>
        <p>Saved titles, unfinished episodes and everything you’ve watched — stored on this device.</p>
      </header>

      <div className="sp-seg sp-library-tabs">
        {TABS.map((t) => (
          <button key={t.key} className={tab === t.key ? "is-active" : ""} onClick={() => setParams(t.key === "list" ? {} : { tab: t.key })}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === "list" && (
        <section className="sp-results">
          {favs.length ? (
            <>
              <div className="sp-results-meta"><span>{favs.length} saved title{favs.length === 1 ? "" : "s"}</span></div>
              <div className="sp-grid">
                {favs.map((f) => (
                  <div key={f.key} className="sp-fav-wrap">
                    <MediaCard card={f} showType />
                    <button className="sp-fav-remove" onClick={() => toggleFav(f)} title="Remove from list"><IconTrash size={16} /></button>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="sp-empty">
              <h3>Your list is empty.</h3>
              <p>Tap the bookmark on any title and it will show up here.</p>
              <Link className="sp-btn sp-btn-solid" to="/movies">Find something to watch</Link>
            </div>
          )}
        </section>
      )}

      {tab === "continue" && (
        <section className="sp-results">
          {cont.length ? (
            <div className="sp-continue-grid">
              {cont.map((h) => (
                <Link key={h.key} to={watchHref(h)} className="sp-continue sp-continue-slim">
                  <div className="sp-continue-art">
                    {h.backdropUrl || h.posterUrl ? <img src={h.backdropUrl || h.posterUrl} alt="" loading="lazy" /> : null}
                    <span className="sp-continue-play"><IconPlay size={18} /></span>
                    <span className="sp-continue-progress"><i style={{ width: `${h.duration ? Math.min(100, (h.position / h.duration) * 100) : 5}%` }} /></span>
                  </div>
                  <div className="sp-continue-text">
                    <strong>{h.title}</strong>
                    <span>{h.season != null ? `S${h.season} · E${h.episode ?? 1}` : "Film"}{h.duration ? ` · ${mins(h.duration - h.position)} left` : ""}</span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="sp-empty">
              <h3>Nothing in progress.</h3>
              <p>Start a movie or episode and it will appear here for one-tap resume.</p>
              <Link className="sp-btn sp-btn-solid" to="/series">Browse series</Link>
            </div>
          )}
        </section>
      )}

      {tab === "history" && (
        <section className="sp-results">
          {history.length ? (
            <>
              <div className="sp-results-meta">
                <span>{history.length} watched title{history.length === 1 ? "" : "s"}</span>
                <button className="sp-link-btn" onClick={() => clearHistory()}><IconTrash size={14} /> Clear history</button>
              </div>
              <div className="sp-history">
                {history.map((h) => (
                  <div key={h.key} className="sp-history-row">
                    <Link to={watchHref(h)} className="sp-history-art">
                      {h.backdropUrl || h.posterUrl ? <img src={h.backdropUrl || h.posterUrl} alt="" loading="lazy" /> : null}
                    </Link>
                    <div className="sp-history-text">
                      <Link to={watchHref(h)}><strong>{h.title}</strong></Link>
                      <span>
                        {h.season != null ? `S${h.season} · E${h.episode ?? 1} · ` : ""}
                        {h.duration ? `${mins(h.position)} of ${mins(h.duration)}` : "Just started"}
                        {h.provider ? ` · ${h.provider}` : ""}
                      </span>
                    </div>
                    <Link className="sp-btn sp-btn-ghost sp-btn-sm" to={watchHref(h)}><IconPlay size={14} /> Resume</Link>
                    <button className="sp-icon-btn" onClick={() => removeHistory(h.key)} aria-label={`Remove ${h.title}`}><IconTrash size={16} /></button>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="sp-empty">
              <h3>No history yet.</h3>
              <p>Your viewing activity will land here automatically.</p>
              <Link className="sp-btn sp-btn-solid" to="/"><IconClock size={16} /> Start watching</Link>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
