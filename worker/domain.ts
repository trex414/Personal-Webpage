export const MAX_CONTENT_BYTES = 2 * 1024 * 1024;
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const MAX_DOCUMENT_BYTES = 20 * 1024 * 1024;
export const MAX_TOTAL_MEDIA_BYTES = 1024 * 1024 * 1024;

export type ContactStatus = 'new' | 'read' | 'replied' | 'archived';

export interface ContactInput {
  name: string;
  email: string;
  subject: string;
  message: string;
  company?: string;
  turnstileToken?: string;
}

export const isContactStatus = (value: unknown): value is ContactStatus =>
  value === 'new' || value === 'read' || value === 'replied' || value === 'archived';

export const validateSiteContent = (value: unknown) => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Site content must be an object.');
  const record = value as Record<string, unknown>;
  if (typeof record.schemaVersion !== 'number' || !Number.isInteger(record.schemaVersion)) {
    throw new Error('Site content requires an integer schemaVersion.');
  }
  const serialized = JSON.stringify(value);
  if (new TextEncoder().encode(serialized).byteLength > MAX_CONTENT_BYTES) {
    throw new Error('Site content is too large.');
  }
  return serialized;
};

export const validateContactInput = (value: unknown): ContactInput => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid contact form.');
  const record = value as Record<string, unknown>;
  const input: ContactInput = {
    name: String(record.name ?? '').trim(),
    email: String(record.email ?? '').trim(),
    subject: String(record.subject ?? '').trim(),
    message: String(record.message ?? '').trim(),
    company: String(record.company ?? '').trim(),
    turnstileToken: String(record.turnstileToken ?? '').trim()
  };
  if (!input.name || !input.email || !input.subject || !input.message) throw new Error('Complete every required field.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email) || input.email.length > 254) throw new Error('Enter a valid email address.');
  if (input.name.length > 100 || input.subject.length > 160 || input.message.length > 5000) {
    throw new Error('One or more fields are too long.');
  }
  return input;
};

export const mediaKindForFile = (file: File) => {
  if (file.type === 'application/pdf') return { kind: 'document' as const, bucket: 'site-documents' as const, maxBytes: MAX_DOCUMENT_BYTES };
  if (file.type.startsWith('image/')) return { kind: 'image' as const, bucket: 'site-images' as const, maxBytes: MAX_IMAGE_BYTES };
  throw new Error('Only images and PDF files can be uploaded.');
};

export const safeFileName = (name: string) => {
  const normalized = name.normalize('NFKD').replace(/[^a-zA-Z0-9._-]/g, '-').replace(/-+/g, '-').toLowerCase();
  return normalized.replace(/^[-.]+|[-.]+$/g, '').slice(0, 120) || 'upload';
};

export const publicMediaUrl = (key: string) => `/media/${key.split('/').map(encodeURIComponent).join('/')}`;

export const contentReferencesMedia = (contentJson: string, publicUrl: string, key: string) => {
  const encodedKey = key.split('/').map(encodeURIComponent).join('/');
  return contentJson.includes(publicUrl) || contentJson.includes(key) || contentJson.includes(encodedKey);
};
