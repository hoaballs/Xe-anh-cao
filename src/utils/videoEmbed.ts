export interface ParsedVideo {
  kind: 'iframe' | 'video';
  src: string;
  provider: 'YouTube' | 'Vimeo' | 'Google Drive' | 'Video trực tiếp' | 'Nhúng ngoài';
}

/**
 * Parses a pasted YouTube, Vimeo, Google Drive, or direct MP4/WebM URL
 * into an autoplay, muted, looping embed configuration (0 MB database/storage cost).
 */
export function parseVideoUrl(rawUrl?: string): ParsedVideo | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  // 1. Direct HTML5 video links (.mp4, .webm, .mov, .m4v)
  if (/\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(trimmed)) {
    return {
      kind: 'video',
      src: trimmed,
      provider: 'Video trực tiếp',
    };
  }

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^www\./, '').toLowerCase();

  // 2. YouTube (watch, youtu.be, shorts, embed)
  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtu.be') {
    let videoId = '';
    if (host === 'youtu.be') {
      videoId = url.pathname.replace(/^\//, '').split('/')[0];
    } else if (url.pathname.startsWith('/watch')) {
      videoId = url.searchParams.get('v') || '';
    } else if (url.pathname.startsWith('/shorts/')) {
      videoId = url.pathname.split('/')[2] || '';
    } else if (url.pathname.startsWith('/embed/')) {
      videoId = url.pathname.split('/')[2] || '';
    }

    if (videoId) {
      const embedSrc = `https://www.youtube.com/embed/${encodeURIComponent(
        videoId
      )}?autoplay=1&mute=1&loop=1&playlist=${encodeURIComponent(
        videoId
      )}&playsinline=1&rel=0&modestbranding=1`;
      return {
        kind: 'iframe',
        src: embedSrc,
        provider: 'YouTube',
      };
    }
  }

  // 3. Vimeo
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const match = url.pathname.match(/\/(?:video\/)?(\d+)/);
    if (match?.[1]) {
      const id = match[1];
      const embedSrc = `https://player.vimeo.com/video/${id}?autoplay=1&muted=1&loop=1&autopause=0&playsinline=1&title=0&byline=0&portrait=0`;
      return {
        kind: 'iframe',
        src: embedSrc,
        provider: 'Vimeo',
      };
    }
  }

  // 4. Google Drive
  if (host === 'drive.google.com') {
    const match = url.pathname.match(/\/file\/d\/([^/]+)/);
    if (match?.[1]) {
      return {
        kind: 'iframe',
        src: `https://drive.google.com/file/d/${match[1]}/preview`,
        provider: 'Google Drive',
      };
    }
  }

  // 5. Generic embed iframe fallback (e.g. Cloudflare Stream, Bunny, Streamable)
  return {
    kind: 'iframe',
    src: trimmed,
    provider: 'Nhúng ngoài',
  };
}
