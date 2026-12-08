export interface SocialLink {
  id: string;
  label: string;
  url: string;
}

export interface SiteSettings {
  mastheadLeft: string;
  mastheadCenter: string;
  mastheadRight: string;
  brandName: string;
  brandTagline: string;
  featuredSectionLabel: string;
  projectsSectionTitle: string;
  projectsSectionSubtitle: string;
  teamSectionTitle: string;
  teamSectionSubtitle: string;
  servicesSectionTitle: string;
  servicesSectionIntro: string;
  phone: string;
  email: string;
  address: string;
  footerLeft: string;
  socialLinks: SocialLink[];
  accentColor: string;
}

export interface ProjectImage {
  id: string;
  url: string;
  caption: string;
}

export interface Project {
  id: string;
  title: string;
  featuredTitle: string;
  brand: string;
  shootCategory: string;
  shortDescription: string;
  featuredDescription: string;
  client: string;
  vehicleType: string;
  shootStyle: string;
  deliverables: string;
  year: string;
  featuredDateLabel: string;
  coverImage: string;
  videoUrl?: string;
  galleryImages: ProjectImage[];
  quote: string;
  quoteAuthor: string;
  teamMemberIds: string[];
  isFeatured: boolean;
  featuredOrder: number;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  sinceYear: string;
  bio: string;
  avatar: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
}

export interface PortfolioData {
  site: SiteSettings;
  projects: Project[];
  team: TeamMember[];
  services: ServiceItem[];
}

export type PageView = 'overview' | 'projects' | 'project' | 'team' | 'services' | 'admin';

export type AdminTab = 'site' | 'featured' | 'projects' | 'team' | 'services';

export const MAX_FEATURED_PROJECTS = 4;
