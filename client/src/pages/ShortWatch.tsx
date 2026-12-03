import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { drama, mmss, type DramaEpisode, type DramaLayout } from "../lib/drama";
import { EmbedFrame, VideoPlayer, type PlayerSource } from "../components/Player";
import { IconChevronLeft } from "../components/SpIcons";
// The player's stylesheet lives with the `Watch` route chunk, so this route must
// import it too — without it the player renders as an unstyled stack of controls
// (which is exactly how the drama page looked before).
import "../styles/player.css";

/** Lock glyph used for coin-locked chapters (not in the shared icon set). */
const LockIcon = ({ size = 16 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <rect x="4.5" y="10" width="15" height="10.5" rx="2.5" />
    <path d="M8 10V7.5a4 4 0 0 1 8 0V10" />
  </svg>
);

const ExpandIcon = ({ size = 16 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 3H4.5A1.5 1.5 0 0 0 3 4.5V9M15 3h4.5A1.5 1.5 0 0 1 21 4.5V9M9 21H4.5A1.5 1.5 0 0 1 3 19.5V15M15 21h4.5a1.5 1.5 0 0 0 1.5-1.5V15" />
  </svg>
);
const MinimizeIcon = ({ size = 16 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M8 3v4.5A1.5 1.5 0 0 1 6.5 9H3M16 3v4.5A1.5 1.5 0 0 0 17.5 9H21M8 21v-4.5A1.5 1.5 0 0 0 6.5 15H3M16 21v-4.5a1.5 1.5 0 0 1 1.5-1.5H21" />
  </svg>
);

/**
 * Drama watch page — one episode at a time, auto-advance to the next playable one.
 *
 * The stage follows the source's native picture shape: a 9:16 portrait frame for
 * the vertical mini-series platforms and a 16:9 frame for Hindi television. That
 * ratio lives in CSS (`.sd-stage.is-vertical` / `.is-horizontal`) because the
 * player fills its parent 100% — a parent without a ratio collapses to no height.
 *
 * Chapters the source keeps behind its own paywall are real: their stream is only
 * handed to the platform's app, so nothing here can play them. Instead of a wall
 * of grey lock rows next to the playable ones, the list opens with what actually
 * plays and reveals the premium tail on request.
 */
export default function ShortWatch() {
  const { provider = "", id = "", ep } = useParams();
  const nav = useNavigate();
  const qc = useQueryClient();
  const stage = useRef<HTMLDivElement>(null);
  const [stageEl, setStageEl] = useState<HTMLElement | null>(null);
  const [showPremium, setShowPremium] = useState(false);
  // Cinema = the stage takes over the whole viewport (the mini-series platforms
  // are full-screen apps; a 9:16 picture in a page column wastes the screen).
  const [cinema, setCinema] = useState(false);
  const autoCinema = useRef(false);

  const detail = useQuery({
    queryKey: ["drama", "detail", provider, id],
    queryFn: ({ signal }) => drama.detail(provider, id, signal),
    enabled: !!provider && !!id,
  });
  const episodes = useQuery({
    queryKey: ["drama", "episodes", provider, id],
    queryFn: ({ signal }) => drama.episodes(provider, id, signal),
    enabled: !!provider && !!id,
  });

  const list = episodes.data?.items ?? [];
  const free = useMemo(() => list.filter((e) => !e.locked), [list]);
  const premium = useMemo(() => list.filter((e) => e.locked), [list]);
  const firstFree = free[0];

  const current: DramaEpisode | undefined = useMemo(
    () => (ep ? list.find((e) => e.id === ep) : undefined) ?? (ep ? undefined : firstFree),
    [ep, list, firstFree],
  );
  const currentIndex = current ? list.findIndex((e) => e.id === current.id) : -1;
  const next = currentIndex >= 0 ? list[currentIndex + 1] : undefined;

  // The player uses the stage as its fullscreen root and as the mount point for
  // its settings panels, so it needs the real element once it exists.
  useEffect(() => {
    setStageEl(stage.current);
  }, [detail.isSuccess, current?.id]);

  // The watch surface owns the viewport: hide the site chrome (and the mobile
  // dock) exactly like the movie/series player does.
  useEffect(() => {
    document.documentElement.dataset.page = "watch";
    return () => { delete document.documentElement.dataset.page; };
  }, []);

  const play = useQuery({
    queryKey: ["drama", "play", provider, id, current?.id],
    queryFn: ({ signal }) => drama.play(provider, id, current!.id, signal),
    enabled: !!current && !current.locked,
    retry: 0,
  });

  // Warm the next chapter's stream while this one plays, so "next" starts at once.
  useEffect(() => {
    if (!next || next.locked) return;
    qc.prefetchQuery({
      queryKey: ["drama", "play", provider, id, next.id],
      queryFn: ({ signal }) => drama.play(provider, id, next.id, signal),
      staleTime: 5 * 60_000,
    });
  }, [next?.id, next?.locked, provider, id, qc]);

  useEffect(() => {
    const title = detail.data?.item.title;
    document.title = title ? `${title} · Drama · StreamPlay` : "Drama · StreamPlay";
  }, [detail.data?.item.title]);

  // Picking a chapter from far down the list leaves the picture off-screen.
  useEffect(() => {
    if (current?.id) window.scrollTo({ top: 0, behavior: "smooth" });
  }, [current?.id]);

  // Cinema lock: page scroll off, Escape leaves.
  useEffect(() => {
    if (!cinema) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setCinema(false); };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [cinema]);

  const open = (episode: DramaEpisode) => nav(`/shorts/${provider}/${id}/${episode.id}`);
  const goNext = () => { if (next && !next.locked) open(next); };

  const layout: DramaLayout = play.data?.layout ?? detail.data?.layout ?? "vertical";
  const playable = play.data?.status === "playable" && !!play.data.url && !!current;
  const isEmbed = playable && play.data?.type === "iframe";

  // A vertical mini-series belongs full screen on a phone. Once only: leaving the
  // cinema view is a choice, so it must not be re-entered on the next chapter.
  useEffect(() => {
    if (autoCinema.current || !playable || layout !== "vertical") return;
    if (!window.matchMedia("(max-width: 900px)").matches) return;
    autoCinema.current = true;
    setCinema(true);
  }, [playable, layout]);

  const source: PlayerSource | null = playable
    ? {
        title: detail.data?.item.title ?? "Drama",
        url: play.data!.url!,
        type: (play.data!.type ?? "mp4") as PlayerSource["type"],
        provider: play.data!.provider,
      }
    : null;

  const item = detail.data?.item;
  const visible = showPremium || !free.length ? list : free;

  return (
    <div className={`sd-watch${cinema ? " is-cinema" : ""}`}>
      <div className="sd-watch-bar">
        <Link className="sp-btn sp-btn-ghost" to="/shorts">
          <IconChevronLeft size={16} /> Drama
        </Link>
        {item ? <span className="sd-watch-crumb">{item.providerName}</span> : null}
        <button className="sp-btn sp-btn-ghost sd-cinema-btn" onClick={() => setCinema((v) => !v)} aria-pressed={cinema}>
          {cinema ? <MinimizeIcon /> : <ExpandIcon />} {cinema ? "Exit full screen" : "Full screen"}
        </button>
      </div>

      {detail.isError ? (
        <div className="sp-empty">
          <h3>Couldn’t open this drama.</h3>
          <p>{(detail.error as Error)?.message}</p>
          <Link className="sp-btn sp-btn-solid" to="/shorts">Browse others</Link>
        </div>
      ) : null}

      <div className={`sd-watch-grid is-${layout}`}>
        <div className="sd-stage-wrap">
          {source ? (
            <div className={`sd-stage is-${layout}`} ref={stage}>
              {isEmbed ? (
                <>
                  <EmbedFrame source={source} />
                  <button className="sd-stage-back" onClick={() => nav(`/shorts/${provider}/${id}`)} aria-label="Back">
                    <IconChevronLeft size={18} />
                  </button>
                </>
              ) : (
                <VideoPlayer
                  source={source}
                  title={item?.title ?? "Drama"}
                  subtitle={current ? `Episode ${current.index || currentIndex + 1}` : undefined}
                  poster={item?.coverProxy}
                  startingLabel={play.data?.quality ? `${item?.providerName} · ${play.data.quality}` : item?.providerName}
                  audioLang={item?.language}
                  stage={stageEl}
                  next={next ? (next.locked ? null : { label: `Ep ${next.index}`, go: goNext }) : null}
                  onBack={() => (cinema ? setCinema(false) : nav(`/shorts/${provider}/${id}`))}
                />
              )}
            </div>
          ) : (
            <div className={`sd-stage is-${layout} sd-stage-msg`}>
              {!current ? (
                <p>{episodes.isPending ? "Loading episodes…" : "This title has no playable episodes."}</p>
              ) : current.locked ? (
                <>
                  <LockIcon size={26} />
                  <h3>Chapter {current.index} is premium on {item?.providerName}</h3>
                  <p>
                    {item?.providerName} releases this chapter only inside its own app
                    {current.price ? ` (${current.price} coins)` : ""}, so there is no public stream for it —
                    the {free.length} chapters below are the ones that play free.
                  </p>
                  {firstFree ? (
                    <button className="sp-btn sp-btn-solid" onClick={() => open(firstFree)}>
                      Play from chapter {firstFree.index}
                    </button>
                  ) : null}
                </>
              ) : play.isPending ? (
                <p>Resolving stream…</p>
              ) : play.isError ? (
                <>
                  <h3>Stream didn’t load</h3>
                  <p>{(play.error as Error)?.message}</p>
                  <button className="sp-btn sp-btn-solid" onClick={() => play.refetch()}>Try again</button>
                </>
              ) : (
                <>
                  <h3>Not streamable from the public site</h3>
                  <p>{play.data?.reason || "This episode has no public stream."}</p>
                  {item?.url ? <a className="sp-btn sp-btn-ghost" href={item.url} target="_blank" rel="noreferrer">Open on {item.providerName}</a> : null}
                </>
              )}
            </div>
          )}
        </div>

        <aside className="sd-info">
          <h1>{item?.title ?? (detail.isPending ? "Loading…" : "Drama")}</h1>
          <div className="sd-info-meta">
            {list.length ? <span>{list.length} {layout === "horizontal" ? "episodes" : "chapters"}</span> : null}
            {item?.language ? <span>{item.language}</span> : null}
            {list.length ? <span>{premium.length ? `${free.length} free` : "All free"}</span> : null}
            {layout === "horizontal" ? <span>16:9 · full episodes</span> : <span>9:16 · short chapters</span>}
            {item?.tags?.length ? <span>{item.tags.slice(0, 3).join(" · ")}</span> : null}
          </div>
          {item?.description ? <p className="sd-desc">{item.description}</p> : null}
          {item?.url ? (
            <a className="sd-official" href={item.url} target="_blank" rel="noreferrer">
              Official page on {item.providerName} ↗
            </a>
          ) : null}
        </aside>
      </div>

      <section className="sd-eps">
        <div className="sd-eps-head">
          <h2>Episodes</h2>
          {episodes.isFetching ? <span>Loading…</span> : <span>{visible.length} / {list.length}</span>}
        </div>

        {premium.length ? (
          <p className="sd-eps-note">
            <b>{free.length}</b> of {list.length} play free here · the other {premium.length} unlock only inside the
            {item?.providerName ? ` ${item.providerName}` : " source"} app
          </p>
        ) : null}

        {episodes.isError ? (
          <div className="sp-empty">
            <h3>Episode list didn’t load.</h3>
            <p>{(episodes.error as Error)?.message}</p>
            <button className="sp-btn sp-btn-ghost" onClick={() => episodes.refetch()}>Retry</button>
          </div>
        ) : (
          <>
            <div className="sd-eps-grid">
              {visible.map((episode) => (
                <button
                  key={episode.id}
                  className={`sd-ep${current?.id === episode.id ? " is-active" : ""}${episode.locked ? " is-locked" : ""}`}
                  onClick={() => open(episode)}
                  aria-current={current?.id === episode.id}
                >
                  <span className="sd-ep-no">{episode.index || "•"}</span>
                  <span className="sd-ep-body">
                    <span className="sd-ep-title">{episode.title || `Episode ${episode.index}`}</span>
                    <span className="sd-ep-sub">
                      {episode.locked ? "Premium on source" : mmss(episode.duration) || "Free"}
                    </span>
                  </span>
                  {episode.locked ? <LockIcon size={14} /> : null}
                </button>
              ))}
            </div>

            {premium.length ? (
              <button className="sd-eps-toggle" onClick={() => setShowPremium((v) => !v)} aria-expanded={showPremium}>
                {showPremium
                  ? `Hide the ${premium.length} premium chapters`
                  : `Show all ${list.length} chapters`}
              </button>
            ) : null}
          </>
        )}
      </section>
    </div>
  );
}
