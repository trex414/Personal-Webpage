CREATE TABLE IF NOT EXISTS site_content (
  id text PRIMARY KEY,
  content jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE site_content ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read site content" ON site_content;
CREATE POLICY "Anyone can read site content"
  ON site_content
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Authenticated users can manage site content" ON site_content;
CREATE POLICY "Authenticated users can manage site content"
  ON site_content
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

INSERT INTO storage.buckets (id, name, public)
VALUES
  ('site-images', 'site-images', true),
  ('site-documents', 'site-documents', true)
ON CONFLICT (id) DO UPDATE SET public = EXCLUDED.public;

DROP POLICY IF EXISTS "Anyone can read site images" ON storage.objects;
CREATE POLICY "Anyone can read site images"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'site-images');

DROP POLICY IF EXISTS "Anyone can read site documents" ON storage.objects;
CREATE POLICY "Anyone can read site documents"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'site-documents');

DROP POLICY IF EXISTS "Authenticated users can upload site images" ON storage.objects;
CREATE POLICY "Authenticated users can upload site images"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'site-images');

DROP POLICY IF EXISTS "Authenticated users can upload site documents" ON storage.objects;
CREATE POLICY "Authenticated users can upload site documents"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'site-documents');

DROP POLICY IF EXISTS "Authenticated users can update site images" ON storage.objects;
CREATE POLICY "Authenticated users can update site images"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'site-images')
  WITH CHECK (bucket_id = 'site-images');

DROP POLICY IF EXISTS "Authenticated users can update site documents" ON storage.objects;
CREATE POLICY "Authenticated users can update site documents"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'site-documents')
  WITH CHECK (bucket_id = 'site-documents');
