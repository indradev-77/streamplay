import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement> & { size?: number };
const base = ({ size = 20, ...props }: P) => ({
  width: size, height: size, viewBox: "0 0 24 24", fill: "none",
  stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const,
  "aria-hidden": true, ...props,
});

export const IconPlay = (p: P) => (
  <svg {...base(p)} fill="currentColor" stroke="none"><path d="M8 5.14v13.72a1 1 0 0 0 1.54.84l10.3-6.86a1 1 0 0 0 0-1.68L9.54 4.3A1 1 0 0 0 8 5.14Z" /></svg>
);
export const IconSearch = (p: P) => (
  <svg {...base(p)}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.4-3.4" /></svg>
);
export const IconStar = (p: P) => (
  <svg {...base(p)} fill="currentColor" stroke="none"><path d="m12 3.6 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.8l5.9-.9L12 3.6Z" /></svg>
);
export const IconPlus = (p: P) => (
  <svg {...base(p)}><path d="M12 5v14M5 12h14" /></svg>
);
export const IconCheck = (p: P) => (
  <svg {...base(p)}><path d="m5 12.5 4.5 4.5L19 7" /></svg>
);
export const IconInfo = (p: P) => (
  <svg {...base(p)}><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>
);
export const IconChevronRight = (p: P) => (
  <svg {...base(p)}><path d="m9 5 7 7-7 7" /></svg>
);
export const IconChevronLeft = (p: P) => (
  <svg {...base(p)}><path d="m15 5-7 7 7 7" /></svg>
);
export const IconClose = (p: P) => (
  <svg {...base(p)}><path d="M6 6l12 12M18 6 6 18" /></svg>
);
export const IconMenu = (p: P) => (
  <svg {...base(p)}><path d="M4 7h16M4 12h16M4 17h16" /></svg>
);
export const IconSpark = (p: P) => (
  <svg {...base(p)}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8" /></svg>
);
export const IconBookmark = (p: P) => (
  <svg {...base(p)}><path d="M6.5 4h11A1.5 1.5 0 0 1 19 5.5V21l-7-4.2L5 21V5.5A1.5 1.5 0 0 1 6.5 4Z" /></svg>
);
export const IconTrash = (p: P) => (
  <svg {...base(p)}><path d="M4 7h16M9 7V5h6v2M7 7l1 13h8l1-13M10 11v5M14 11v5" /></svg>
);
export const IconClock = (p: P) => (
  <svg {...base(p)}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
);
export const IconGlobe = (p: P) => (
  <svg {...base(p)}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.4 3.8 5.5 3.8 9s-1.3 6.6-3.8 9c-2.5-2.4-3.8-5.5-3.8-9S9.5 5.4 12 3Z" /></svg>
);
export const IconDevices = (p: P) => (
  <svg {...base(p)}><rect x="3" y="5" width="13" height="10" rx="2" /><path d="M8 19h8M12 15v4" /><rect x="17" y="9" width="4" height="10" rx="1" /></svg>
);
export const IconShield = (p: P) => (
  <svg {...base(p)}><path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6l-7-3Z" /><path d="m9 12 2 2 4-4" /></svg>
);
export const IconHome = (p: P) => (
  <svg {...base(p)}><path d="m3.5 10.5 8.5-7 8.5 7" /><path d="M5.5 9.5V20h13V9.5" /><path d="M10 20v-5.5h4V20" /></svg>
);
export const IconFilm = (p: P) => (
  <svg {...base(p)}><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4" /></svg>
);
export const IconTv = (p: P) => (
  <svg {...base(p)}><rect x="3" y="6" width="18" height="12" rx="2" /><path d="M8 21h8M12 18v3" /></svg>
);
export const IconSettings = (p: P) => (
  <svg {...base(p)}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06-2.83 2.83-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.03 1.56V21h-4v-.08A1.7 1.7 0 0 0 8.98 19.4a1.7 1.7 0 0 0-1.87.34l-.06.06-2.83-2.83.06-.06A1.7 1.7 0 0 0 4.62 15 1.7 1.7 0 0 0 3.08 14H3v-4h.08A1.7 1.7 0 0 0 4.62 8.98a1.7 1.7 0 0 0-.34-1.87l-.06-.06 2.83-2.83.06.06a1.7 1.7 0 0 0 1.87.34A1.7 1.7 0 0 0 10.02 3H10V3h4v.08a1.7 1.7 0 0 0 1.03 1.54 1.7 1.7 0 0 0 1.87-.34l.06-.06 2.83 2.83-.06.06a1.7 1.7 0 0 0-.34 1.87A1.7 1.7 0 0 0 20.92 10H21v4h-.08A1.7 1.7 0 0 0 19.4 15Z" /></svg>
);
export const IconDrama = (p: P) => (
  <svg {...base(p)}><path d="M4 6c3.5 0 5.5 2 8 2s4.5-2 8-2v10c-3.5 0-5.5 2-8 2s-4.5-2-8-2V6Z" /><path d="M8 9.5h.01M16 9.5h.01M9 13c1.8 1.2 4.2 1.2 6 0" /></svg>
);

export const IconCrosshair = (p: P) => (
  <svg {...base(p)}><circle cx="12" cy="12" r="7" /><path d="M12 2v4M12 18v4M2 12h4M18 12h4" /><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" /></svg>
);

export const IconCrown = (p: P) => (
  <svg {...base(p)} fill="currentColor" stroke="none"><path d="m3 7.4 4.9 2.9 2.6-4.8a1.7 1.7 0 0 1 3 0l2.6 4.8L21 7.4l-1.7 9.5a1.8 1.8 0 0 1-1.8 1.5H6.5a1.8 1.8 0 0 1-1.8-1.5L3 7.4Z" /><path d="M6.6 15.1h10.8" stroke="#0b0904" strokeWidth="1.5" opacity=".45" /></svg>
);
export const IconBell = (p: P) => (
  <svg {...base(p)}><path d="M18 8.6a6 6 0 0 0-12 0c0 6-2.5 6.9-2.5 6.9h17S18 14.6 18 8.6Z" /><path d="M10 19.1a2.2 2.2 0 0 0 4 0" /></svg>
);
export const IconCompass = (p: P) => (
  <svg {...base(p)}><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" /></svg>
);
export const IconUser = (p: P) => (
  <svg {...base(p)}><circle cx="12" cy="8" r="3.4" /><path d="M5.2 20c.7-3.7 3.2-5.6 6.8-5.6s6.1 1.9 6.8 5.6" /></svg>
);
export const IconBolt = (p: P) => (
  <svg {...base(p)} fill="currentColor" stroke="none"><path d="M13.2 2.5 5.4 13h5.1l-1 8.5 8.2-11.2h-5.4l.9-7.8Z" /></svg>
);
export const IconHeart = (p: P) => (
  <svg {...base(p)}><path d="M20.4 5.7a5.2 5.2 0 0 0-7.4 0L12 6.8l-1.1-1.1a5.2 5.2 0 0 0-7.3 7.4L12 21l8.4-7.9a5.2 5.2 0 0 0 0-7.4Z" /></svg>
);
export const IconRocket = (p: P) => (
  <svg {...base(p)}><path d="M14 5.2c2.8-2.8 5.9-2.3 5.9-2.3s.5 3.1-2.3 5.9l-5.2 5.2-3.6-3.6L14 5.2Z" /><path d="m9.1 10.1-3.2.3-1.5 2.2 3.6.7M13.9 14.9l-.3 3.2-2.2 1.5-.7-3.6M7 17l-2 2M5.8 13.9l-1.4 1.4" /></svg>
);
export const IconGrid = (p: P) => (
  <svg {...base(p)}><rect x="4" y="4" width="6" height="6" rx="1.2" /><rect x="14" y="4" width="6" height="6" rx="1.2" /><rect x="4" y="14" width="6" height="6" rx="1.2" /><rect x="14" y="14" width="6" height="6" rx="1.2" /></svg>
);
export const IconKids = (p: P) => (
  <svg {...base(p)}><circle cx="12" cy="13" r="6.3" /><path d="M8 8.2 6.2 5.7 9.4 7M16 8.2l1.8-2.5L14.6 7M9.6 12h.01M14.4 12h.01M9.5 15c1.6 1.2 3.4 1.2 5 0" /></svg>
);
export const IconDiamond = (p: P) => (
  <svg {...base(p)}><path d="m3 9 4-5h10l4 5-9 11L3 9Z" /><path d="M3 9h18M8 4l4 16 4-16" /></svg>
);
export const IconFlame = (p: P) => (
  <svg {...base(p)} fill="currentColor" stroke="none"><path d="M12.2 2.5c.6 3.4-2.5 4.9-2.5 7.8 0 1.6 1 2.7 2.4 2.7 1.8 0 2.8-1.5 2.4-3.7 2.8 2.2 4.6 4.8 4.6 7.2A7.1 7.1 0 0 1 5 16.5c0-4.4 4.2-7.6 7.2-14Z" /></svg>
);
