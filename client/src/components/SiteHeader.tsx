import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useSuggest } from "../lib/queries";
import { tmdbSize } from "../lib/img";
import {
  IconBell, IconBookmark, IconClose, IconCompass, IconCrown, IconDrama, IconFilm, IconGlobe, IconHome, IconPlay, IconSearch, IconSettings, IconSpark, IconTv, IconUser,
} from "./SpIcons";

const NAV = [
  { to: "/", label: "Home", end: true, icon: IconHome },
  { to: "/movies", label: "Movies", icon: IconFilm },
  { to: "/series", label: "Series", icon: IconTv },
  { to: "/anime", label: "Anime", icon: IconSpark },
  { to: "/asian", label: "Asian Drama", icon: IconGlobe },
  { to: "/shorts", label: "Drama", icon: IconDrama },
  { to: "/library", label: "My List", icon: IconBookmark },
];

const MOBILE_NAV = [
  NAV[0], NAV[1], NAV[2], NAV[3], NAV[5],
  { to: "/series?cat=trending", label: "TV Shows", icon: IconTv },
];

const MARK = (
  <span className="sp-logo-mark" aria-hidden="true">
    <svg viewBox="0 0 44 40" width="31" height="28">
      <defs>
        <linearGradient id="sp-mark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff6d8" />
          <stop offset=".38" stopColor="#ffd76b" />
          <stop offset="1" stopColor="#d59616" />
        </linearGradient>
      </defs>
      <path d="M3 6.3c0-2.5 2.7-4.1 4.9-2.8l24 13.7c2.2 1.3 2.2 4.4 0 5.7l-24 13.7C5.7 38 3 36.4 3 33.9V6.3Z" fill="url(#sp-mark)" />
      <path d="M17.5 10.4c0-2 2.2-3.3 4-2.3l17.8 10.2c1.8 1 1.8 3.6 0 4.6L21.5 33.1c-1.8 1-4-.3-4-2.3V10.4Z" fill="#ffe08a" opacity=".8" />
    </svg>
  </span>
);

function SearchDialog({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState("");
  const [term, setTerm] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const nav = useNavigate();
  const { data, isFetching } = useSuggest(term);

  useEffect(() => {
    input.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [onClose]);

  useEffect(() => {
    const t = window.setTimeout(() => setTerm(q.trim()), 220);
    return () => window.clearTimeout(t);
  }, [q]);

  const go = (to: string) => { onClose(); nav(to); };
  const items = data?.items ?? [];

  return (
    <div className="sp-search-modal" role="dialog" aria-modal="true" aria-label="Search">
      <div className="sp-search-scrim" onClick={onClose} />
      <div className="sp-search-panel">
        <form
          className="sp-search-field"
          onSubmit={(e) => { e.preventDefault(); if (q.trim()) go(`/search?q=${encodeURIComponent(q.trim())}`); }}
        >
          <IconSearch size={22} />
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search movies, series, anime…"
            aria-label="Search"
          />
          <button type="button" className="sp-icon-btn" onClick={onClose} aria-label="Close search"><IconClose size={20} /></button>
        </form>

        {term.length < 2 ? (
          <div className="sp-search-hint">
            <p className="sp-search-label">Try a title</p>
            <div className="sp-chip-row">
              {["Dune", "Oppenheimer", "Breaking Bad", "Attack on Titan", "Jujutsu Kaisen", "The Last of Us"].map((s) => (
                <button key={s} className="sp-chip" onClick={() => setQ(s)}>{s}</button>
              ))}
            </div>
          </div>
        ) : items.length ? (
          <>
            <p className="sp-search-label">{isFetching ? "Searching…" : "Top results"}</p>
            <div className="sp-search-results">
              {items.slice(0, 8).map((c) => (
                <button key={`${c.type}-${c.id}`} className="sp-search-hit" onClick={() => go(`/title/${c.type}/${c.id}`)}>
                  <span className="sp-search-thumb">
                    {c.posterUrl ? <img src={tmdbSize(c.posterUrl, 92)} alt="" loading="lazy" /> : <span className="sp-search-thumb-ph" />}
                  </span>
                  <span className="sp-search-hit-text">
                    <strong>{c.title}</strong>
                    <small>{[c.year, c.type === "tv" ? "Series" : "Movie"].filter(Boolean).join(" · ")}</small>
                  </span>
                  {c.voteAverage ? <span className="sp-search-hit-score">★ {c.voteAverage.toFixed(1)}</span> : null}
                </button>
              ))}
            </div>
            <button className="sp-search-all" onClick={() => go(`/search?q=${encodeURIComponent(term)}`)}>
              See all results for “{term}”
            </button>
          </>
        ) : (
          <p className="sp-search-empty">{isFetching ? "Looking…" : `No matches for “${term}”. Try another spelling.`}</p>
        )}

        <div className="sp-search-foot">
          <span><kbd>Enter</kbd> open</span>
          <span><kbd>Esc</kbd> close</span>
          <span className="sp-search-brand">{MARK}<b>STREAMPLAY</b></span>
        </div>
      </div>
    </div>
  );
}

export default function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen(true); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <aside className="sp-sidebar" aria-label="StreamPlay">
        <Link to="/" className="sp-sidebar-logo">
          {MARK}
          <span className="sp-sidebar-lockup">
            <b>STREAM<span>PLAY</span><i className="sp-logo-crown" aria-hidden="true"><IconCrown size={11} /></i></b>
            <small>Watch · Stream · Enjoy</small>
          </span>
        </Link>

        <nav className="sp-sidebar-nav" aria-label="Browse">
          <span className="sp-sidebar-label">Explore</span>
          {NAV.map((n) => {
            const NavIcon = n.icon;
            return (
              <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `sp-sidebar-link${isActive ? " is-active" : ""}`}>
                <NavIcon size={19} />
                <span>{n.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sp-sidebar-promo">
          <span className="sp-sidebar-crown" aria-hidden="true"><IconCrown size={24} /></span>
          <b>Premium Experience</b>
          <p>No ads. No noise. Just the stories you love.</p>
          <Link to="/movies">Explore Premium <IconCrown size={12} /></Link>
        </div>

        <Link to="/settings" className="sp-sidebar-settings">
          <IconSettings size={18} /> <span>Settings</span>
        </Link>
      </aside>

      <header className={`sp-header${scrolled ? " is-scrolled" : ""}`}>
        <div className="sp-header-inner">
          <Link to="/" className="sp-logo" aria-label="StreamPlay home">
            {MARK}
            <span className="sp-logo-lockup">
              <span className="sp-logo-text">STREAM<b>PLAY</b><span className="sp-logo-crown" aria-hidden="true"><IconCrown size={11} /></span></span>
              <span className="sp-logo-sub">Watch · Stream · Enjoy</span>
            </span>
          </Link>

          <button className="sp-search-trigger" onClick={() => setOpen(true)} aria-label="Search titles">
            <IconSearch size={19} />
            <span>Search movies, anime, dramas…</span>
            <kbd>⌘K</kbd>
          </button>

          <div className="sp-header-actions">
            <Link to="/library?tab=history" className="sp-header-icon sp-header-bell" aria-label="Updates">
              <IconBell size={19} /><i>3</i>
            </Link>
            <Link to="/settings" className="sp-avatar" aria-label="Profile and settings">
              <span>SP</span>
              <span className="sp-avatar-crown" aria-hidden="true"><IconCrown size={10} /></span>
            </Link>
          </div>
        </div>

        <nav className="sp-mobile-nav" aria-label="Primary">
          {MOBILE_NAV.map((n) => {
            const NavIcon = n.icon;
            return (
              <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `sp-mobile-link${isActive ? " is-active" : ""}`}>
                <NavIcon size={16} />
                <span>{n.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </header>

      {open && <SearchDialog onClose={() => setOpen(false)} />}

      <nav className="sp-dock" aria-label="Quick navigation">
        <NavLink to="/" end className={({ isActive }) => (isActive ? "is-active" : "")}>
          <IconHome size={19} /><span>Home</span>
        </NavLink>
        <NavLink to="/search" className={({ isActive }) => (isActive ? "is-active" : "")}>
          <IconCompass size={19} /><span>Explore</span>
        </NavLink>
        <Link to="/movies?cat=trending" className="sp-dock-center" aria-label="Explore trending titles">
          <IconPlay size={23} />
        </Link>
        <NavLink to="/library" className={({ isActive }) => (isActive ? "is-active" : "")}>
          <IconBookmark size={19} /><span>My List</span>
        </NavLink>
        <NavLink to="/settings" className={({ isActive }) => (isActive ? "is-active" : "")}>
          <IconUser size={19} /><span>Profile</span>
        </NavLink>
      </nav>
    </>
  );
}
