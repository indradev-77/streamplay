import { useCallback, useRef, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { dragScroll } from "../lib/useDragScroll";
import { IconChevronLeft, IconChevronRight } from "./SpIcons";

export default function Shelf({ title, eyebrow, seeAll, children }: {
  title: string;
  eyebrow?: string;
  seeAll?: string;
  children: ReactNode;
}) {
  const track = useRef<HTMLDivElement | null>(null);
  const setTrack = useCallback((el: HTMLDivElement | null) => {
    track.current = el;
    return dragScroll(el);
  }, []);
  const page = (dir: number) => {
    const t = track.current;
    t?.scrollBy({ left: dir * t.clientWidth * 0.88, behavior: "smooth" });
  };

  return (
    <section className="sp-shelf">
      <div className="sp-shelf-head">
        <div>
          {eyebrow && <p className="sp-eyebrow">{eyebrow}</p>}
          <h2>{title}</h2>
        </div>
        <div className="sp-shelf-tools">
          {seeAll && <Link to={seeAll} className="sp-shelf-all">See all <IconChevronRight size={14} /></Link>}
          <div className="sp-shelf-arrows">
            <button onClick={() => page(-1)} aria-label="Scroll left"><IconChevronLeft size={18} /></button>
            <button onClick={() => page(1)} aria-label="Scroll right"><IconChevronRight size={18} /></button>
          </div>
        </div>
      </div>
      <div className="sp-shelf-track" ref={setTrack}>{children}</div>
    </section>
  );
}
