import { apiPath } from "./api";

// Thin fetch client for the short-drama API (/api/drama/*). Kept apart from
// lib/api.ts because these cards are provider-native (string ids, coin-locked
// chapters) and share none of the TMDB TitleDetail shape.

export interface DramaCard {
  provider: string;
  providerName: string;
  id: string;
  title: string;
  cover?: string;
  /** /api/proxy-wrapped cover (CDNs hotlink-protect some of these). */
  coverProxy?: string;
  description?: string;
  episodes?: number;
  tags?: string[];
  language?: string;
  /** "Latest episode" line for show-style sources. */
  subtitle?: string;
  url?: string;
}

export interface DramaSection { name: string; items: DramaCard[] }

export interface DramaEpisode {
  id: string;
  index: number;
  title?: string;
  locked: boolean;
  price?: number;
  duration?: number;
}

export interface DramaPlay {
  provider: string;
  /** "vertical" (9:16 mini-series) or "horizontal" (16:9 television). */
  layout?: DramaLayout;
  status: "playable" | "locked" | "unavailable";
  /** Already rewritten through /api/proxy — except for "iframe", which is the raw player URL. */
  url?: string;
  type?: "m3u8" | "mp4" | "iframe";
  quality?: string;
  reason?: string;
}

export type DramaLayout = "vertical" | "horizontal";

export interface DramaProviderInfo { id: string; name: string; host: string; layout: DramaLayout }

async function req<T>(path: string, signal?: AbortSignal): Promise<T> {
  // Provider lists change when the server registry changes; a cached response
  // can otherwise keep a removed platform in the picker for hours.
  const res = await fetch(apiPath(path), { signal, cache: "no-store" });
  if (!res.ok) {
    let message = res.status === 502 ? "That drama source is not answering right now." : "This page could not be loaded.";
    try {
      const body = await res.json();
      if (typeof body?.error === "string" && body.error) message = body.error;
    } catch { /* non-JSON error body */ }
    throw new Error(message);
  }
  return (await res.json()) as T;
}

export const drama = {
  providers: (signal?: AbortSignal) => req<{ items: DramaProviderInfo[] }>("/drama/providers", signal),
  feed: (provider: string, signal?: AbortSignal) =>
    req<{ provider: string; providerName: string; layout: DramaLayout; items: DramaCard[]; sections: DramaSection[] }>(
      `/drama/feed?provider=${encodeURIComponent(provider)}`, signal,
    ),
  search: (q: string, provider = "", signal?: AbortSignal) =>
    req<{ items: DramaCard[]; failedProviders?: string[] }>(
      `/drama/search?q=${encodeURIComponent(q)}${provider ? `&provider=${encodeURIComponent(provider)}` : ""}`, signal,
    ),
  detail: (provider: string, id: string, signal?: AbortSignal) =>
    req<{ provider: string; providerName: string; layout: DramaLayout; item: DramaCard }>(
      `/drama/detail?provider=${encodeURIComponent(provider)}&id=${encodeURIComponent(id)}`, signal,
    ),
  episodes: (provider: string, id: string, signal?: AbortSignal) =>
    req<{ provider: string; items: DramaEpisode[] }>(
      `/drama/episodes?provider=${encodeURIComponent(provider)}&id=${encodeURIComponent(id)}`, signal,
    ),
  play: (provider: string, id: string, ep: string, signal?: AbortSignal) =>
    req<DramaPlay>(
      `/drama/play?provider=${encodeURIComponent(provider)}&id=${encodeURIComponent(id)}&ep=${encodeURIComponent(ep)}`, signal,
    ),
};

/** mm:ss for a ~90 second chapter. */
export const mmss = (seconds?: number): string => {
  if (!seconds || !Number.isFinite(seconds)) return "";
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
