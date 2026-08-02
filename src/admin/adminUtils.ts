import type { SiteContent } from '../utils/siteContent';

export type HealthSeverity = 'error' | 'warning' | 'info';

export interface HealthIssue {
  id: string;
  severity: HealthSeverity;
  area: string;
  message: string;
}

const validWebUrl = (value: string) => {
  if (!value) return true;
  try {
    return ['http:', 'https:'].includes(new URL(value, 'https://portfolio.local').protocol);
  } catch {
    return false;
  }
};

export const collectHealthIssues = (content: SiteContent): HealthIssue[] => {
  const issues: HealthIssue[] = [];
  const add = (severity: HealthSeverity, area: string, message: string) =>
    issues.push({ id: `${area}-${message}`, severity, area, message });

  if (!content.profile.name.trim()) add('error', 'Profile', 'Profile name is required.');
  if (!content.profile.headline.trim()) add('warning', 'Profile', 'Add a professional headline.');
  if (!content.profile.email.includes('@')) add('error', 'Profile', 'Enter a valid contact email.');
  if (!content.assets.profilePhoto) add('warning', 'Media', 'Add a profile photo.');
  if (!content.assets.resumePdf) add('warning', 'Media', 'Add a resume PDF.');
  if (!content.seo.defaultTitle.trim()) add('error', 'SEO', 'Default browser title is required.');
  if (!content.seo.defaultDescription.trim()) add('warning', 'SEO', 'Add a default search description.');

  const projectSlugs = content.projects.map(project => project.id.trim());
  projectSlugs.forEach((slug, index) => {
    if (!slug) add('error', 'Projects', `Project ${index + 1} needs a URL slug.`);
    if (slug && projectSlugs.indexOf(slug) !== index) add('error', 'Projects', `Duplicate project slug: ${slug}.`);
  });
  content.projects.forEach(project => {
    if (!project.title.trim()) add('error', 'Projects', 'Every project needs a title.');
    if (!project.image) add('warning', 'Projects', `${project.title || 'Untitled project'} needs a featured image.`);
    Object.values(project.links ?? {}).filter(Boolean).forEach(url => {
      if (!validWebUrl(url ?? '')) add('error', 'Projects', `${project.title || 'A project'} has an invalid external link.`);
    });
  });

  const customSlugs = content.customPages.map(page => page.slug.trim());
  content.customPages.forEach((page, index) => {
    if (!page.title.trim()) add('error', 'Pages', `Custom page ${index + 1} needs a title.`);
    if (!page.slug.trim()) add('error', 'Pages', `${page.title || `Custom page ${index + 1}`} needs a slug.`);
    if (page.slug && customSlugs.indexOf(page.slug) !== index) add('error', 'Pages', `Duplicate custom page slug: ${page.slug}.`);
    page.sections.forEach(section => {
      if (section.type === 'image' && section.src && !section.alt.trim()) {
        add('warning', 'Accessibility', `${page.title}: an image is missing alternative text.`);
      }
      if (section.type === 'gallery') {
        section.items.forEach(item => {
          if (item.src && !item.alt.trim()) add('warning', 'Accessibility', `${page.title}: a gallery image is missing alternative text.`);
        });
      }
    });
  });

  if (!validWebUrl(content.profile.linkedin)) add('error', 'Profile', 'LinkedIn URL is invalid.');
  if (!validWebUrl(content.profile.github)) add('error', 'Profile', 'GitHub URL is invalid.');
  return issues;
};

export const validateSiteContent = (content: SiteContent) => {
  const errors = collectHealthIssues(content).filter(issue => issue.severity === 'error');
  if (errors.length) throw new Error(errors.map(issue => issue.message).join(' '));
};

export const getChangeSummary = (before: SiteContent, after: SiteContent) => {
  const changes: string[] = [];
  if (JSON.stringify(before.profile) !== JSON.stringify(after.profile)) changes.push('Profile');
  if (JSON.stringify(before.pages) !== JSON.stringify(after.pages)) changes.push('Page text');
  if (JSON.stringify(before.projects) !== JSON.stringify(after.projects)) changes.push('Projects');
  if (JSON.stringify(before.resume) !== JSON.stringify(after.resume)) changes.push('Resume');
  if (JSON.stringify(before.linkedInPosts) !== JSON.stringify(after.linkedInPosts)) changes.push('LinkedIn updates');
  if (JSON.stringify(before.appearance) !== JSON.stringify(after.appearance)) changes.push('Appearance');
  if (JSON.stringify(before.navigation) !== JSON.stringify(after.navigation)) changes.push('Navigation');
  if (JSON.stringify(before.assets) !== JSON.stringify(after.assets)) changes.push('Global media');
  if (JSON.stringify(before.seo) !== JSON.stringify(after.seo)) changes.push('SEO');
  if (JSON.stringify(before.customPages) !== JSON.stringify(after.customPages)) changes.push('Custom pages');
  if (JSON.stringify(before.customSections) !== JSON.stringify(after.customSections)) changes.push('Custom sections');
  return changes;
};

export const findAssetUsage = (content: SiteContent, url: string) => {
  if (!url) return [];
  const uses: string[] = [];
  if (content.assets.profilePhoto === url) uses.push('Profile photo');
  if (content.assets.cumminsLogo === url) uses.push('Cummins logo');
  if (content.assets.resumePdf === url) uses.push('Resume PDF');
  content.projects.forEach(project => {
    if (project.image === url || project.projectPdf === url || project.additionalImages?.some(image => image.src === url)) {
      uses.push(`Project: ${project.title}`);
    }
  });
  Object.entries(content.customSections).forEach(([page, sections]) => {
    if (JSON.stringify(sections).includes(url)) uses.push(`${page} custom sections`);
  });
  content.customPages.forEach(page => {
    if (JSON.stringify(page.sections).includes(url)) uses.push(`Page: ${page.title}`);
  });
  return uses;
};

export const collectImageUrls = (content: SiteContent) => {
  const urls = new Set<string>([content.assets.profilePhoto, content.assets.cumminsLogo]);
  content.projects.forEach(project => {
    if (project.image) urls.add(project.image);
    project.additionalImages?.forEach(image => image.src && urls.add(image.src));
  });
  const scan = (sections: SiteContent['customSections'][keyof SiteContent['customSections']]) => sections.forEach(section => {
    if (section.type === 'image' && section.src) urls.add(section.src);
    if (section.type === 'gallery') section.items.forEach(item => item.src && urls.add(item.src));
  });
  Object.values(content.customSections).forEach(scan);
  content.customPages.forEach(page => scan(page.sections));
  return [...urls].filter(Boolean);
};

export const slugify = (value: string) =>
  value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
