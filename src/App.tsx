import React, { useEffect, useMemo, useState } from 'react';
import { Check, Shield, Star } from 'lucide-react';
import {
  MAX_FEATURED_PROJECTS,
  PageView,
  PortfolioData,
  Project,
  ServiceItem,
  SiteSettings,
  TeamMember,
} from './types';
import { DEFAULT_PORTFOLIO } from './data/defaultPortfolio';
import {
  generateId,
  loadPortfolio,
  resetPortfolioStorage,
  savePortfolio,
} from './utils/storage';
import { ImageFrame } from './components/ImageFrame';
import { FeaturedCarousel } from './components/FeaturedCarousel';
import { ProjectDetailView } from './components/ProjectDetailView';
import { ProjectEditorModal } from './components/ProjectEditorModal';
import { TeamPage } from './components/TeamPage';
import { ServicesPage } from './components/ServicesPage';
import { AdminPage } from './components/AdminPage';
import { AdminLoginGate } from './components/AdminLoginGate';

function parseHashToPage(): PageView {
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (hash === 'admin') return 'admin';
  if (hash === 'du-an' || hash === 'projects') return 'projects';
  if (hash === 'doi-ngu' || hash === 'team') return 'team';
  if (hash === 'dich-vu' || hash === 'services') return 'services';
  return 'overview';
}

function pageToHash(view: PageView): string {
  switch (view) {
    case 'admin':
      return '#/admin';
    case 'projects':
      return '#/du-an';
    case 'team':
      return '#/doi-ngu';
    case 'services':
      return '#/dich-vu';
    default:
      return '#/';
  }
}

export const App: React.FC = () => {
  const [data, setData] = useState<PortfolioData>(DEFAULT_PORTFOLIO);
  const [hydrated, setHydrated] = useState(false);

  const [page, setPage] = useState<PageView>(() => parseHashToPage());
  const [returnPage, setReturnPage] = useState<PageView>('overview');
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');

  const [editingProject, setEditingProject] = useState<{
    project: Project;
    isNew: boolean;
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3000);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    const onHashChange = () => {
      const next = parseHashToPage();
      setPage(next);
      if (next !== 'project') setActiveProjectId(null);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    void loadPortfolio().then((loaded) => {
      setData(loaded);
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    void savePortfolio(data);
  }, [data, hydrated]);

  useEffect(() => {
    document.documentElement.style.setProperty('--accent', data.site.accentColor || '#1F6B7A');
    document.title =
      page === 'admin'
        ? `Quản trị — ${data.site.brandName}`
        : `${data.site.brandName} — ${data.site.mastheadCenter}`;
  }, [data.site.accentColor, data.site.brandName, data.site.mastheadCenter, page]);

  const featuredProjects = useMemo(
    () =>
      data.projects
        .filter((p) => p.isFeatured)
        .sort((a, b) => a.featuredOrder - b.featuredOrder)
        .slice(0, MAX_FEATURED_PROJECTS),
    [data.projects]
  );

  const uniqueCategories = useMemo(() => {
    const set = new Set<string>();
    data.projects.forEach((p) => {
      if (p.shootStyle.trim()) set.add(p.shootStyle.trim());
    });
    return Array.from(set);
  }, [data.projects]);

  const filteredProjects = useMemo(() => {
    if (categoryFilter === 'ALL') return data.projects;
    return data.projects.filter((p) => p.shootStyle.trim() === categoryFilter);
  }, [data.projects, categoryFilter]);

  const activeProject = useMemo(
    () => data.projects.find((p) => p.id === activeProjectId) || null,
    [data.projects, activeProjectId]
  );

  const updateSite = (patch: Partial<SiteSettings>) => {
    setData((prev) => ({ ...prev, site: { ...prev.site, ...patch } }));
  };

  const updateProject = (updated: Project) => {
    setData((prev) => {
      const exists = prev.projects.some((p) => p.id === updated.id);
      const nextProjects = exists
        ? prev.projects.map((p) => (p.id === updated.id ? updated : p))
        : [updated, ...prev.projects];
      return { ...prev, projects: nextProjects };
    });
  };

  const deleteProject = (projectId: string) => {
    setData((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== projectId),
    }));
    if (activeProjectId === projectId) {
      setActiveProjectId(null);
    }
    setEditingProject(null);
    notify('Đã xóa dự án');
  };

  const toggleFeaturedProject = (projectId: string) => {
    const target = data.projects.find((p) => p.id === projectId);
    if (!target) return;

    if (!target.isFeatured && featuredProjects.length >= MAX_FEATURED_PROJECTS) {
      notify(`Chỉ được chọn tối đa ${MAX_FEATURED_PROJECTS} dự án nổi bật.`);
      return;
    }

    setData((prev) => {
      const nextProjects = prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        return {
          ...p,
          isFeatured: !p.isFeatured,
          featuredOrder: !p.isFeatured ? featuredProjects.length : 99,
        };
      });
      return { ...prev, projects: nextProjects };
    });

    notify(
      target.isFeatured
        ? `Đã bỏ "${target.title}" khỏi Dự án nổi bật`
        : `Đã thêm "${target.title}" vào Dự án nổi bật`
    );
  };

  const moveFeaturedProject = (projectId: string, direction: 'up' | 'down') => {
    const ordered = [...featuredProjects];
    const idx = ordered.findIndex((p) => p.id === projectId);
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (idx === -1 || swapIdx < 0 || swapIdx >= ordered.length) return;

    [ordered[idx], ordered[swapIdx]] = [ordered[swapIdx], ordered[idx]];
    const orderMap = new Map(ordered.map((p, i) => [p.id, i]));

    setData((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        orderMap.has(p.id) ? { ...p, featuredOrder: orderMap.get(p.id)! } : p
      ),
    }));
  };

  const updateTeam = (nextTeam: TeamMember[]) => {
    const validIds = new Set(nextTeam.map((m) => m.id));
    setData((prev) => ({
      ...prev,
      team: nextTeam,
      projects: prev.projects.map((proj) => ({
        ...proj,
        teamMemberIds: proj.teamMemberIds.filter((id) => validIds.has(id)),
      })),
    }));
  };

  const updateServices = (nextServices: ServiceItem[]) => {
    setData((prev) => ({ ...prev, services: nextServices }));
  };

  const openNewProjectModal = () => {
    const blank: Project = {
      id: generateId('proj'),
      title: '',
      featuredTitle: '',
      brand: '',
      shootCategory: 'NGOẠI CẢNH',
      shortDescription: '',
      featuredDescription: '',
      client: '',
      vehicleType: 'Ô tô',
      shootStyle: 'Ngoại cảnh',
      deliverables: '24 ảnh',
      year: String(new Date().getFullYear()),
      featuredDateLabel: `Ảnh tĩnh · ${new Date().getFullYear()}.`,
      coverImage: '',
      galleryImages: [
        { id: generateId('img'), url: '', caption: 'Ảnh 02' },
        { id: generateId('img'), url: '', caption: 'Ảnh 03' },
        { id: generateId('img'), url: '', caption: 'Ảnh 04' },
      ],
      quote: '',
      quoteAuthor: '',
      teamMemberIds: [],
      isFeatured: false,
      featuredOrder: 99,
    };
    setEditingProject({ project: blank, isNew: true });
  };

  const navigateTo = (nextPage: PageView) => {
    setPage(nextPage);
    if (nextPage !== 'project') {
      setActiveProjectId(null);
      window.location.hash = pageToHash(nextPage);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openProjectDetail = (projectId: string) => {
    if (page === 'overview' || page === 'projects') {
      setReturnPage(page);
    }
    setActiveProjectId(projectId);
    setPage('project');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderProjectsGridSection = () => (
    <section>
      <div className="section-header">
        <div>
          <h2 className="section-title">{data.site.projectsSectionTitle}</h2>
          <p className="section-subtitle">{data.site.projectsSectionSubtitle}</p>
        </div>
      </div>

      <div className="projects-filter-bar">
        <button
          type="button"
          className={`filter-pill ${categoryFilter === 'ALL' ? 'active' : ''}`}
          onClick={() => setCategoryFilter('ALL')}
        >
          Tất cả ({data.projects.length})
        </button>
        {uniqueCategories.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`filter-pill ${categoryFilter === cat ? 'active' : ''}`}
            onClick={() => setCategoryFilter(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="projects-grid">
        {filteredProjects.map((project) => {
          const staffCount = project.teamMemberIds.filter((id) =>
            data.team.some((m) => m.id === id)
          ).length;

          return (
            <article key={project.id} className="project-card">
              <div style={{ position: 'relative' }}>
                {project.isFeatured && (
                  <div className="project-card-badges">
                    <span className="badge-featured">
                      <Star size={10} fill="#fff" /> Nổi bật
                    </span>
                  </div>
                )}
                <ImageFrame
                  src={project.coverImage}
                  alt={project.title}
                  placeholderLabel="Ảnh bìa"
                  className="project-card-image"
                  editMode={false}
                  onClick={() => openProjectDetail(project.id)}
                />
              </div>

              <span className="eyebrow">
                {project.brand} · {project.shootCategory}
              </span>

              <h3
                className="project-card-title"
                onClick={() => openProjectDetail(project.id)}
              >
                {project.title}
              </h3>

              <p className="project-card-desc">{project.shortDescription}</p>

              <p className="project-card-meta">
                {project.client} · {project.deliverables} · {project.year}
                {staffCount > 0 ? ` · ${staffCount} nhân sự` : ''}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );

  // DEDICATED ADMIN PAGE (protected by Supabase Auth when online)
  if (page === 'admin') {
    return (
      <AdminLoginGate
        brandName={data.site.brandName}
        onExitAdmin={() => navigateTo('overview')}
      >
        {({ userEmail, onLogout }) => (
          <>
            <AdminPage
              data={data}
              featuredProjects={featuredProjects}
              adminEmail={userEmail}
              onLogout={onLogout}
              onExitAdmin={() => navigateTo('overview')}
              onUpdateSite={updateSite}
              onEditProject={(proj) => setEditingProject({ project: proj, isNew: false })}
              onCreateProject={openNewProjectModal}
              onDeleteProject={deleteProject}
              onToggleFeatured={toggleFeaturedProject}
              onMoveFeatured={moveFeaturedProject}
              onUpdateTeam={updateTeam}
              onUpdateServices={updateServices}
              onImportData={(imported) => {
                setData(imported);
                notify('Đã nhập dữ liệu portfolio thành công');
              }}
              onResetDefault={() => {
                void resetPortfolioStorage().then((fresh) => {
                  setData(fresh);
                  notify('Đã khôi phục dữ liệu mặc định');
                });
              }}
              onNotify={notify}
            />

            {editingProject && (
              <ProjectEditorModal
                project={editingProject.project}
                isNew={editingProject.isNew}
                team={data.team}
                currentFeaturedCount={featuredProjects.length}
                onSave={(saved) => {
                  updateProject(saved);
                  setEditingProject(null);
                  notify(
                    editingProject.isNew
                      ? `Đã tạo dự án "${saved.title}"`
                      : `Đã lưu thay đổi cho "${saved.title}"`
                  );
                }}
                onDelete={deleteProject}
                onClose={() => setEditingProject(null)}
              />
            )}

            {toast && (
              <div className="toast" role="status">
                <Check size={15} />
                <span>{toast}</span>
              </div>
            )}
          </>
        )}
      </AdminLoginGate>
    );
  }

  // PUBLIC PORTFOLIO WEBSITE
  return (
    <>
      <header className="cms-toolbar">
        <div className="cms-toolbar-inner">
          <nav className="cms-nav" aria-label="Điều hướng chính">
            <button
              type="button"
              className={`cms-nav-btn ${page === 'overview' ? 'active' : ''}`}
              onClick={() => navigateTo('overview')}
            >
              Tổng quan
            </button>
            <button
              type="button"
              className={`cms-nav-btn ${page === 'projects' || page === 'project' ? 'active' : ''}`}
              onClick={() => navigateTo('projects')}
            >
              Dự án ({data.projects.length})
            </button>
            <button
              type="button"
              className={`cms-nav-btn ${page === 'team' ? 'active' : ''}`}
              onClick={() => navigateTo('team')}
            >
              Đội ngũ ({data.team.length})
            </button>
            <button
              type="button"
              className={`cms-nav-btn ${page === 'services' ? 'active' : ''}`}
              onClick={() => navigateTo('services')}
            >
              Dịch vụ &amp; liên hệ
            </button>
          </nav>

          <div className="cms-actions">
            <button
              type="button"
              className="btn btn-sm"
              title="Trang quản trị"
              onClick={() => navigateTo('admin')}
            >
              <Shield size={13} /> <span className="admin-btn-label">Trang quản trị</span>
            </button>
          </div>
        </div>
      </header>

      <main className="page-shell">
        {/* Editorial Masthead */}
        <div className="masthead">
          <div className="masthead-left">{data.site.mastheadLeft}</div>
          <div className="masthead-center">{data.site.mastheadCenter}</div>
          <div className="masthead-right">{data.site.mastheadRight}</div>
        </div>

        {/* 1. TRANG TỔNG (ALL-IN-ONE OVERVIEW) */}
        {page === 'overview' && (
          <>
            <section className="hero">
              <h1 className="hero-title">{data.site.brandName}</h1>
              <p className="hero-tagline">{data.site.brandTagline}</p>
            </section>

            <FeaturedCarousel
              sectionLabel={data.site.featuredSectionLabel}
              onChangeSectionLabel={() => {}}
              featuredProjects={featuredProjects}
              editMode={false}
              onOpenProject={openProjectDetail}
              onEditProject={() => {}}
              onUpdateProjectImage={() => {}}
              onOpenFeaturedManager={() => {}}
            />

            <hr className="section-divider" />

            {renderProjectsGridSection()}

            <hr className="section-divider" />

            <TeamPage
              sectionTitle={data.site.teamSectionTitle}
              sectionSubtitle={data.site.teamSectionSubtitle}
              onChangeSectionTitle={() => {}}
              onChangeSectionSubtitle={() => {}}
              team={data.team}
              editMode={false}
              onUpdateTeam={() => {}}
              onNotify={notify}
            />

            <hr className="section-divider" />

            <ServicesPage
              site={data.site}
              services={data.services}
              editMode={false}
              onUpdateSite={() => {}}
              onUpdateServices={() => {}}
            />
          </>
        )}

        {/* 2. TAB DỰ ÁN */}
        {page === 'projects' && (
          <>
            <FeaturedCarousel
              sectionLabel={data.site.featuredSectionLabel}
              onChangeSectionLabel={() => {}}
              featuredProjects={featuredProjects}
              editMode={false}
              onOpenProject={openProjectDetail}
              onEditProject={() => {}}
              onUpdateProjectImage={() => {}}
              onOpenFeaturedManager={() => {}}
            />

            <hr className="section-divider" />

            {renderProjectsGridSection()}
          </>
        )}

        {/* PROJECT DETAIL VIEW */}
        {page === 'project' && activeProject && (
          <ProjectDetailView
            project={activeProject}
            team={data.team}
            editMode={false}
            onBack={() => navigateTo(returnPage)}
            onEditSettings={() => {}}
            onUpdateProject={() => {}}
            onGoToTeam={() => navigateTo('team')}
          />
        )}

        {/* 3. TAB ĐỘI NGŨ */}
        {page === 'team' && (
          <TeamPage
            sectionTitle={data.site.teamSectionTitle}
            sectionSubtitle={data.site.teamSectionSubtitle}
            onChangeSectionTitle={() => {}}
            onChangeSectionSubtitle={() => {}}
            team={data.team}
            editMode={false}
            onUpdateTeam={() => {}}
            onNotify={notify}
          />
        )}

        {/* 4. TAB DỊCH VỤ & LIÊN HỆ */}
        {page === 'services' && (
          <ServicesPage
            site={data.site}
            services={data.services}
            editMode={false}
            onUpdateSite={() => {}}
            onUpdateServices={() => {}}
          />
        )}

        {/* Editorial Footer */}
        <footer className="site-footer">
          <div>{data.site.footerLeft}</div>
          <div className="footer-links">
            {data.site.socialLinks.map((soc, idx) => (
              <React.Fragment key={soc.id}>
                {idx > 0 && <span>·</span>}
                <a href={soc.url} target="_blank" rel="noreferrer">
                  {soc.label}
                </a>
              </React.Fragment>
            ))}
          </div>
        </footer>
      </main>

      {toast && (
        <div className="toast" role="status">
          <Check size={15} />
          <span>{toast}</span>
        </div>
      )}
    </>
  );
};

export default App;
