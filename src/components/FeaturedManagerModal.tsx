import React from 'react';
import { ArrowDown, ArrowUp, Star, X } from 'lucide-react';
import { MAX_FEATURED_PROJECTS, Project } from '../types';

interface FeaturedManagerModalProps {
  projects: Project[];
  onToggleFeatured: (projectId: string) => void;
  onMoveFeatured: (projectId: string, direction: 'up' | 'down') => void;
  onClose: () => void;
}

export const FeaturedManagerModal: React.FC<FeaturedManagerModalProps> = ({
  projects,
  onToggleFeatured,
  onMoveFeatured,
  onClose,
}) => {
  const featured = projects
    .filter((p) => p.isFeatured)
    .sort((a, b) => a.featuredOrder - b.featuredOrder);
  const nonFeatured = projects.filter((p) => !p.isFeatured);
  const atLimit = featured.length >= MAX_FEATURED_PROJECTS;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" style={{ maxWidth: '640px' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 className="modal-title">
              Quản lý Dự án nổi bật ({featured.length}/{MAX_FEATURED_PROJECTS})
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--ink-muted)' }}>
              Chọn tối đa {MAX_FEATURED_PROJECTS} dự án và sắp xếp thứ tự chạy ngang trên trang chủ.
            </p>
          </div>
          <button type="button" className="btn btn-icon" onClick={onClose} aria-label="Đóng">
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          <div>
            <div className="eyebrow" style={{ marginBottom: '10px' }}>
              Đang hiển thị ({featured.length}/{MAX_FEATURED_PROJECTS})
            </div>
            {featured.length === 0 ? (
              <p style={{ fontSize: '13.5px', color: 'var(--ink-muted)', margin: 0 }}>
                Chưa có dự án nổi bật nào. Hãy chọn từ danh sách bên dưới.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {featured.map((proj, idx) => (
                  <div
                    key={proj.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '10px',
                      padding: '10px 12px',
                      border: '1px solid var(--accent)',
                      background: 'var(--accent-soft)',
                      borderRadius: '6px',
                    }}
                  >
                    <div>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          color: 'var(--accent)',
                          marginRight: '8px',
                        }}
                      >
                        #{idx + 1}
                      </span>
                      <strong style={{ fontFamily: 'var(--font-serif)', fontSize: '15px' }}>
                        {proj.title}
                      </strong>
                      <div style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>
                        {proj.brand} · {proj.shootCategory} · {proj.year}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <button
                        type="button"
                        className="btn btn-icon btn-sm"
                        disabled={idx === 0}
                        title="Đưa lên trước"
                        onClick={() => onMoveFeatured(proj.id, 'up')}
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-icon btn-sm"
                        disabled={idx === featured.length - 1}
                        title="Đưa xuống sau"
                        onClick={() => onMoveFeatured(proj.id, 'down')}
                      >
                        <ArrowDown size={13} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        onClick={() => onToggleFeatured(proj.id)}
                      >
                        Bỏ chọn
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <hr style={{ border: 0, borderTop: '1px solid var(--border)', margin: '4px 0' }} />

          <div>
            <div className="eyebrow" style={{ marginBottom: '10px' }}>
              Các dự án khác ({nonFeatured.length})
            </div>
            {atLimit && (
              <div
                style={{
                  fontSize: '12.5px',
                  color: 'var(--accent)',
                  marginBottom: '10px',
                  padding: '8px 10px',
                  background: 'var(--accent-soft)',
                  borderRadius: '4px',
                }}
              >
                Đã đạt giới hạn tối đa {MAX_FEATURED_PROJECTS} dự án nổi bật. Hãy bỏ chọn 1 dự án ở trên để thêm dự án mới.
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {nonFeatured.map((proj) => (
                <div
                  key={proj.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                    padding: '10px 12px',
                    border: '1px solid var(--border)',
                    borderRadius: '6px',
                  }}
                >
                  <div>
                    <strong style={{ fontFamily: 'var(--font-serif)', fontSize: '15px' }}>
                      {proj.title}
                    </strong>
                    <div style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>
                      {proj.brand} · {proj.shootCategory} · {proj.year}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm"
                    disabled={atLimit}
                    onClick={() => onToggleFeatured(proj.id)}
                  >
                    <Star size={13} /> Chọn nổi bật
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="modal-footer" style={{ justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Xong
          </button>
        </div>
      </div>
    </div>
  );
};
