import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Settings,
  Star,
} from 'lucide-react';
import { MAX_FEATURED_PROJECTS, Project } from '../types';
import { EditableText } from './EditableText';
import { ImageFrame } from './ImageFrame';
import { VideoEmbedPlayer } from './VideoEmbedPlayer';
import { parseVideoUrl } from '../utils/videoEmbed';

interface FeaturedCarouselProps {
  sectionLabel: string;
  onChangeSectionLabel: (next: string) => void;
  featuredProjects: Project[];
  editMode: boolean;
  onOpenProject: (projectId: string) => void;
  onEditProject: (project: Project) => void;
  onUpdateProjectImage: (projectId: string, nextUrl: string) => void;
  onOpenFeaturedManager: () => void;
}

export const FeaturedCarousel: React.FC<FeaturedCarouselProps> = ({
  sectionLabel,
  onChangeSectionLabel,
  featuredProjects,
  editMode,
  onOpenProject,
  onEditProject,
  onUpdateProjectImage,
  onOpenFeaturedManager,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const count = featuredProjects.length;

  useEffect(() => {
    if (activeIndex >= count && count > 0) {
      setActiveIndex(count - 1);
    }
  }, [count, activeIndex]);

  useEffect(() => {
    if (!autoPlay || paused || count <= 1 || editMode) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [autoPlay, paused, count, editMode]);

  const goPrev = () => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev - 1 + count) % count);
  };

  const goNext = () => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev + 1) % count);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    setPaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    setPaused(false);
    if (touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) {
        goNext();
      } else {
        goPrev();
      }
    }
  };

  if (count === 0) {
    return (
      <section className="featured-section">
        <div className="featured-topbar">
          <EditableText
            value={sectionLabel}
            onChange={onChangeSectionLabel}
            editMode={editMode}
            className="eyebrow"
          />
          {editMode && (
            <button
              type="button"
              className="btn btn-sm btn-accent"
              onClick={onOpenFeaturedManager}
            >
              <Star size={13} /> Chọn dự án nổi bật (0/{MAX_FEATURED_PROJECTS})
            </button>
          )}
        </div>
        <div
          style={{
            border: '1px dashed var(--border)',
            padding: '48px 24px',
            textAlign: 'center',
            color: 'var(--ink-muted)',
            borderRadius: '6px',
          }}
        >
          Chưa có dự án nổi bật nào được chọn. Vào Trang quản trị để chọn tối đa{' '}
          {MAX_FEATURED_PROJECTS} dự án nổi bật.
        </div>
      </section>
    );
  }

  return (
    <section
      className="featured-section"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label="Dự án nổi bật"
    >
      <div className="featured-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <EditableText
            value={sectionLabel}
            onChange={onChangeSectionLabel}
            editMode={editMode}
            className="eyebrow"
          />
          <span className="featured-counter">
            {String(activeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
          </span>
        </div>

        <div className="featured-controls">
          {editMode && (
            <button
              type="button"
              className="btn btn-sm btn-accent"
              onClick={onOpenFeaturedManager}
            >
              <Star size={13} /> Chọn dự án nổi bật ({count}/{MAX_FEATURED_PROJECTS})
            </button>
          )}

          {count > 1 && (
            <>
              <button
                type="button"
                className="btn btn-icon"
                title={autoPlay ? 'Tạm dừng tự động chuyển' : 'Tự động chuyển ngang'}
                onClick={() => setAutoPlay((v) => !v)}
              >
                {autoPlay ? <Pause size={14} /> : <Play size={14} />}
              </button>
              <button
                type="button"
                className="btn btn-icon"
                aria-label="Dự án nổi bật trước"
                onClick={goPrev}
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                className="btn btn-icon"
                aria-label="Dự án nổi bật tiếp theo"
                onClick={goNext}
              >
                <ChevronRight size={16} />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Horizontal Sliding Viewport: 16:9 split on wide desktop, stacked on tablet, touch-swipe 4:3 on mobile */}
      <div
        className="carousel-viewport"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className="carousel-track"
          style={{ transform: `translateX(-${activeIndex * 100}%)` }}
        >
          {featuredProjects.map((project, idx) => {
            const hasVideo = Boolean(parseVideoUrl(project.videoUrl));
            const isCurrent = idx === activeIndex;

            return (
            <article key={project.id} className="carousel-slide">
              <div className="featured-slide-layout">
                {hasVideo && isCurrent ? (
                  <VideoEmbedPlayer
                    url={project.videoUrl}
                    title={project.featuredTitle || project.title}
                    className="featured-image-wrap"
                    active={isCurrent}
                  />
                ) : (
                  <ImageFrame
                    src={project.coverImage}
                    alt={project.featuredTitle || project.title}
                    placeholderLabel="Ảnh bìa dự án nổi bật"
                    className="featured-image-wrap"
                    editMode={editMode}
                    onChangeImage={(url) => onUpdateProjectImage(project.id, url)}
                    onClick={() => onOpenProject(project.id)}
                  />
                )}

                <div className="featured-content">
                  <span className="eyebrow">
                    {sectionLabel} · {project.brand} · {project.shootCategory}
                  </span>

                  <div className="featured-title-row">
                    <h2
                      className="featured-title"
                      onClick={() => onOpenProject(project.id)}
                    >
                      {project.featuredTitle || project.title}
                    </h2>

                    {editMode && (
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => onEditProject(project)}
                      >
                        <Settings size={13} /> Cài đặt dự án
                      </button>
                    )}
                  </div>

                  <p className="featured-desc">
                    {project.featuredDescription || project.shortDescription}
                  </p>

                  <p className="featured-meta">
                    Khách hàng: {project.client} ·{' '}
                    {project.featuredDateLabel || `${project.deliverables} · ${project.year}`}
                  </p>

                  <div className="featured-cta-row">
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => onOpenProject(project.id)}
                    >
                      Xem hồ sơ dự án →
                    </button>
                  </div>
                </div>
              </div>
            </article>
            );
          })}
        </div>
      </div>

      {/* Desktop/Tablet Named Sequential Strip */}
      {count > 1 && (
        <>
          <div className="carousel-indicators" role="tablist" aria-label="Chọn dự án nổi bật">
            {featuredProjects.map((proj, idx) => (
              <button
                key={proj.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                className={`carousel-dot-btn ${idx === activeIndex ? 'active' : ''}`}
                onClick={() => setActiveIndex(idx)}
              >
                <span className="carousel-dot-num">
                  {String(idx + 1).padStart(2, '0')} · {proj.brand}
                </span>
                <span className="carousel-dot-title">{proj.title}</span>
              </button>
            ))}
          </div>

          {/* Compact Mobile Dots + Swipe Hint */}
          <div className="carousel-mobile-dots" aria-label="Chỉ báo slide">
            <div className="mobile-dots-group">
              {featuredProjects.map((proj, idx) => (
                <button
                  key={proj.id}
                  type="button"
                  aria-label={`Slide ${idx + 1}: ${proj.title}`}
                  className={`mobile-dot ${idx === activeIndex ? 'active' : ''}`}
                  onClick={() => setActiveIndex(idx)}
                />
              ))}
            </div>
            <span className="mobile-swipe-hint">Vuốt ngang để xem</span>
          </div>
        </>
      )}
    </section>
  );
};
