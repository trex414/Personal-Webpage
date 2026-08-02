import { describe, expect, it } from 'vitest';
import { collectHealthIssues, getChangeSummary, slugify, validateSiteContent } from '../admin/adminUtils';
import { defaultSiteContent, normalizeSiteContent } from './siteContent';

describe('site content schema migration', () => {
  it('upgrades version 3 content without losing existing fields', () => {
    const legacy = {
      ...defaultSiteContent,
      schemaVersion: 3,
      profile: { ...defaultSiteContent.profile, name: 'Legacy Name' },
      seo: undefined,
      customPages: undefined,
      customSections: undefined
    };
    const migrated = normalizeSiteContent(legacy);
    expect(migrated.schemaVersion).toBe(4);
    expect(migrated.profile.name).toBe('Legacy Name');
    expect(migrated.seo.defaultTitle).toContain('Trey Rosenfeldt');
    expect(migrated.customPages).toEqual([]);
    expect(migrated.customSections.home).toEqual([]);
  });

  it('fills nested SEO defaults from malformed partial data', () => {
    const migrated = normalizeSiteContent({ seo: { ...defaultSiteContent.seo, pages: { ...defaultSiteContent.seo.pages, home: { ...defaultSiteContent.seo.pages.home, title: '' } } } });
    expect(migrated.seo.pages.about.canonicalPath).toBe('/about');
    expect(migrated.seo.pages.home.title).toBe('');
  });
});

describe('admin validation and summaries', () => {
  it('detects duplicate project slugs and blocks publishing', () => {
    const content = normalizeSiteContent({
      projects: [
        { ...defaultSiteContent.projects[0], id: 'duplicate' },
        { ...defaultSiteContent.projects[1], id: 'duplicate' }
      ]
    });
    expect(collectHealthIssues(content).some(issue => issue.message.includes('Duplicate project slug'))).toBe(true);
    expect(() => validateSiteContent(content)).toThrow(/Duplicate project slug/);
  });

  it('creates stable URL slugs', () => {
    expect(slugify(' New Data & AI Project! ')).toBe('new-data-ai-project');
  });

  it('summarizes changed admin areas', () => {
    const next = normalizeSiteContent({
      ...defaultSiteContent,
      profile: { ...defaultSiteContent.profile, headline: 'Updated headline' },
      projects: [...defaultSiteContent.projects, { ...defaultSiteContent.projects[0], id: 'copy' }]
    });
    expect(getChangeSummary(defaultSiteContent, next)).toEqual(expect.arrayContaining(['Profile', 'Projects']));
  });

  it('accepts the normalized default content', () => {
    expect(() => validateSiteContent(normalizeSiteContent(defaultSiteContent))).not.toThrow();
  });
});
