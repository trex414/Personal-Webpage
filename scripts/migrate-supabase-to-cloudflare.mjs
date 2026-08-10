import { spawnSync } from 'node:child_process';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import process from 'node:process';

const dryRun = process.argv.includes('--dry-run');
const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/$/, '');
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const d1Name = process.env.CLOUDFLARE_D1_DATABASE_NAME || 'portfolio-cms';
const r2Bucket = process.env.CLOUDFLARE_R2_BUCKET || 'portfolio-media';
const outputArg = process.argv.find(argument => argument.startsWith('--output='));
const outputDirectory = outputArg ? outputArg.slice('--output='.length) : await mkdtemp(join(tmpdir(), 'portfolio-supabase-export-'));

if (!supabaseUrl || !serviceKey) {
  throw new Error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY before running this migration. Never prefix the service key with VITE_.');
}

const headers = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` };
const assertOk = async response => {
  if (response.ok) return response;
  const text = await response.text();
  throw new Error(`Supabase request failed (${response.status}): ${text.slice(0, 500)}`);
};

const fetchTable = async table => {
  const rows = [];
  for (let offset = 0; ; offset += 1000) {
    const response = await assertOk(await fetch(`${supabaseUrl}/rest/v1/${table}?select=*&offset=${offset}&limit=1000`, { headers }));
    const page = await response.json();
    rows.push(...page);
    if (page.length < 1000) return rows;
  }
};

const listBucket = async (bucket, prefix = '') => {
  const response = await assertOk(await fetch(`${supabaseUrl}/storage/v1/object/list/${bucket}`, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({ prefix, limit: 1000, offset: 0, sortBy: { column: 'name', order: 'asc' } })
  }));
  const entries = await response.json();
  const objects = [];
  for (const entry of entries) {
    const path = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (!entry.id && !entry.metadata) objects.push(...await listBucket(bucket, path));
    else objects.push({ ...entry, bucket, path });
  }
  return objects;
};

const encodePath = path => path.split('/').map(encodeURIComponent).join('/');
const publicUrl = key => `/media/${encodePath(key)}`;
const sql = value => value === null || value === undefined ? 'NULL' : `'${String(value).replaceAll("'", "''")}'`;
const jsonSql = value => sql(JSON.stringify(value));
const now = () => new Date().toISOString();

const replaceUrls = (value, replacements) => {
  if (typeof value === 'string') return replacements.reduce((result, [from, to]) => result.split(from).join(to), value);
  if (Array.isArray(value)) return value.map(item => replaceUrls(item, replacements));
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, replaceUrls(item, replacements)]));
  return value;
};

const runWrangler = argumentsList => {
  const command = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  const result = spawnSync(command, ['wrangler', ...argumentsList], { stdio: 'inherit', env: process.env });
  if (result.status !== 0) throw new Error(`Wrangler failed: wrangler ${argumentsList.join(' ')}`);
};

console.log(`Exporting Supabase data to ${outputDirectory}`);
await mkdir(join(outputDirectory, 'media'), { recursive: true });

const tableNames = ['site_content', 'site_content_drafts', 'site_content_revisions', 'contact_submissions', 'media_assets'];
const tableEntries = await Promise.all(tableNames.map(async table => [table, await fetchTable(table)]));
const tables = Object.fromEntries(tableEntries);
const storageObjects = (await Promise.all(['site-images', 'site-documents'].map(bucket => listBucket(bucket)))).flat();
const mediaByOldPath = new Map(tables.media_assets.map(asset => [`${asset.bucket}/${asset.path}`, asset]));
const migratedMedia = [];
const replacements = [];

for (const object of storageObjects) {
  const prefix = object.bucket === 'site-images' ? 'image' : 'document';
  const r2Key = `${prefix}/${object.path}`;
  const download = await assertOk(await fetch(`${supabaseUrl}/storage/v1/object/authenticated/${object.bucket}/${encodePath(object.path)}`, { headers }));
  const bytes = new Uint8Array(await download.arrayBuffer());
  const localName = `${crypto.randomUUID()}-${basename(object.path)}`;
  const localPath = join(outputDirectory, 'media', localName);
  await writeFile(localPath, bytes);

  const existing = mediaByOldPath.get(`${object.bucket}/${object.path}`);
  const mimeType = object.metadata?.mimetype || download.headers.get('content-type') || (object.bucket === 'site-documents' ? 'application/pdf' : 'application/octet-stream');
  const migrated = {
    id: existing?.id || crypto.randomUUID(),
    bucket: object.bucket,
    path: r2Key,
    public_url: publicUrl(r2Key),
    name: existing?.name || basename(object.path),
    kind: existing?.kind || (object.bucket === 'site-documents' ? 'document' : 'image'),
    mime_type: mimeType,
    alt_text: existing?.alt_text || '',
    size_bytes: existing?.size_bytes || bytes.byteLength,
    created_at: existing?.created_at || object.created_at || now(),
    updated_at: existing?.updated_at || object.updated_at || now(),
    localPath
  };
  migratedMedia.push(migrated);

  const oldEncoded = `${supabaseUrl}/storage/v1/object/public/${object.bucket}/${encodePath(object.path)}`;
  const oldRaw = `${supabaseUrl}/storage/v1/object/public/${object.bucket}/${object.path}`;
  replacements.push([existing?.public_url || oldEncoded, migrated.public_url], [oldEncoded, migrated.public_url], [oldRaw, migrated.public_url]);
}

replacements.sort((left, right) => right[0].length - left[0].length);
const rewriteContentRows = rows => rows.map(row => ({ ...row, content: replaceUrls(row.content, replacements) }));
tables.site_content = rewriteContentRows(tables.site_content);
tables.site_content_drafts = rewriteContentRows(tables.site_content_drafts);
tables.site_content_revisions = rewriteContentRows(tables.site_content_revisions);

await writeFile(join(outputDirectory, 'export.json'), JSON.stringify({
  tables,
  media: migratedMedia.map(asset => Object.fromEntries(Object.entries(asset).filter(([key]) => key !== 'localPath')))
}, null, 2));

const statements = ['PRAGMA foreign_keys = ON;'];
for (const row of tables.site_content) statements.push(`INSERT OR REPLACE INTO site_content (id, content, updated_at) VALUES (${sql(row.id)}, ${jsonSql(row.content)}, ${sql(row.updated_at || now())});`);
for (const row of tables.site_content_drafts) statements.push(`INSERT OR REPLACE INTO site_content_drafts (id, content, updated_at) VALUES (${sql(row.id)}, ${jsonSql(row.content)}, ${sql(row.updated_at || now())});`);
for (const row of tables.site_content_revisions) statements.push(`INSERT OR REPLACE INTO site_content_revisions (id, site_id, content, created_at) VALUES (${Number(row.id)}, ${sql(row.site_id)}, ${jsonSql(row.content)}, ${sql(row.created_at || now())});`);
for (const row of tables.contact_submissions) statements.push(`INSERT OR REPLACE INTO contact_submissions (id, created_at, updated_at, name, email, subject, message, status, admin_note) VALUES (${sql(row.id)}, ${sql(row.created_at || now())}, ${sql(row.updated_at || row.created_at || now())}, ${sql(row.name)}, ${sql(row.email)}, ${sql(row.subject)}, ${sql(row.message)}, ${sql(row.status || 'new')}, ${sql(row.admin_note || '')});`);
for (const row of migratedMedia) statements.push(`INSERT OR REPLACE INTO media_assets (id, bucket, path, public_url, name, kind, mime_type, alt_text, size_bytes, created_at, updated_at) VALUES (${sql(row.id)}, ${sql(row.bucket)}, ${sql(row.path)}, ${sql(row.public_url)}, ${sql(row.name)}, ${sql(row.kind)}, ${sql(row.mime_type)}, ${sql(row.alt_text)}, ${Number(row.size_bytes)}, ${sql(row.created_at)}, ${sql(row.updated_at)});`);
const sqlPath = join(outputDirectory, 'import.sql');
await writeFile(sqlPath, statements.join('\n'));

const summary = Object.fromEntries(tableNames.map(table => [table, tables[table].length]));
summary.storage_objects = storageObjects.length;
summary.storage_bytes = migratedMedia.reduce((total, asset) => total + Number(asset.size_bytes), 0);
console.log('Export summary:', summary);

if (dryRun) {
  console.log('Dry run complete. No Cloudflare data was changed.');
  process.exit(0);
}

runWrangler(['d1', 'migrations', 'apply', d1Name, '--remote']);
for (const asset of migratedMedia) {
  runWrangler(['r2', 'object', 'put', `${r2Bucket}/${asset.path}`, '--remote', `--file=${asset.localPath}`, `--content-type=${asset.mime_type}`]);
}
runWrangler(['d1', 'execute', d1Name, '--remote', `--file=${sqlPath}`]);
console.log('Migration complete. Keep Supabase online until the Cloudflare smoke tests pass.');
