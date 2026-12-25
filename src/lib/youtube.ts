/**
 * Robust YouTube and video URL parser, thumbnail generator, and embed resolver.
 */

/**
 * Extracts the 11-character YouTube video ID from any valid YouTube URL format.
 * Supports:
 * - standard (https://www.youtube.com/watch?v=twCDuK8hB3g)
 * - shortlinks with query params (https://youtu.be/twCDuK8hB3g?si=br71ToYY86M8WYqg)
 * - embeds (https://www.youtube.com/embed/twCDuK8hB3g)
 * - shorts (https://www.youtube.com/shorts/twCDuK8hB3g)
 * - raw 11-character alphanumeric IDs (twCDuK8hB3g)
 */
export function extractYouTubeId(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();

  // If it's already an 11-char ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  // Regex matching all common YouTube URL formats
  const regExp = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/|youtube\.com\/shorts\/)([^"&?\/\s]{11})/i;
  const match = trimmed.match(regExp);
  if (match && match[1] && match[1].length === 11) {
    return match[1];
  }

  return null;
}

/**
 * Returns a YouTube thumbnail image URL.
 * Defaults to 'maxres' (1280x720) with fallback to 'hq' (480x360).
 */
export function getYouTubeThumbnail(videoId: string, quality: 'maxres' | 'hq' | 'default' = 'maxres'): string {
  if (!videoId) return "/himalayan-sync photo/Ama Dablam Expedition 1.jpg";
  switch (quality) {
    case 'maxres':
      return `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
    case 'hq':
      return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
    default:
      return `https://img.youtube.com/vi/${videoId}/default.jpg`;
  }
}

/**
 * Builds a clean, privacy-enhanced YouTube embed player URL.
 */
export function getYouTubeEmbedUrl(videoId: string, allowFullscreen: boolean = true, autoplay: boolean = true): string {
  const params = new URLSearchParams({
    rel: '0',
    modestbranding: '1',
    playsinline: '1',
    enablejsapi: '1',
  });

  if (autoplay) {
    params.set('autoplay', '1');
  }

  if (allowFullscreen) {
    params.set('fs', '1');
  } else {
    params.set('fs', '0');
  }

  return `https://www.youtube-nocookie.com/embed/${videoId}?${params.toString()}`;
}

/**
 * Checks if a video URL is a direct video asset (mp4, webm, local path).
 */
export function isDirectVideo(url: string | null | undefined): boolean {
  if (!url) return false;
  return /\.(mp4|webm|ogg|mov)(\?|$)/i.test(url) || url.includes("Video-Review") || url.startsWith("/himalayan-sync photo/");
}

/**
 * Resolves any video URL (YouTube, Vimeo, direct) into a playable embed or stream URL.
 */
export function resolveEmbedUrl(url: string, allowFullscreen: boolean = true): string {
  const ytId = extractYouTubeId(url);
  if (ytId) {
    return getYouTubeEmbedUrl(ytId, allowFullscreen, true);
  }

  const vimeoMatch = (url || "").match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch) {
    return `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1&title=0&byline=0&portrait=0`;
  }

  return url;
}
