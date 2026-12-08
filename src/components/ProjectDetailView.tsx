import React from 'react';
import { ArrowLeft, Plus, Settings, Star, Trash2 } from 'lucide-react';
import { Project, TeamMember } from '../types';
import { EditableText } from './EditableText';
import { ImageFrame } from './ImageFrame';
import { VideoEmbedPlayer } from './VideoEmbedPlayer';
import { parseVideoUrl } from '../utils/videoEmbed';
import { generateId } from '../utils/storage';

interface ProjectDetailViewProps {
  project: Project;
  team: TeamMember[];
  editMode: boolean;
  onBack: () => void;
  onEditSettings: () => void;
  onUpdateProject: (updated: Project) => void;
  onGoToTeam: () => void;
}

export const ProjectDetailView: React.FC<ProjectDetailViewProps> = ({
  project,
  team,
  editMode,
  onBack,
  onEditSettings,
  onUpdateProject,
  onGoToTeam,
}) => {
  const assignedTeam = team.filter((m) => project.teamMemberIds.includes(m.id));

  const updateField = <K extends keyof Project>(field: K, value: Project[K]) => {
    onUpdateProject({ ...project, [field]: value });
  };

  const updateGalleryImage = (imageId: string, url: string) => {
    onUpdateProject({
      ...project,
      galleryImages: project.galleryImages.map((img) =>
        img.id === imageId ? { ...img, url } : img
      ),
    });
  };

  const updateGalleryCaption = (imageId: string, caption: string) => {
    onUpdateProject({
      ...project,
      galleryImages: project.galleryImages.map((img) =>
        img.id === imageId ? { ...img, caption } : img
      ),
    });
  };

  const addGallerySlot = () => {
    const num = String(project.galleryImages.length + 2).padStart(2, '0');
    onUpdateProject({
      ...project,
      galleryImages: [
        ...project.galleryImages,
        { id: generateId('img'), url: '', caption: `Ảnh ${num}` },
      ],
    });
  };

  const removeGallerySlot = (imageId: string) => {
    onUpdateProject({
      ...project,
      galleryImages: project.galleryImages.filter((img) => img.id !== imageId),
    });
  };

  return (
    <article>
      <div className="project-detail-back">
        <button type="button" className="btn" onClick={onBack}>
          <ArrowLeft size={15} /> Quay lại danh mục dự án
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {project.isFeatured && (
            <span className="badge-featured">
              <Star size={11} fill="#fff" /> Dự án nổi bật
            </span>
          )}
          {editMode && (
            <button type="button" className="btn btn-accent" onClick={onEditSettings}>
              <Settings size={14} /> Cài đặt dự án &amp; chọn nhân sự
            </button>
          )}
        </div>
      </div>

      <h1 className="project-detail-title">
        Hồ sơ dự án —{' '}
        <EditableText
          value={project.title}
          onChange={(v) => updateField('title', v)}
          editMode={editMode}
        />
      </h1>

      <div className="eyebrow">
        <EditableText
          value={project.brand}
          onChange={(v) => updateField('brand', v.toUpperCase())}
          editMode={editMode}
        />
        <span>·</span>
        <EditableText
          value={project.shootCategory}
          onChange={(v) => updateField('shootCategory', v.toUpperCase())}
          editMode={editMode}
        />
      </div>

      <ImageFrame
        src={project.coverImage}
        alt={project.title}
        placeholderLabel="Ảnh chính của dự án"
        className="project-detail-hero"
        editMode={editMode}
        onChangeImage={(url) => updateField('coverImage', url)}
      />

      {parseVideoUrl(project.videoUrl) && (
        <section style={{ marginBottom: '36px' }}>
          <div style={{ marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="eyebrow">Phim dự án · Tự động phát</span>
          </div>
          <VideoEmbedPlayer
            url={project.videoUrl}
            title={`Phim dự án — ${project.title}`}
            className="project-detail-video"
          />
        </section>
      )}

      <div className="project-detail-info-grid">
        <table className="spec-table">
          <tbody>
            <tr>
              <th>Khách hàng</th>
              <td>
                <EditableText
                  value={project.client}
                  onChange={(v) => updateField('client', v)}
                  editMode={editMode}
                />
              </td>
            </tr>
            <tr>
              <th>Loại xe</th>
              <td>
                <EditableText
                  value={project.vehicleType}
                  onChange={(v) => updateField('vehicleType', v)}
                  editMode={editMode}
                />
              </td>
            </tr>
            <tr>
              <th>Kiểu chụp</th>
              <td>
                <EditableText
                  value={project.shootStyle}
                  onChange={(v) => updateField('shootStyle', v)}
                  editMode={editMode}
                />
              </td>
            </tr>
            <tr>
              <th>Sản phẩm giao</th>
              <td>
                <EditableText
                  value={project.deliverables}
                  onChange={(v) => updateField('deliverables', v)}
                  editMode={editMode}
                />
              </td>
            </tr>
            <tr>
              <th>Năm</th>
              <td>
                <EditableText
                  value={project.year}
                  onChange={(v) => updateField('year', v)}
                  editMode={editMode}
                />
              </td>
            </tr>
            <tr>
              <th>Nhân sự thực hiện</th>
              <td>
                {assignedTeam.length > 0 ? (
                  <div className="assigned-staff-list">
                    {assignedTeam.map((member) => (
                      <button
                        key={member.id}
                        type="button"
                        className="staff-chip"
                        style={{ cursor: 'pointer' }}
                        onClick={onGoToTeam}
                        title="Xem trong trang Đội ngũ"
                      >
                        <span>{member.name}</span>
                        <span className="staff-chip-role">· {member.role}</span>
                      </button>
                    ))}
                    {editMode && (
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={onEditSettings}
                      >
                        Đổi nhân sự
                      </button>
                    )}
                  </div>
                ) : (
                  <span style={{ color: 'var(--ink-muted)', fontSize: '13.5px' }}>
                    Chưa gắn nhân sự.{' '}
                    {editMode && (
                      <button
                        type="button"
                        className="btn btn-sm"
                        style={{ marginLeft: '6px' }}
                        onClick={onEditSettings}
                      >
                        Chọn nhân sự
                      </button>
                    )}
                  </span>
                )}
              </td>
            </tr>
          </tbody>
        </table>

        {/* Testimonial */}
        {(project.quote || editMode) && (
          <blockquote className="testimonial-block">
            <p className="testimonial-quote">
              “
              <EditableText
                value={project.quote}
                onChange={(v) => updateField('quote', v)}
                editMode={editMode}
                multiline
                placeholder="Thêm trích dẫn nhận xét khách hàng..."
              />
              ”
            </p>
            <p className="testimonial-author">
              —{' '}
              <EditableText
                value={project.quoteAuthor}
                onChange={(v) => updateField('quoteAuthor', v)}
                editMode={editMode}
                placeholder="Chức danh, Khách hàng"
              />
            </p>
          </blockquote>
        )}
      </div>

      {/* Gallery */}
      <div style={{ marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="eyebrow">Bộ ảnh dự án</span>
        {editMode && (
          <button type="button" className="btn btn-sm" onClick={addGallerySlot}>
            <Plus size={13} /> Thêm khung ảnh
          </button>
        )}
      </div>

      <div className="gallery-grid">
        {project.galleryImages.map((img) => (
          <div key={img.id} className="gallery-item">
            <ImageFrame
              src={img.url}
              alt={img.caption}
              placeholderLabel={img.caption || 'Ảnh dự án'}
              className="gallery-item-frame"
              editMode={editMode}
              onChangeImage={(url) => updateGalleryImage(img.id, url)}
            />
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '6px',
                marginTop: '6px',
              }}
            >
              <EditableText
                value={img.caption}
                onChange={(v) => updateGalleryCaption(img.id, v)}
                editMode={editMode}
                className="gallery-item-caption"
              />
              {editMode && (
                <button
                  type="button"
                  className="btn btn-sm btn-danger"
                  style={{ padding: '2px 6px' }}
                  onClick={() => removeGallerySlot(img.id)}
                  title="Xóa khung ảnh"
                >
                  <Trash2 size={12} />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </article>
  );
};
