import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { drama, type DramaCard, type DramaLayout, type DramaProviderInfo } from "../lib/drama";

function SourceTabs({ items, value, onChange }: { items: DramaProviderInfo[]; value: string; onChange: (id: string) => void }) {
  if (!items.length) return null;
  return (
    <div className="sp-seg sd-sources" role="tablist" aria-label="Drama platform">
      {items.map((p) => (
        <button
          key={p.id}
          role="tab"
          aria-selected={value === p.id}
          className={value === p.id ? "is-active" : ""}
          onClick={() => onChange(p.id)}
        >
          {p.name}
        </button>
      ))}
    </div>
  );
}

const sectionTitle = (name: string) => {
  const clean = name.trim();
  return clean.toLowerCase() === "banner" ? "Featured today" : clean;
};

function DramaPoster({ card, layout }: { card: DramaCard; layout: DramaLayout }) {
  return (
    <Link className="sd-card" to={`/shorts/${card.provider}/${card.id}`}>
      <span className={layout === "horizontal" ? "sd-art sd-art-land" : "sd-art"}>
        {card.coverProxy || card.cover
          ? <img src={card.coverProxy || card.cover} alt="" loading="lazy" />
          : <span className="sd-art-fallback" aria-hidden="true" />}
        <span className="sd-art-shade" aria-hidden="true" />
        {card.episodes ? <span className="sd-badge">{card.episodes} eps</span> : null}
        <span className="sd-card-play" aria-hidden="true">▶</span>
      </span>
      <span className="sd-title">{card.title}</span>
      <span className={card.subtitle ? "sd-sub" : "sd-meta"}>
        {card.subtitle || card.tags?.slice(0, 2).join(" · ") || card.providerName}
      </span>
    </Link>
  );
}

export default function Shorts() {
  const [provider, setProvider] = useState("goodshort");
  const [input, setInput] = useState("");
  const [term, setTerm] = useState("");

  useEffect(() => { document.title = "Drama · StreamPlay"; }, []);
  useEffect(() => {
    const t = window.setTimeout(() => setTerm(input.trim()), 300);
    return () => window.clearTimeout(t);
  }, [input]);

  const providersQ = useQuery({ queryKey: ["drama", "providers"], queryFn: () => drama.providers() });
  const providers = providersQ.data?.items ?? [];

  const feed = useQuery({
    queryKey: ["drama", "feed", provider],
    queryFn: ({ signal }) => drama.feed(provider, signal),
    enabled: term.length < 2,
  });
  const search = useQuery({
    queryKey: ["drama", "search", term, provider],
    queryFn: ({ signal }) => drama.search(term, provider, signal),
    enabled: term.length >= 2,
  });

  const sections = useMemo(
    () => (feed.data?.sections ?? []).filter((s) => s.items.length > 0),
    [feed.data],
  );
  const layout: DramaLayout =
    feed.data?.layout ?? providers.find((p) => p.id === provider)?.layout ?? "vertical";
  const gridClass = layout === "horizontal" ? "sp-grid sd-grid sd-grid-land" : "sp-grid sd-grid";
  const active = term.length >= 2 ? search : feed;
  const results = search.data?.items ?? [];

  return (
    <div className="sp-browse sd-page">
      <header className="sp-page-head sd-head">
        <div className="sd-head-row">
          <div className="sd-head-copy">
            <p className="sp-eyebrow">StreamPlay Drama</p>
            <h1>Drama</h1>
            <p className="sd-lede">
              Big feelings in small chapters. Binge-ready mini-series from GoodShort and
              DramaBox — streamed straight from the source, with no sign-in and no coins.
            </p>
          </div>
          <div className="sd-hero-stats" aria-label="Drama library facts">
            <div><b>90s</b><span>per chapter</span></div>
            <div><b>{providers.length || 2}</b><span>platforms</span></div>
            <div><b>0</b><span>coins</span></div>
          </div>
        </div>
      </header>

      <div className="sd-controls">
        <div className="sd-control-copy">
          <span className="sd-control-label">Choose your platform</span>
          <SourceTabs
            items={providers}
            value={provider}
            onChange={(id) => { setProvider(id); setInput(""); setTerm(""); }}
          />
        </div>
        <form className="sd-search" onSubmit={(e) => { e.preventDefault(); setTerm(input.trim()); }}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Search dramas and serials…"
            aria-label="Search dramas"
          />
          {input ? (
            <button type="button" className="sp-chip" onClick={() => { setInput(""); setTerm(""); }}>Clear</button>
          ) : null}
        </form>
      </div>

      {active.isPending ? (
        <div className={gridClass}>
          {Array.from({ length: 12 }).map((_, i) => <div key={i} className="sp-skeleton sd-skeleton" />)}
        </div>
      ) : active.isError ? (
        <div className="sp-empty">
          <h3>This source is taking a break.</h3>
          <p>{(active.error as Error)?.message || "Try another source."}</p>
          <button className="sp-btn sp-btn-solid" onClick={() => active.refetch()}>Retry</button>
        </div>
      ) : term.length >= 2 ? (
        results.length ? (
          <>
            <div className="sp-results-meta">
              <span>{results.length} titles for “{term}”</span>
              <span className="sp-results-note">Across {provider || "all platforms"}</span>
            </div>
            <div className={gridClass}>
              {results.map((c) => <DramaPoster key={`${c.provider}-${c.id}`} card={c} layout={layout} />)}
            </div>
          </>
        ) : (
          <div className="sp-empty">
            <h3>No dramas matched “{term}”.</h3>
            <p>Try a shorter keyword — these titles are usually two or three words.</p>
          </div>
        )
      ) : sections.length ? (
        <div className="sd-rails">
          {sections.map((section, idx) => (
            <section key={section.name} className="sd-rail">
              <div className="sd-rail-head">
                <div>
                  <span className="sd-rail-index">{String(idx + 1).padStart(2, "0")}</span>
                  <h2>{sectionTitle(section.name)}</h2>
                </div>
                <span>{section.items.length} titles</span>
              </div>
              <div className={gridClass}>
                {section.items.map((c) => <DramaPoster key={`${c.provider}-${c.id}`} card={c} layout={layout} />)}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="sp-empty">
          <h3>Nothing on this source right now.</h3>
          <p>Pick a different platform above.</p>
        </div>
      )}
    </div>
  );
}
