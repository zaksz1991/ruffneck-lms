export type LessonVideoSource =
  | { kind: "youtube"; src: string }
  | { kind: "vimeo"; src: string }
  | { kind: "file"; src: string }
  | { kind: "external"; src: string }
  | { kind: "invalid"; src: null };

const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
  "youtu.be",
  "www.youtu.be",
]);

const VIMEO_HOSTS = new Set([
  "vimeo.com",
  "www.vimeo.com",
  "player.vimeo.com",
]);

const VIDEO_FILE_EXTENSIONS = /\.(mp4|m4v|webm|ogv|ogg)$/i;
const YOUTUBE_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

function safeHttpsUrl(input: string): URL | null {
  try {
    const url = new URL(input);

    if (
      (url.protocol !== "https:" && url.protocol !== "http:") ||
      !url.hostname ||
      url.username ||
      url.password
    ) {
      return null;
    }

    // Upgrade known video-provider links to HTTPS. Reject insecure links to
    // arbitrary hosts rather than creating mixed-content embeds.
    if (url.protocol === "http:") {
      const host = url.hostname.toLowerCase();
      if (!YOUTUBE_HOSTS.has(host) && !VIMEO_HOSTS.has(host)) {
        return null;
      }
      url.protocol = "https:";
    }

    return url;
  } catch {
    return null;
  }
}

function getYouTubeId(url: URL): string | null {
  const host = url.hostname.toLowerCase();
  let candidate: string | null = null;

  if (host === "youtu.be" || host === "www.youtu.be") {
    candidate = url.pathname.split("/").filter(Boolean)[0] ?? null;
  } else {
    candidate = url.searchParams.get("v");

    if (!candidate) {
      const segments = url.pathname.split("/").filter(Boolean);
      const markerIndex = segments.findIndex((segment) =>
        ["embed", "shorts", "live", "v"].includes(segment.toLowerCase())
      );
      if (markerIndex >= 0) {
        candidate = segments[markerIndex + 1] ?? null;
      }
    }
  }

  return candidate && YOUTUBE_ID_PATTERN.test(candidate)
    ? candidate
    : null;
}

function getVimeoDetails(url: URL): { id: string; hash: string | null } | null {
  const segments = url.pathname.split("/").filter(Boolean);
  const idIndex = segments.findIndex((segment) => /^\d+$/.test(segment));
  if (idIndex < 0) return null;

  const id = segments[idIndex];
  const pathHash = segments[idIndex + 1] ?? null;
  const queryHash = url.searchParams.get("h");
  const hashCandidate = queryHash || pathHash;
  const hash = hashCandidate && /^[A-Za-z0-9]+$/.test(hashCandidate)
    ? hashCandidate
    : null;

  return { id, hash };
}

/**
 * Converts supported lesson video URLs into safe player URLs.
 * Unknown HTTPS providers are returned as external links instead of being
 * embedded in an unrestricted iframe.
 */
export function parseLessonVideoSource(input: string | null | undefined): LessonVideoSource {
  if (!input?.trim()) {
    return { kind: "invalid", src: null };
  }

  const url = safeHttpsUrl(input.trim());
  if (!url) {
    return { kind: "invalid", src: null };
  }

  const host = url.hostname.toLowerCase();

  if (YOUTUBE_HOSTS.has(host)) {
    const id = getYouTubeId(url);
    return id
      ? {
          kind: "youtube",
          src: `https://www.youtube-nocookie.com/embed/${id}?rel=0`,
        }
      : { kind: "invalid", src: null };
  }

  if (VIMEO_HOSTS.has(host)) {
    const details = getVimeoDetails(url);
    if (!details) return { kind: "invalid", src: null };

    const embedUrl = new URL(`https://player.vimeo.com/video/${details.id}`);
    embedUrl.searchParams.set("dnt", "1");
    if (details.hash) embedUrl.searchParams.set("h", details.hash);

    return { kind: "vimeo", src: embedUrl.toString() };
  }

  if (VIDEO_FILE_EXTENSIONS.test(url.pathname)) {
    return { kind: "file", src: url.toString() };
  }

  return { kind: "external", src: url.toString() };
}
