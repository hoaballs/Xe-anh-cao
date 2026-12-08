import React from 'react';
import { parseVideoUrl } from '../utils/videoEmbed';

interface VideoEmbedPlayerProps {
  url?: string;
  title: string;
  className?: string;
  active?: boolean;
}

export const VideoEmbedPlayer: React.FC<VideoEmbedPlayerProps> = ({
  url,
  title,
  className = '',
  active = true,
}) => {
  const parsed = parseVideoUrl(url);
  if (!parsed || !active) return null;

  return (
    <div className={`video-embed-frame ${className}`}>
      {parsed.kind === 'video' ? (
        <video
          src={parsed.src}
          autoPlay
          muted
          loop
          playsInline
          controls
          aria-label={title}
        />
      ) : (
        <iframe
          src={parsed.src}
          title={title}
          allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
          allowFullScreen
          loading="lazy"
        />
      )}
    </div>
  );
};
