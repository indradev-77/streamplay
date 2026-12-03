import { lazy, Suspense, useEffect } from "react";
import { Routes, Route, Link, useLocation } from "react-router-dom";
import SiteHeader from "./components/SiteHeader";
import SiteFooter from "./components/SiteFooter";
import ErrorBoundary from "./components/ErrorBoundary";

// Route-level code splitting: Watch pulls in hls.js + shaka-player.
const Home = lazy(() => import("./pages/Home"));
const Search = lazy(() => import("./pages/Search"));
const Title = lazy(() => import("./pages/Title"));
const Browse = lazy(() => import("./pages/Browse"));
const Watch = lazy(() => import("./pages/Watch"));
const Library = lazy(() => import("./pages/Library"));
const Shorts = lazy(() => import("./pages/Shorts"));
const ShortWatch = lazy(() => import("./pages/ShortWatch"));

const RouteFallback = () => (
  <div className="sp-fallback" aria-busy="true">
    <div className="sp-skeleton sp-fallback-hero" />
    <div className="sp-fallback-grid">
      {Array.from({ length: 12 }).map((_, i) => <div className="sp-skeleton sp-fallback-card" key={i} />)}
    </div>
  </div>
);

function NotFound() {
  useEffect(() => { document.title = "Page not found · StreamPlay"; }, []);
  return (
    <div className="sp-empty sp-empty-page">
      <p className="sp-eyebrow">404</p>
      <h1>This scene was cut.</h1>
      <p>The page you’re looking for doesn’t exist — but there’s plenty left to watch.</p>
      <div className="sp-empty-actions">
        <Link className="sp-btn sp-btn-solid" to="/">Back to home</Link>
        <Link className="sp-btn sp-btn-ghost" to="/movies">Browse movies</Link>
      </div>
    </div>
  );
}

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior }); }, [pathname]);
  return null;
}

export default function App() {
  const location = useLocation();
  return (
    <>
      <a className="sp-skip" href="#main">Skip to content</a>
      <ScrollTop />
      <SiteHeader />
      <main id="main" tabIndex={-1} className="sp-main">
        <ErrorBoundary resetKey={location.pathname}>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/search" element={<Search />} />
              <Route path="/title/:type/:id" element={<Title />} />
              <Route path="/movies" element={<Browse key="movies" section="movies" />} />
              <Route path="/series" element={<Browse key="series" section="series" />} />
              <Route path="/anime" element={<Browse key="anime" section="anime" />} />
              <Route path="/asian" element={<Browse key="asian" section="asian" />} />
              <Route path="/shorts" element={<Shorts />} />
              <Route path="/shorts/:provider/:id" element={<ShortWatch />} />
              <Route path="/shorts/:provider/:id/:ep" element={<ShortWatch />} />
              <Route path="/watch/:type/:id" element={<Watch />} />
              <Route path="/watch/:type/:id/:season/:episode" element={<Watch />} />
              <Route path="/library" element={<Library />} />
              <Route path="/watchlist" element={<Library />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </main>
      <SiteFooter />
    </>
  );
}
