import { Link } from "react-router-dom";

const COLS: { title: string; links: { label: string; to: string }[] }[] = [
  {
    title: "Browse",
    links: [
      { label: "Movies", to: "/movies" },
      { label: "Series", to: "/series" },
      { label: "Anime", to: "/anime" },
      { label: "Asian Drama", to: "/asian" },
    ],
  },
  {
    title: "Discover",
    links: [
      { label: "New releases", to: "/movies?cat=newest" },
      { label: "Top rated", to: "/movies?cat=toprated" },
      { label: "Trending now", to: "/series?cat=trending" },
      { label: "Search", to: "/search" },
    ],
  },
  {
    title: "Your space",
    links: [
      { label: "My list", to: "/library" },
      { label: "Continue watching", to: "/library?tab=continue" },
      { label: "History", to: "/library?tab=history" },
    ],
  },
];

export default function SiteFooter() {
  return (
    <footer className="sp-footer">
      <div className="sp-footer-glow" aria-hidden="true" />
      <div className="sp-footer-inner">
        <div className="sp-footer-brand">
          <span className="sp-footer-logo">STREAM<span>PLAY</span></span>
          <p>A cinematic home for movies, series and anime — curated, fast and built for every screen. No ads. No noise.</p>
          <div className="sp-footer-badges">
            <span>4K HDR</span><span>Multi-source</span><span>Ad-free</span>
          </div>
        </div>
        {COLS.map((col) => (
          <div key={col.title} className="sp-footer-col">
            <h4>{col.title}</h4>
            {col.links.map((l) => <Link key={l.to + l.label} to={l.to}>{l.label}</Link>)}
          </div>
        ))}
      </div>
      <div className="sp-footer-bottom">
        <span>© {new Date().getFullYear()} StreamPlay. Built for personal use.</span>
        <span>StreamPlay indexes third-party links and hosts no media. Support the creators.</span>
      </div>
    </footer>
  );
}
