import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useHome, useSearch, useSuggest } from "../lib/queries";
import MediaCard from "../components/MediaCard";
import { IconClose, IconSearch } from "../components/SpIcons";

const QUICK = ["Dune", "Interstellar", "Breaking Bad", "Attack on Titan", "One Piece", "The Batman", "Jujutsu Kaisen", "Severance"];

export default function Search() {
  const [params, setParams] = useSearchParams();
  const q = (params.get("q") || "").trim();
  const [text, setText] = useState(q);
  const [debounced, setDebounced] = useState(q);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => { setText(q); setDebounced(q); }, [q]);
  useEffect(() => { input.current?.focus(); }, []);
  useEffect(() => {
    const t = window.setTimeout(() => setDebounced(text.trim()), 320);
    return () => window.clearTimeout(t);
  }, [text]);

  // Full, paged catalogue search + the typo-tolerant suggestion pass.
  const search = useSearch(debounced);
  const { data: suggestions } = useSuggest(debounced);
  const { data: rows } = useHome();

  useEffect(() => {
    if (debounced === q) return;
    const next = new URLSearchParams(params);
    if (debounced) next.set("q", debounced); else next.delete("q");
    setParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  const items = useMemo(() => {
    const seen = new Set<string>();
    return (search.data?.pages ?? []).flatMap((p) => p.items).filter((c) => {
      const k = `${c.type}-${c.id}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }, [search.data]);

  const didYouMean = suggestions?.didYouMean;
  const trending = rows?.find((r) => r.key === "trending")?.items ?? rows?.[0]?.items ?? [];

  return (
    <div className="sp-search-page">
      <header className="sp-search-hero">
        <p className="sp-eyebrow">Search the library</p>
        <h1>What are you watching tonight?</h1>
        <div className="sp-search-big">
          <IconSearch size={22} />
          <input
            ref={input}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Titles, series, anime…"
            aria-label="Search"
          />
          {text && (
            <button className="sp-icon-btn" onClick={() => { setText(""); input.current?.focus(); }} aria-label="Clear">
              <IconClose size={18} />
            </button>
          )}
        </div>
        {!text && (
          <div className="sp-chip-row sp-quick-row">
            {QUICK.map((s) => <button key={s} className="sp-chip" onClick={() => setText(s)}>{s}</button>)}
          </div>
        )}
      </header>

      {debounced ? (
        <section className="sp-results">
          <div className="sp-results-meta">
            <span>
              {search.isPending ? `Searching for “${debounced}”…` : `${items.length} result${items.length === 1 ? "" : "s"} for “${debounced}”`}
            </span>
            {didYouMean && didYouMean.toLowerCase() !== debounced.toLowerCase() && (
              <button className="sp-didyoumean" onClick={() => setText(didYouMean)}>
                Did you mean <b>{didYouMean}</b>?
              </button>
            )}
          </div>

          {search.isPending ? (
            <div className="sp-grid">
              {Array.from({ length: 12 }).map((_, i) => <div key={i} className="sp-skeleton sp-poster-skeleton" />)}
            </div>
          ) : items.length ? (
            <>
              <div className="sp-grid">
                {items.map((c) => <MediaCard key={`${c.type}-${c.id}`} card={c} showType />)}
              </div>
              {search.hasNextPage && (
                <div className="sp-pager">
                  <button className="sp-btn sp-btn-ghost" disabled={search.isFetchingNextPage} onClick={() => search.fetchNextPage()}>
                    {search.isFetchingNextPage ? "Loading…" : "Load more results"}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="sp-empty">
              <h3>No match — yet.</h3>
              <p>Check the spelling or try a shorter title. Search also handles near-misses and typos.</p>
              <Link to="/movies" className="sp-btn sp-btn-ghost">Browse movies instead</Link>
            </div>
          )}
        </section>
      ) : (
        <section className="sp-results">
          <div className="sp-shelf-head">
            <div>
              <p className="sp-eyebrow">Popular right now</p>
              <h2>Everyone’s watching</h2>
            </div>
          </div>
          <div className="sp-grid">
            {trending.slice(0, 12).map((c) => <MediaCard key={`${c.type}-${c.id}`} card={c} showType />)}
          </div>
        </section>
      )}
    </div>
  );
}
