import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Plus,
  Star,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { MAX_FEATURED_PROJECTS, Project, TeamMember } from '../types';
import { generateId, uploadPortfolioImage } from '../utils/storage';
import { parseVideoUrl } from '../utils/videoEmbed';

interface ProjectEditorModalProps {
  project: Project;
  isNew: boolean;
  team: TeamMember[];
  currentFeaturedCount: number;
  onSave: (updated: Project) => void;
  onDelete?: (projectId: string) => void;
  onClose: () => void;
}

export const ProjectEditorModal: React.FC<ProjectEditorModalProps> = ({
  project,
  isNew,
  team,
  currentFeaturedCount,
  onSave,
  onDelete,
  onClose,
}) => {
  const [draft, setDraft] = useState<Project>(() => structuredClone(project));
  const [staffDropdownOpen, setStaffDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setStaffDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const canEnableFeatured =
    draft.isFeatured || currentFeaturedCount < MAX_FEATURED_PROJECTS;

  const toggleStaffMember = (memberId: string) => {
    setDraft((prev) => {
      const exists = prev.teamMemberIds.includes(memberId);
      return {
        ...prev,
        teamMemberIds: exists
          ? prev.teamMemberIds.filter((id) => id !== memberId)
          : [...prev.teamMemberIds, memberId],
      };
    });
  };

  const selectedMembers = team.filter((m) => draft.teamMemberIds.includes(m.id));

  const handleCoverUpload = async (file: File) => {
    const url = await uploadPortfolioImage(file);
    setDraft((prev) => ({ ...prev, coverImage: url }));
  };

  const handleGalleryUpload = async (imageId: string, file: File) => {
    const url = await uploadPortfolioImage(file);
    setDraft((prev) => ({
      ...prev,
      galleryImages: prev.galleryImages.map((img) =>
        img.id === imageId ? { ...img, url } : img
      ),
    }));
  };

  const addGallerySlot = () => {
    const nextNum = String(draft.galleryImages.length + 2).padStart(2, '0');
    setDraft((prev) => ({
      ...prev,
      galleryImages: [
        ...prev.galleryImages,
        { id: generateId('img'), url: '', caption: `Ảnh ${nextNum}` },
      ],
    }));
  };

  const removeGallerySlot = (imageId: string) => {
    setDraft((prev) => ({
      ...prev,
      galleryImages: prev.galleryImages.filter((img) => img.id !== imageId),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.title.trim()) return;
    onSave({
      ...draft,
      title: draft.title.trim(),
      featuredTitle: draft.featuredTitle.trim() || draft.title.trim(),
      brand: draft.brand.trim().toUpperCase(),
      shootCategory: draft.shootCategory.trim().toUpperCase(),
    });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">
            {isNew ? 'Thêm dự án mới' : `Cài đặt dự án — ${project.title}`}
          </h2>
          <button type="button" className="btn btn-icon" onClick={onClose} aria-label="Đóng">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'contents' }}>
          <div className="modal-body">
            {/* Featured Toggle Banner */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                padding: '12px 14px',
                borderRadius: '6px',
                border: '1px solid var(--border)',
                background: draft.isFeatured ? 'var(--accent-soft)' : 'var(--bg-subtle)',
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: '13.5px',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <Star
                    size={15}
                    fill={draft.isFeatured ? 'var(--accent)' : 'none'}
                    color="var(--accent)"
                  />
                  Hiển thị trong Dự án nổi bật ({currentFeaturedCount + (draft.isFeatured && !project.isFeatured ? 1 : !draft.isFeatured && project.isFeatured ? -1 : 0)}/{MAX_FEATURED_PROJECTS})
                </div>
                <div style={{ fontSize: '12px', color: 'var(--ink-muted)', marginTop: '2px' }}>
                  {canEnableFeatured
                    ? 'Dự án nổi bật sẽ chạy ngang lần lượt ở đầu trang chủ (tối đa 4 dự án).'
                    : `Đã chọn đủ tối đa ${MAX_FEATURED_PROJECTS} dự án nổi bật. Hãy bỏ chọn 1 dự án khác trước.`}
                </div>
              </div>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: canEnableFeatured ? 'pointer' : 'not-allowed' }}>
                <input
                  type="checkbox"
                  checked={draft.isFeatured}
                  disabled={!canEnableFeatured}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      isFeatured: e.target.checked,
                      featuredOrder: e.target.checked ? prev.featuredOrder : 99,
                    }))
                  }
                />
                <span style={{ fontSize: '13px', fontWeight: 500 }}>Nổi bật</span>
              </label>
            </div>

            {/* Staff Dropdown Selector */}
            <div className="form-field full" ref={dropdownRef}>
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Users size={14} /> Nhân sự thực hiện dự án (chọn từ danh sách đội ngũ)
              </label>

              <div className="staff-dropdown">
                <button
                  type="button"
                  className={`staff-dropdown-trigger ${staffDropdownOpen ? 'open' : ''}`}
                  onClick={() => setStaffDropdownOpen((v) => !v)}
                >
                  <span style={{ fontSize: '13.5px', color: selectedMembers.length ? 'var(--ink)' : 'var(--ink-muted)' }}>
                    {selectedMembers.length > 0
                      ? `Đã chọn ${selectedMembers.length} nhân sự: ${selectedMembers
                          .map((m) => m.name)
                          .join(', ')}`
                      : 'Chọn nhân sự tham gia dự án...'}
                  </span>
                  <ChevronDown
                    size={16}
                    style={{
                      flexShrink: 0,
                      transform: staffDropdownOpen ? 'rotate(180deg)' : 'none',
                      transition: 'transform 0.16s ease',
                    }}
                  />
                </button>

                {staffDropdownOpen && (
                  <div className="staff-dropdown-menu" role="listbox" aria-multiselectable="true">
                    {team.length === 0 ? (
                      <div style={{ padding: '10px', fontSize: '13px', color: 'var(--ink-muted)' }}>
                        Chưa có nhân sự nào trong trang Đội ngũ.
                      </div>
                    ) : (
                      team.map((member, index) => {
                        const isSelected = draft.teamMemberIds.includes(member.id);
                        return (
                          <button
                            key={member.id}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            className={`staff-dropdown-option ${isSelected ? 'selected' : ''}`}
                            onClick={() => toggleStaffMember(member.id)}
                          >
                            <div className="staff-option-info">
                              <span className="staff-option-name">
                                {String(index + 1).padStart(2, '0')}. {member.name}
                              </span>
                              <span className="staff-option-role">{member.role}</span>
                            </div>
                            {isSelected && <Check size={16} color="var(--accent)" />}
                          </button>
                        );
                      })
                    )}
                  </div>
                )}
              </div>

              {selectedMembers.length > 0 && (
                <div className="assigned-staff-list" style={{ marginTop: '8px' }}>
                  {selectedMembers.map((member) => (
                    <span key={member.id} className="staff-chip">
                      <span>{member.name}</span>
                      <span className="staff-chip-role">({member.role})</span>
                      <button
                        type="button"
                        onClick={() => toggleStaffMember(member.id)}
                        style={{
                          border: 0,
                          background: 'transparent',
                          cursor: 'pointer',
                          padding: 0,
                          display: 'inline-flex',
                          color: 'var(--ink-muted)',
                        }}
                        aria-label={`Bỏ chọn ${member.name}`}
                      >
                        <X size={13} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Basic Metadata */}
            <div className="form-grid">
              <div className="form-field">
                <label className="form-label">Tên dự án *</label>
                <input
                  className="form-input"
                  required
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  placeholder="VD: Porsche 911 Carrera"
                />
              </div>

              <div className="form-field">
                <label className="form-label">Tiêu đề hiển thị ở Dự án nổi bật</label>
                <input
                  className="form-input"
                  value={draft.featuredTitle}
                  onChange={(e) => setDraft({ ...draft, featuredTitle: e.target.value })}
                  placeholder="VD: Porsche 911 Carrera — buổi chụp đêm phố cổ"
                />
              </div>

              <div className="form-field">
                <label className="form-label">Hãng xe</label>
                <input
                  className="form-input"
                  value={draft.brand}
                  onChange={(e) => setDraft({ ...draft, brand: e.target.value })}
                  placeholder="VD: PORSCHE"
                />
              </div>

              <div className="form-field">
                <label className="form-label">Danh mục / Bối cảnh</label>
                <input
                  className="form-input"
                  value={draft.shootCategory}
                  onChange={(e) => setDraft({ ...draft, shootCategory: e.target.value })}
                  placeholder="VD: NGOẠI CẢNH BAN ĐÊM"
                />
              </div>

              <div className="form-field">
                <label className="form-label">Khách hàng</label>
                <input
                  className="form-input"
                  value={draft.client}
                  onChange={(e) => setDraft({ ...draft, client: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label className="form-label">Loại xe</label>
                <input
                  className="form-input"
                  value={draft.vehicleType}
                  onChange={(e) => setDraft({ ...draft, vehicleType: e.target.value })}
                  placeholder="VD: Ô tô / Mô tô"
                />
              </div>

              <div className="form-field">
                <label className="form-label">Kiểu chụp</label>
                <input
                  className="form-input"
                  value={draft.shootStyle}
                  onChange={(e) => setDraft({ ...draft, shootStyle: e.target.value })}
                  placeholder="VD: Ban đêm / Studio / Ngoại cảnh"
                />
              </div>

              <div className="form-field">
                <label className="form-label">Sản phẩm giao</label>
                <input
                  className="form-input"
                  value={draft.deliverables}
                  onChange={(e) => setDraft({ ...draft, deliverables: e.target.value })}
                  placeholder="VD: 32 ảnh + phim 60s"
                />
              </div>

              <div className="form-field">
                <label className="form-label">Năm</label>
                <input
                  className="form-input"
                  value={draft.year}
                  onChange={(e) => setDraft({ ...draft, year: e.target.value })}
                  placeholder="VD: 2026"
                />
              </div>

              <div className="form-field">
                <label className="form-label">Dòng thời gian nổi bật</label>
                <input
                  className="form-input"
                  value={draft.featuredDateLabel}
                  onChange={(e) => setDraft({ ...draft, featuredDateLabel: e.target.value })}
                  placeholder="VD: Ảnh tĩnh + phim · Tháng 3, 2026."
                />
              </div>

              <div className="form-field full">
                <label className="form-label">Mô tả ngắn (trong danh mục dự án)</label>
                <textarea
                  className="form-textarea"
                  value={draft.shortDescription}
                  onChange={(e) => setDraft({ ...draft, shortDescription: e.target.value })}
                />
              </div>

              <div className="form-field full">
                <label className="form-label">Mô tả chi tiết (hiển thị khi là Dự án nổi bật)</label>
                <textarea
                  className="form-textarea"
                  value={draft.featuredDescription}
                  onChange={(e) => setDraft({ ...draft, featuredDescription: e.target.value })}
                />
              </div>

              {/* Cover image */}
              <div className="form-field full">
                <label className="form-label">Ảnh bìa / Ảnh chính dự án</label>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                  <input
                    className="form-input"
                    style={{ flex: 1, minWidth: '220px' }}
                    value={draft.coverImage.startsWith('data:') ? '(Ảnh đã tải lên từ máy)' : draft.coverImage}
                    onChange={(e) => setDraft({ ...draft, coverImage: e.target.value })}
                    placeholder="Dán URL ảnh hoặc nhấn Tải ảnh lên..."
                  />
                  <label className="btn btn-sm">
                    <Upload size={13} /> Tải ảnh
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void handleCoverUpload(f);
                        e.target.value = '';
                      }}
                    />
                  </label>
                  {draft.coverImage && (
                    <button
                      type="button"
                      className="btn btn-sm btn-danger"
                      onClick={() => setDraft({ ...draft, coverImage: '' })}
                    >
                      Xóa ảnh
                    </button>
                  )}
                </div>
              </div>

              {/* Embedded Autoplay Video */}
              <div className="form-field full">
                <label className="form-label">
                  Video nhúng tự động phát (YouTube / Vimeo / Google Drive / link .mp4 — không tốn dung lượng)
                </label>
                <input
                  className="form-input"
                  value={draft.videoUrl || ''}
                  onChange={(e) => setDraft({ ...draft, videoUrl: e.target.value })}
                  placeholder="VD: https://www.youtube.com/watch?v=... hoặc https://vimeo.com/..."
                />
                {draft.videoUrl?.trim() && (
                  <div style={{ fontSize: '12px', color: 'var(--accent)', marginTop: '2px' }}>
                    {parseVideoUrl(draft.videoUrl)
                      ? `✓ Đã nhận diện: ${parseVideoUrl(draft.videoUrl)!.provider} (tự động phát & lặp lại không tiếng)`
                      : 'Link chưa đúng định dạng URL hợp lệ.'}
                  </div>
                )}
              </div>

              {/* Gallery images */}
              <div className="form-field full">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <label className="form-label">Thư viện ảnh phụ ({draft.galleryImages.length})</label>
                  <button type="button" className="btn btn-sm" onClick={addGallerySlot}>
                    <Plus size={13} /> Thêm khung ảnh
                  </button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '6px' }}>
                  {draft.galleryImages.map((img) => (
                    <div
                      key={img.id}
                      style={{
                        display: 'flex',
                        gap: '8px',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        padding: '8px',
                        border: '1px solid var(--border)',
                        borderRadius: '6px',
                      }}
                    >
                      <input
                        className="form-input"
                        style={{ width: '120px' }}
                        value={img.caption}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            galleryImages: prev.galleryImages.map((g) =>
                              g.id === img.id ? { ...g, caption: e.target.value } : g
                            ),
                          }))
                        }
                        placeholder="Chú thích"
                      />
                      <input
                        className="form-input"
                        style={{ flex: 1, minWidth: '160px' }}
                        value={img.url.startsWith('data:') ? '(Ảnh đã tải lên)' : img.url}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            galleryImages: prev.galleryImages.map((g) =>
                              g.id === img.id ? { ...g, url: e.target.value } : g
                            ),
                          }))
                        }
                        placeholder="URL ảnh hoặc tải từ máy"
                      />
                      <label className="btn btn-sm">
                        <Upload size={12} /> Tải
                        <input
                          type="file"
                          accept="image/*"
                          style={{ display: 'none' }}
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) void handleGalleryUpload(img.id, f);
                            e.target.value = '';
                          }}
                        />
                      </label>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        onClick={() => removeGallerySlot(img.id)}
                        aria-label="Xóa ảnh"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Client Quote */}
              <div className="form-field full">
                <label className="form-label">Nhận xét khách hàng (Trích dẫn)</label>
                <textarea
                  className="form-textarea"
                  value={draft.quote}
                  onChange={(e) => setDraft({ ...draft, quote: e.target.value })}
                  placeholder="VD: Ảnh giao đúng hẹn, màu xe chuẩn với thực tế..."
                />
              </div>

              <div className="form-field full">
                <label className="form-label">Người trích dẫn</label>
                <input
                  className="form-input"
                  value={draft.quoteAuthor}
                  onChange={(e) => setDraft({ ...draft, quoteAuthor: e.target.value })}
                  placeholder="VD: Giám đốc marketing, Auto Prestige Hà Nội"
                />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <div>
              {!isNew && onDelete && (
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => {
                    if (window.confirm(`Xóa dự án "${project.title}"?`)) {
                      onDelete(project.id);
                    }
                  }}
                >
                  <Trash2 size={14} /> Xóa dự án
                </button>
              )}
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button type="button" className="btn" onClick={onClose}>
                Hủy
              </button>
              <button type="submit" className="btn btn-primary">
                {isNew ? 'Tạo dự án' : 'Lưu thay đổi'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
