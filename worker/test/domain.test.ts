import { describe, expect, it } from 'vitest';
import {
  contentReferencesMedia,
  mediaKindForFile,
  publicMediaUrl,
  safeFileName,
  validateContactInput,
  validateSiteContent
} from '../domain';

describe('Worker validation', () => {
  it('accepts versioned site content and rejects malformed content', () => {
    expect(validateSiteContent({ schemaVersion: 4, projects: [] })).toContain('"schemaVersion":4');
    expect(() => validateSiteContent({ projects: [] })).toThrow('schemaVersion');
  });

  it('normalizes and validates contact input', () => {
    expect(validateContactInput({ name: ' Trey ', email: 'trey@example.com', subject: 'Hi', message: 'Hello' }).name).toBe('Trey');
    expect(() => validateContactInput({ name: 'Trey', email: 'bad', subject: 'Hi', message: 'Hello' })).toThrow('valid email');
  });

  it('classifies uploads and builds safe public URLs', () => {
    const image = new File(['image'], 'My Profile (1).png', { type: 'image/png' });
    expect(mediaKindForFile(image).kind).toBe('image');
    expect(safeFileName(image.name)).toBe('my-profile-1-.png');
    expect(publicMediaUrl('image/my file.png')).toBe('/media/image/my%20file.png');
  });

  it('detects referenced media', () => {
    expect(contentReferencesMedia('{"src":"/media/image/photo.png"}', '/media/image/photo.png', 'image/photo.png')).toBe(true);
    expect(contentReferencesMedia('{}', '/media/image/photo.png', 'image/photo.png')).toBe(false);
  });
});
