DROP POLICY IF EXISTS "Authenticated users can manage site content" ON site_content;
DROP POLICY IF EXISTS "Authenticated users can upload site images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload site documents" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can update site images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can update site documents" ON storage.objects;
DROP POLICY IF EXISTS "Only Trey can manage site content" ON site_content;
DROP POLICY IF EXISTS "Only Trey can upload site images" ON storage.objects;
DROP POLICY IF EXISTS "Only Trey can upload site documents" ON storage.objects;
DROP POLICY IF EXISTS "Only Trey can update site images" ON storage.objects;
DROP POLICY IF EXISTS "Only Trey can update site documents" ON storage.objects;

CREATE POLICY "Only Trey can manage site content"
  ON site_content
  FOR ALL
  TO authenticated
  USING ((auth.jwt() ->> 'email') = 'treyrosenfeldt@gmail.com')
  WITH CHECK ((auth.jwt() ->> 'email') = 'treyrosenfeldt@gmail.com');

CREATE POLICY "Only Trey can upload site images"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'site-images'
    AND (auth.jwt() ->> 'email') = 'treyrosenfeldt@gmail.com'
  );

CREATE POLICY "Only Trey can upload site documents"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'site-documents'
    AND (auth.jwt() ->> 'email') = 'treyrosenfeldt@gmail.com'
  );

CREATE POLICY "Only Trey can update site images"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'site-images'
    AND (auth.jwt() ->> 'email') = 'treyrosenfeldt@gmail.com'
  )
  WITH CHECK (
    bucket_id = 'site-images'
    AND (auth.jwt() ->> 'email') = 'treyrosenfeldt@gmail.com'
  );

CREATE POLICY "Only Trey can update site documents"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'site-documents'
    AND (auth.jwt() ->> 'email') = 'treyrosenfeldt@gmail.com'
  )
  WITH CHECK (
    bucket_id = 'site-documents'
    AND (auth.jwt() ->> 'email') = 'treyrosenfeldt@gmail.com'
  );
