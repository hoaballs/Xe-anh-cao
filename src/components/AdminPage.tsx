import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Briefcase,
  Download,
  FolderKanban,
  GripVertical,
  Image as ImageIcon,
  LogOut,
  Plus,
  RotateCcw,
  Settings,
  SlidersHorizontal,
  Star,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import {
  AdminTab,
  MAX_FEATURED_PROJECTS,
  PortfolioData,
  Project,
  ServiceItem,
  SiteSettings,
  TeamMember,
} from '../types';
import { generateId, uploadPortfolioImage } from '../utils/storage';
import { isSupabaseConfigured } from '../lib/supabase';

interface AdminPageProps {
  data: PortfolioData;
  featuredProjects: Project[];
  adminEmail: string | null;
  onLogout: (() => void) | null;
  onExitAdmin: () => void;
  onUpdateSite: (patch: Partial<SiteSettings>) => void;
  onEditProject: (project: Project) => void;
  onCreateProject: () => void;
  onDeleteProject: (projectId: string) => void;
  onReorderProjects: (nextProjects: Project[]) => void;
  onToggleFeatured: (projectId: string) => void;
  onMoveFeatured: (projectId: string, direction: 'up' | 'down') => void;
  onUpdateTeam: (nextTeam: TeamMember[]) => void;
  onUpdateServices: (nextServices: ServiceItem[]) => void;
  onImportData: (imported: PortfolioData) => void;
  onResetDefault: () => void;
  onNotify: (msg: string) => void;
}

export const AdminPage: React.FC<AdminPageProps> = ({
  data,
  featuredProjects,
  adminEmail,
  onLogout,
  onExitAdmin,
  onUpdateSite,
  onEditProject,
  onCreateProject,
  onDeleteProject,
  onReorderProjects,
  onToggleFeatured,
  onMoveFeatured,
  onUpdateTeam,
  onUpdateServices,
  onImportData,
  onResetDefault,
  onNotify,
}) => {
  const [tab, setTab] = useState<AdminTab>('projects');
  const [draggedProjectId, setDraggedProjectId] = useState<string | null>(null);
  const [dragOverProjectId, setDragOverProjectId] = useState<string | null>(null);
  const draggedProjectIdRef = useRef<string | null>(null);
  const [draggedTeamId, setDraggedTeamId] = useState<string | null>(null);
  const [dragOverTeamId, setDragOverTeamId] = useState<string | null>(null);
  const draggedTeamIdRef = useRef<string | null>(null);
  const importRef = useRef<HTMLInputElement>(null);

  const nonFeaturedProjects = data.projects.filter((p) => !p.isFeatured);
  const atFeaturedLimit = featuredProjects.length >= MAX_FEATURED_PROJECTS;

  // Project Drag & Drop handlers
  const moveProjectByIndex = (fromIndex: number, toIndex: number) => {
    if (
      fromIndex === toIndex ||
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= data.projects.length ||
      toIndex >= data.projects.length
    ) {
      return;
    }
    const next = [...data.projects];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    onReorderProjects(next);
  };

  const handleProjectDragStart = (e: React.DragEvent, id: string) => {
    draggedProjectIdRef.current = id;
    setDraggedProjectId(id);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', id);
  };

  const handleProjectDragOver = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const sourceId = draggedProjectIdRef.current || draggedProjectId;
    if (sourceId && sourceId !== targetId && dragOverProjectId !== targetId) {
      setDragOverProjectId(targetId);
    }
  };

  const handleProjectDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    const sourceId =
      draggedProjectIdRef.current || draggedProjectId || e.dataTransfer.getData('text/plain');
    draggedProjectIdRef.current = null;
    setDraggedProjectId(null);
    setDragOverProjectId(null);
    if (!sourceId || sourceId === targetId) return;

    const fromIndex = data.projects.findIndex((p) => p.id === sourceId);
    const toIndex = data.projects.findIndex((p) => p.id === targetId);
    if (fromIndex === -1 || toIndex === -1) return;

    const movedTitle = data.projects[fromIndex].title;
    moveProjectByIndex(fromIndex, toIndex);
    onNotify(
      `Đã chuyển dự án "${movedTitle}" sang vị trí ${String(toIndex + 1).padStart(2, '0')}`
    );
  };

  const handleProjectDragEnd = () => {
    draggedProjectIdRef.current = null;
    setDraggedProjectId(null);
    setDragOverProjectId(null);
  };

  // Team Drag & Drop handlers
  const moveTeamByIndex = (fromIndex: number, toIndex: number) => {
    if (
      fromIndex === toIndex ||
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= data.team.length ||
      toIndex >= data.team.length
    ) {
      return;
    }
    const next = [...data.team];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    onUpdateTeam(next);
  };

  const handleTeamDragStart = (e: React.DragEvent, id: string) => {
    draggedTeamIdRef.current = id;
    setDraggedTeamId(id);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', id);
  };

  const handleTeamDragOver = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const sourceId = draggedTeamIdRef.current || draggedTeamId;
    if (sourceId && sourceId !== targetId && dragOverTeamId !== targetId) {
      setDragOverTeamId(targetId);
    }
  };

  const handleTeamDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    const sourceId =
      draggedTeamIdRef.current || draggedTeamId || e.dataTransfer.getData('text/plain');
    draggedTeamIdRef.current = null;
    setDraggedTeamId(null);
    setDragOverTeamId(null);
    if (!sourceId || sourceId === targetId) return;

    const fromIndex = data.team.findIndex((m) => m.id === sourceId);
    const toIndex = data.team.findIndex((m) => m.id === targetId);
    if (fromIndex === -1 || toIndex === -1) return;

    const movedName = data.team[fromIndex].name;
    moveTeamByIndex(fromIndex, toIndex);
    onNotify(`Đã chuyển "${movedName}" sang vị trí ${String(toIndex + 1).padStart(2, '0')}`);
  };

  const handleTeamDragEnd = () => {
    draggedTeamIdRef.current = null;
    setDraggedTeamId(null);
    setDragOverTeamId(null);
  };

  const updateTeamMember = (id: string, patch: Partial<TeamMember>) => {
    onUpdateTeam(data.team.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  };

  const addTeamMember = () => {
    const newMember: TeamMember = {
      id: generateId('tm'),
      name: 'Thành viên mới',
      role: 'Vai trò / Chức danh',
      sinceYear: `TỪ ${new Date().getFullYear()}`,
      bio: 'Mô tả ngắn về kinh nghiệm và công việc phụ trách tại studio.',
      avatar: '',
    };
    onUpdateTeam([...data.team, newMember]);
    onNotify('Đã thêm thành viên mới vào đội ngũ');
  };

  const deleteTeamMember = (member: TeamMember) => {
    if (!window.confirm(`Xóa thành viên "${member.name}"?`)) return;
    onUpdateTeam(data.team.filter((m) => m.id !== member.id));
    onNotify(`Đã xóa ${member.name}`);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `xe-va-ong-kinh-portfolio-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result as string) as PortfolioData;
        if (!parsed.site || !Array.isArray(parsed.projects) || !Array.isArray(parsed.team)) {
          window.alert('Tệp JSON không đúng định dạng portfolio.');
          return;
        }
        onImportData(parsed);
      } catch {
        window.alert('Không thể đọc tệp JSON.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <div className="admin-topbar-title">
          <span className="admin-badge">Admin</span>
          <strong style={{ fontFamily: 'var(--font-serif)', fontSize: '18px' }}>
            Quản trị — {data.site.brandName}
          </strong>
          <span style={{ fontSize: '12px', color: '#a3a3a3' }}>
            {isSupabaseConfigured
              ? `· Online (${adminEmail || 'Supabase'})`
              : '· Chế độ cục bộ (chưa nối Supabase)'}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {onLogout && (
            <button
              type="button"
              className="btn btn-sm"
              style={{ background: 'transparent', color: '#e5e5e5', borderColor: '#444' }}
              onClick={onLogout}
            >
              <LogOut size={13} /> Đăng xuất
            </button>
          )}
          <button
            type="button"
            className="btn btn-sm"
            style={{ background: '#fff', color: '#171717', borderColor: '#fff' }}
            onClick={onExitAdmin}
          >
            <ArrowLeft size={14} /> Xem trang công khai
          </button>
        </div>
      </header>

      <div className="admin-workspace">
        {/* Sidebar */}
        <aside className="admin-sidebar" aria-label="Danh mục quản trị">
          <button
            type="button"
            className={`admin-side-btn ${tab === 'projects' ? 'active' : ''}`}
            onClick={() => setTab('projects')}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <FolderKanban size={15} /> Quản lý dự án
            </span>
            <span className="admin-side-count">{data.projects.length}</span>
          </button>

          <button
            type="button"
            className={`admin-side-btn ${tab === 'featured' ? 'active' : ''}`}
            onClick={() => setTab('featured')}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <Star size={15} /> Dự án nổi bật
            </span>
            <span className="admin-side-count">
              {featuredProjects.length}/{MAX_FEATURED_PROJECTS}
            </span>
          </button>

          <button
            type="button"
            className={`admin-side-btn ${tab === 'team' ? 'active' : ''}`}
            onClick={() => setTab('team')}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <Users size={15} /> Đội ngũ
            </span>
            <span className="admin-side-count">{data.team.length}</span>
          </button>

          <button
            type="button"
            className={`admin-side-btn ${tab === 'services' ? 'active' : ''}`}
            onClick={() => setTab('services')}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <Briefcase size={15} /> Dịch vụ &amp; liên hệ
            </span>
            <span className="admin-side-count">{data.services.length}</span>
          </button>

          <button
            type="button"
            className={`admin-side-btn ${tab === 'site' ? 'active' : ''}`}
            onClick={() => setTab('site')}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <SlidersHorizontal size={15} /> Nội dung &amp; cài đặt
            </span>
          </button>
        </aside>

        {/* Main Content */}
        <main>
          {/* TAB 1: PROJECTS */}
          {tab === 'projects' && (
            <section className="admin-card">
              <div className="admin-card-header">
                <div>
                  <h1 className="admin-card-title">Quản lý dự án ({data.projects.length})</h1>
                  <p className="admin-card-desc">
                    Thêm mới, xóa hoặc bấm <strong>Cài đặt dự án</strong> để chỉnh thông tin, tải ảnh
                    và chọn nhân sự thực hiện theo dropdown.
                  </p>
                </div>
                <button type="button" className="btn btn-primary" onClick={onCreateProject}>
                  <Plus size={14} /> Thêm dự án mới
                </button>
              </div>

              <div className="team-reorder-banner" style={{ marginBottom: '16px' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                  <GripVertical size={16} color="var(--accent)" />
                  <strong>Kéo thả sắp xếp dự án:</strong> Giữ và kéo bất kỳ dòng dự án nào lên hoặc
                  xuống vị trí mong muốn để thay đổi thứ tự hiển thị trên website.
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {data.projects.map((proj, index) => {
                  const seq = String(index + 1).padStart(2, '0');
                  const isDragging = draggedProjectId === proj.id;
                  const isDragOver = dragOverProjectId === proj.id && draggedProjectId !== proj.id;
                  const canStar = proj.isFeatured || !atFeaturedLimit;
                  const staffNames = data.team
                    .filter((m) => proj.teamMemberIds.includes(m.id))
                    .map((m) => m.name);

                  return (
                    <div
                      key={proj.id}
                      draggable
                      onDragStart={(e) => handleProjectDragStart(e, proj.id)}
                      onDragOver={(e) => handleProjectDragOver(e, proj.id)}
                      onDrop={(e) => handleProjectDrop(e, proj.id)}
                      onDragEnd={handleProjectDragEnd}
                      className={`admin-project-row draggable ${isDragging ? 'dragging' : ''} ${
                        isDragOver ? 'drag-over' : ''
                      }`}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: 0 }}>
                        <div className="admin-project-drag-col" title="Giữ và kéo để đổi vị trí">
                          <GripVertical size={16} color="var(--accent)" />
                          <span className="admin-project-seq">{seq}</span>
                        </div>
                        <div className="admin-project-thumb">
                          {proj.coverImage ? (
                            <img src={proj.coverImage} alt={proj.title} />
                          ) : (
                            <ImageIcon size={18} />
                          )}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <strong style={{ fontFamily: 'var(--font-serif)', fontSize: '16px' }}>
                              {proj.title}
                            </strong>
                            {proj.isFeatured && (
                              <span className="badge-featured">
                                <Star size={10} fill="#fff" /> Nổi bật
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: '12.5px', color: 'var(--ink-muted)', marginTop: '2px' }}>
                            {proj.brand} · {proj.shootCategory} · {proj.client} · {proj.year}
                          </div>
                          <div style={{ fontSize: '12px', color: 'var(--accent)', marginTop: '2px' }}>
                            Nhân sự ({staffNames.length}):{' '}
                            {staffNames.length > 0 ? staffNames.join(', ') : 'Chưa chọn'}
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0, flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="btn btn-icon btn-sm"
                          disabled={index === 0}
                          title="Đưa lên trên"
                          onClick={() => moveProjectByIndex(index, index - 1)}
                        >
                          <ArrowUp size={13} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-icon btn-sm"
                          disabled={index === data.projects.length - 1}
                          title="Đưa xuống dưới"
                          onClick={() => moveProjectByIndex(index, index + 1)}
                        >
                          <ArrowDown size={13} />
                        </button>
                        <button
                          type="button"
                          className={`btn btn-sm ${proj.isFeatured ? 'btn-accent' : ''}`}
                          disabled={!canStar}
                          title={
                            canStar
                              ? 'Bật/tắt dự án nổi bật'
                              : `Đã đạt tối đa ${MAX_FEATURED_PROJECTS} dự án nổi bật`
                          }
                          onClick={() => onToggleFeatured(proj.id)}
                        >
                          <Star size={12} fill={proj.isFeatured ? '#fff' : 'none'} />
                          {proj.isFeatured ? 'Nổi bật' : 'Chọn nổi bật'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => onEditProject(proj)}
                        >
                          <Settings size={13} /> Cài đặt dự án
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-danger"
                          title="Xóa dự án"
                          onClick={() => {
                            if (window.confirm(`Xóa dự án "${proj.title}"?`)) {
                              onDeleteProject(proj.id);
                            }
                          }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* TAB 2: FEATURED PROJECTS (MAX 4) */}
          {tab === 'featured' && (
            <section className="admin-card">
              <div className="admin-card-header">
                <div>
                  <h1 className="admin-card-title">
                    Dự án nổi bật ({featuredProjects.length}/{MAX_FEATURED_PROJECTS})
                  </h1>
                  <p className="admin-card-desc">
                    Chọn tối đa {MAX_FEATURED_PROJECTS} dự án để hiển thị chạy ngang lần lượt ở đầu trang
                    Tổng quan và trang Dự án.
                  </p>
                </div>
              </div>

              <div style={{ marginBottom: '22px' }}>
                <div className="eyebrow" style={{ marginBottom: '10px' }}>
                  Thứ tự chạy ngang hiện tại ({featuredProjects.length}/{MAX_FEATURED_PROJECTS})
                </div>
                {featuredProjects.length === 0 ? (
                  <p style={{ fontSize: '14px', color: 'var(--ink-muted)' }}>
                    Chưa có dự án nổi bật nào được chọn.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {featuredProjects.map((proj, idx) => (
                      <div
                        key={proj.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '12px',
                          padding: '12px 14px',
                          borderRadius: '6px',
                          border: '1px solid var(--accent)',
                          background: 'var(--accent-soft)',
                        }}
                      >
                        <div>
                          <span style={{ fontWeight: 700, color: 'var(--accent)', marginRight: '8px' }}>
                            Slide {String(idx + 1).padStart(2, '0')}
                          </span>
                          <strong style={{ fontFamily: 'var(--font-serif)', fontSize: '15.5px' }}>
                            {proj.featuredTitle || proj.title}
                          </strong>
                          <div style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>
                            {proj.brand} · {proj.shootCategory} · {proj.year}
                          </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <button
                            type="button"
                            className="btn btn-icon btn-sm"
                            disabled={idx === 0}
                            title="Lên trước"
                            onClick={() => onMoveFeatured(proj.id, 'up')}
                          >
                            <ArrowUp size={13} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-icon btn-sm"
                            disabled={idx === featuredProjects.length - 1}
                            title="Xuống sau"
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

              <hr style={{ border: 0, borderTop: '1px solid var(--border)', margin: '20px 0' }} />

              <div>
                <div className="eyebrow" style={{ marginBottom: '10px' }}>
                  Chọn thêm từ danh mục dự án ({nonFeaturedProjects.length})
                </div>
                {atFeaturedLimit && (
                  <div
                    style={{
                      padding: '10px 12px',
                      borderRadius: '6px',
                      background: 'var(--accent-soft)',
                      color: 'var(--accent)',
                      fontSize: '13px',
                      marginBottom: '12px',
                    }}
                  >
                    Đã chọn đủ tối đa {MAX_FEATURED_PROJECTS} dự án nổi bật. Hãy bỏ chọn 1 dự án ở trên
                    để thêm dự án khác.
                  </div>
                )}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {nonFeaturedProjects.map((proj) => (
                    <div key={proj.id} className="admin-project-row" style={{ padding: '10px 14px' }}>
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
                        disabled={atFeaturedLimit}
                        onClick={() => onToggleFeatured(proj.id)}
                      >
                        <Star size={13} /> Chọn nổi bật
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* TAB 3: TEAM (DRAG & DROP SEQUENTIAL REORDERING) */}
          {tab === 'team' && (
            <section className="admin-card">
              <div className="admin-card-header">
                <div>
                  <h1 className="admin-card-title">Quản lý Đội ngũ ({data.team.length})</h1>
                  <p className="admin-card-desc">
                    Kéo thả các thẻ thành viên để sắp xếp lại vị trí lần lượt (01, 02, 03...). Thứ tự
                    này đồng bộ tự động ra trang công khai và dropdown chọn nhân sự của từng dự án.
                  </p>
                </div>
                <button type="button" className="btn btn-primary" onClick={addTeamMember}>
                  <Plus size={14} /> Thêm thành viên
                </button>
              </div>

              <div className="team-reorder-banner" style={{ marginBottom: '20px' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                  <GripVertical size={16} color="var(--accent)" />
                  <strong>Kéo thả sắp xếp:</strong> Giữ và kéo bất kỳ thẻ thành viên nào thả lên vị trí
                  khác để đổi thứ tự hiển thị.
                </span>
              </div>

              <div className="admin-team-grid">
                {data.team.map((member, index) => {
                  const seq = String(index + 1).padStart(2, '0');
                  const isDragging = draggedTeamId === member.id;
                  const isDragOver = dragOverTeamId === member.id && draggedTeamId !== member.id;

                  return (
                    <div
                      key={member.id}
                      draggable
                      onDragStart={(e) => handleTeamDragStart(e, member.id)}
                      onDragOver={(e) => handleTeamDragOver(e, member.id)}
                      onDrop={(e) => handleTeamDrop(e, member.id)}
                      onDragEnd={handleTeamDragEnd}
                      className={`admin-team-item ${isDragging ? 'dragging' : ''} ${
                        isDragOver ? 'drag-over' : ''
                      }`}
                    >
                      <div className="team-drag-handle" style={{ marginBottom: '12px' }}>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            fontWeight: 600,
                          }}
                        >
                          <GripVertical size={14} color="var(--accent)" />
                          Vị trí {seq}
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <button
                            type="button"
                            className="btn btn-sm"
                            style={{ padding: '2px 6px' }}
                            disabled={index === 0}
                            title="Lên trước"
                            onClick={() => moveTeamByIndex(index, index - 1)}
                          >
                            <ArrowUp size={12} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm"
                            style={{ padding: '2px 6px' }}
                            disabled={index === data.team.length - 1}
                            title="Xuống sau"
                            onClick={() => moveTeamByIndex(index, index + 1)}
                          >
                            <ArrowDown size={12} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-danger"
                            style={{ padding: '2px 6px' }}
                            title="Xóa thành viên"
                            onClick={() => deleteTeamMember(member)}
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
                        <div
                          style={{
                            width: '72px',
                            height: '92px',
                            borderRadius: '4px',
                            overflow: 'hidden',
                            flexShrink: 0,
                            border: '1px solid var(--border)',
                            background: '#f4f4f2',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          {member.avatar ? (
                            <img
                              src={member.avatar}
                              alt={member.name}
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                          ) : (
                            <ImageIcon size={20} color="var(--ink-muted)" />
                          )}
                        </div>

                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          <input
                            className="form-input"
                            value={member.name}
                            onChange={(e) => updateTeamMember(member.id, { name: e.target.value })}
                            placeholder="Họ và tên"
                          />
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <input
                              className="form-input"
                              style={{ width: '110px' }}
                              value={member.sinceYear}
                              onChange={(e) =>
                                updateTeamMember(member.id, {
                                  sinceYear: e.target.value.toUpperCase(),
                                })
                              }
                              placeholder="TỪ 2019"
                            />
                            <label className="btn btn-sm" style={{ flex: 1 }}>
                              <Upload size={12} /> Ảnh chân dung
                              <input
                                type="file"
                                accept="image/*"
                                style={{ display: 'none' }}
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (f) {
                                    void uploadPortfolioImage(f, 900).then((url) =>
                                      updateTeamMember(member.id, { avatar: url })
                                    );
                                  }
                                  e.target.value = '';
                                }}
                              />
                            </label>
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <input
                          className="form-input"
                          value={member.role}
                          onChange={(e) => updateTeamMember(member.id, { role: e.target.value })}
                          placeholder="Chức danh / Vai trò"
                        />
                        <textarea
                          className="form-textarea"
                          style={{ minHeight: '64px' }}
                          value={member.bio}
                          onChange={(e) => updateTeamMember(member.id, { bio: e.target.value })}
                          placeholder="Giới thiệu ngắn"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* TAB 4: SERVICES & CONTACT */}
          {tab === 'services' && (
            <section className="admin-card">
              <div className="admin-card-header">
                <div>
                  <h1 className="admin-card-title">Dịch vụ &amp; Liên hệ</h1>
                  <p className="admin-card-desc">
                    Chỉnh sửa lời giới thiệu, danh sách dịch vụ và thông tin liên hệ của studio.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() =>
                    onUpdateServices([
                      ...data.services,
                      {
                        id: generateId('srv'),
                        title: 'Dịch vụ mới',
                        description: 'Mô tả ngắn về gói dịch vụ quay chụp.',
                      },
                    ])
                  }
                >
                  <Plus size={14} /> Thêm dịch vụ
                </button>
              </div>

              <div className="form-grid" style={{ marginBottom: '22px' }}>
                <div className="form-field full">
                  <label className="form-label">Tiêu đề mục Dịch vụ &amp; Liên hệ</label>
                  <input
                    className="form-input"
                    value={data.site.servicesSectionTitle}
                    onChange={(e) => onUpdateSite({ servicesSectionTitle: e.target.value })}
                  />
                </div>
                <div className="form-field full">
                  <label className="form-label">Đoạn giới thiệu studio</label>
                  <textarea
                    className="form-textarea"
                    value={data.site.servicesSectionIntro}
                    onChange={(e) => onUpdateSite({ servicesSectionIntro: e.target.value })}
                  />
                </div>
              </div>

              <div className="eyebrow" style={{ marginBottom: '10px' }}>
                Danh sách dịch vụ ({data.services.length})
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '24px' }}>
                {data.services.map((srv, idx) => (
                  <div
                    key={srv.id}
                    style={{
                      padding: '12px',
                      border: '1px solid var(--border)',
                      borderRadius: '6px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                      <span className="eyebrow">{String(idx + 1).padStart(2, '0')}</span>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        onClick={() =>
                          onUpdateServices(data.services.filter((s) => s.id !== srv.id))
                        }
                      >
                        <Trash2 size={12} /> Xóa
                      </button>
                    </div>
                    <input
                      className="form-input"
                      value={srv.title}
                      onChange={(e) =>
                        onUpdateServices(
                          data.services.map((s) =>
                            s.id === srv.id ? { ...s, title: e.target.value } : s
                          )
                        )
                      }
                      placeholder="Tên dịch vụ"
                    />
                    <textarea
                      className="form-textarea"
                      style={{ minHeight: '60px' }}
                      value={srv.description}
                      onChange={(e) =>
                        onUpdateServices(
                          data.services.map((s) =>
                            s.id === srv.id ? { ...s, description: e.target.value } : s
                          )
                        )
                      }
                      placeholder="Mô tả dịch vụ"
                    />
                  </div>
                ))}
              </div>

              <div className="eyebrow" style={{ marginBottom: '10px' }}>
                Thông tin liên hệ
              </div>
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">Điện thoại</label>
                  <input
                    className="form-input"
                    value={data.site.phone}
                    onChange={(e) => onUpdateSite({ phone: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Email</label>
                  <input
                    className="form-input"
                    value={data.site.email}
                    onChange={(e) => onUpdateSite({ email: e.target.value })}
                  />
                </div>
                <div className="form-field full">
                  <label className="form-label">Địa chỉ Studio</label>
                  <input
                    className="form-input"
                    value={data.site.address}
                    onChange={(e) => onUpdateSite({ address: e.target.value })}
                  />
                </div>
              </div>
            </section>
          )}

          {/* TAB 5: SITE GENERAL SETTINGS */}
          {tab === 'site' && (
            <section className="admin-card">
              <div className="admin-card-header">
                <div>
                  <h1 className="admin-card-title">Nội dung &amp; Cài đặt chung</h1>
                  <p className="admin-card-desc">
                    Thay đổi toàn bộ tiêu đề đầu trang, tên thương hiệu, các đề mục, màu nhấn, chân
                    trang và sao lưu dữ liệu.
                  </p>
                </div>
              </div>

              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">Masthead — Trái</label>
                  <input
                    className="form-input"
                    value={data.site.mastheadLeft}
                    onChange={(e) => onUpdateSite({ mastheadLeft: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Masthead — Giữa</label>
                  <input
                    className="form-input"
                    value={data.site.mastheadCenter}
                    onChange={(e) => onUpdateSite({ mastheadCenter: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Masthead — Phải</label>
                  <input
                    className="form-input"
                    value={data.site.mastheadRight}
                    onChange={(e) => onUpdateSite({ mastheadRight: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Màu nhấn chủ đạo (Accent)</label>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <input
                      type="color"
                      value={data.site.accentColor}
                      onChange={(e) => onUpdateSite({ accentColor: e.target.value })}
                      style={{
                        width: '42px',
                        height: '38px',
                        border: '1px solid var(--border)',
                        borderRadius: '4px',
                        cursor: 'pointer',
                      }}
                    />
                    <input
                      className="form-input"
                      value={data.site.accentColor}
                      onChange={(e) => onUpdateSite({ accentColor: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-field full">
                  <label className="form-label">Tên thương hiệu / Studio</label>
                  <input
                    className="form-input"
                    value={data.site.brandName}
                    onChange={(e) => onUpdateSite({ brandName: e.target.value })}
                  />
                </div>
                <div className="form-field full">
                  <label className="form-label">Mô tả ngắn dưới tên thương hiệu</label>
                  <textarea
                    className="form-textarea"
                    value={data.site.brandTagline}
                    onChange={(e) => onUpdateSite({ brandTagline: e.target.value })}
                  />
                </div>

                <div className="form-field">
                  <label className="form-label">Nhãn mục Dự án nổi bật</label>
                  <input
                    className="form-input"
                    value={data.site.featuredSectionLabel}
                    onChange={(e) => onUpdateSite({ featuredSectionLabel: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Tiêu đề Danh mục dự án</label>
                  <input
                    className="form-input"
                    value={data.site.projectsSectionTitle}
                    onChange={(e) => onUpdateSite({ projectsSectionTitle: e.target.value })}
                  />
                </div>
                <div className="form-field full">
                  <label className="form-label">Phụ đề Danh mục dự án</label>
                  <input
                    className="form-input"
                    value={data.site.projectsSectionSubtitle}
                    onChange={(e) => onUpdateSite({ projectsSectionSubtitle: e.target.value })}
                  />
                </div>

                <div className="form-field">
                  <label className="form-label">Tiêu đề trang Đội ngũ</label>
                  <input
                    className="form-input"
                    value={data.site.teamSectionTitle}
                    onChange={(e) => onUpdateSite({ teamSectionTitle: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Chân trang — Trái</label>
                  <input
                    className="form-input"
                    value={data.site.footerLeft}
                    onChange={(e) => onUpdateSite({ footerLeft: e.target.value })}
                  />
                </div>
                <div className="form-field full">
                  <label className="form-label">Phụ đề trang Đội ngũ</label>
                  <textarea
                    className="form-textarea"
                    style={{ minHeight: '60px' }}
                    value={data.site.teamSectionSubtitle}
                    onChange={(e) => onUpdateSite({ teamSectionSubtitle: e.target.value })}
                  />
                </div>

                {/* Social links */}
                <div className="form-field full">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <label className="form-label">Liên kết mạng xã hội (Chân trang)</label>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() =>
                        onUpdateSite({
                          socialLinks: [
                            ...data.site.socialLinks,
                            { id: generateId('soc'), label: 'FACEBOOK', url: 'https://facebook.com' },
                          ],
                        })
                      }
                    >
                      <Plus size={12} /> Thêm liên kết
                    </button>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '6px' }}>
                    {data.site.socialLinks.map((soc) => (
                      <div key={soc.id} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <input
                          className="form-input"
                          style={{ width: '160px' }}
                          value={soc.label}
                          onChange={(e) =>
                            onUpdateSite({
                              socialLinks: data.site.socialLinks.map((s) =>
                                s.id === soc.id
                                  ? { ...s, label: e.target.value.toUpperCase() }
                                  : s
                              ),
                            })
                          }
                        />
                        <input
                          className="form-input"
                          style={{ flex: 1 }}
                          value={soc.url}
                          onChange={(e) =>
                            onUpdateSite({
                              socialLinks: data.site.socialLinks.map((s) =>
                                s.id === soc.id ? { ...s, url: e.target.value } : s
                              ),
                            })
                          }
                        />
                        <button
                          type="button"
                          className="btn btn-sm btn-danger"
                          onClick={() =>
                            onUpdateSite({
                              socialLinks: data.site.socialLinks.filter((s) => s.id !== soc.id),
                            })
                          }
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <hr style={{ border: 0, borderTop: '1px solid var(--border)', margin: '24px 0 18px' }} />

              <div>
                <div className="form-label" style={{ marginBottom: '10px' }}>
                  Sao lưu &amp; khôi phục dữ liệu
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-sm" onClick={handleExportJson}>
                    <Download size={13} /> Xuất dữ liệu JSON
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => importRef.current?.click()}
                  >
                    <Upload size={13} /> Nhập dữ liệu JSON
                  </button>
                  <input
                    ref={importRef}
                    type="file"
                    accept="application/json"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleImportJson(f);
                      e.target.value = '';
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    onClick={() => {
                      if (
                        window.confirm(
                          'Khôi phục toàn bộ nội dung về bản portfolio gốc ban đầu?'
                        )
                      ) {
                        onResetDefault();
                      }
                    }}
                  >
                    <RotateCcw size={13} /> Khôi phục mặc định
                  </button>
                </div>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
};
