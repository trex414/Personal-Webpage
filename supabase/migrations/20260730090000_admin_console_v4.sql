ALTER TABLE contact_submissions
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS admin_note text NOT NULL DEFAULT '';

ALTER TABLE contact_submissions
  DROP CONSTRAINT IF EXISTS contact_submissions_status_check;

ALTER TABLE contact_submissions
  ADD CONSTRAINT contact_submissions_status_check
  CHECK (status IN ('new', 'read', 'replied', 'archived'));

DROP POLICY IF EXISTS "Anyone can create submissions" ON contact_submissions;

DROP POLICY IF EXISTS "Only Trey can update submissions" ON contact_submissions;
CREATE POLICY "Only Trey can update submissions"
  ON contact_submissions
  FOR UPDATE
  TO authenticated
  USING ((auth.jwt() ->> 'email') = 'treyrosenfeldt@gmail.com')
  WITH CHECK ((auth.jwt() ->> 'email') = 'treyrosenfeldt@gmail.com');

DROP POLICY IF EXISTS "Only Trey can delete submissions" ON contact_submissions;
CREATE POLICY "Only Trey can delete submissions"
  ON contact_submissions
  FOR DELETE
  TO authenticated
  USING ((auth.jwt() ->> 'email') = 'treyrosenfeldt@gmail.com');

CREATE TABLE IF NOT EXISTS media_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bucket text NOT NULL CHECK (bucket IN ('site-images', 'site-documents')),
  path text NOT NULL,
  public_url text NOT NULL,
  name text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('image', 'document')),
  alt_text text NOT NULL DEFAULT '',
  size_bytes bigint NOT NULL DEFAULT 0 CHECK (size_bytes >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (bucket, path)
);

ALTER TABLE media_assets ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Only Trey can read media metadata" ON media_assets;
CREATE POLICY "Only Trey can read media metadata"
  ON media_assets
  FOR SELECT
  TO authenticated
  USING ((auth.jwt() ->> 'email') = 'treyrosenfeldt@gmail.com');

DROP POLICY IF EXISTS "Only Trey can create media metadata" ON media_assets;
CREATE POLICY "Only Trey can create media metadata"
  ON media_assets
  FOR INSERT
  TO authenticated
  WITH CHECK ((auth.jwt() ->> 'email') = 'treyrosenfeldt@gmail.com');

DROP POLICY IF EXISTS "Only Trey can update media metadata" ON media_assets;
CREATE POLICY "Only Trey can update media metadata"
  ON media_assets
  FOR UPDATE
  TO authenticated
  USING ((auth.jwt() ->> 'email') = 'treyrosenfeldt@gmail.com')
  WITH CHECK ((auth.jwt() ->> 'email') = 'treyrosenfeldt@gmail.com');

DROP POLICY IF EXISTS "Only Trey can delete media metadata" ON media_assets;
CREATE POLICY "Only Trey can delete media metadata"
  ON media_assets
  FOR DELETE
  TO authenticated
  USING ((auth.jwt() ->> 'email') = 'treyrosenfeldt@gmail.com');
