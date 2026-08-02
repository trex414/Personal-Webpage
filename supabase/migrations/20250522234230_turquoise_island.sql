/*
  # Create contact submissions table

  1. New Tables
    - `contact_submissions`
      - `id` (uuid, primary key)
      - `created_at` (timestamp with timezone)
      - `name` (text)
      - `email` (text)
      - `subject` (text)
      - `message` (text)
      - `status` (text)

  2. Security
    - Enable RLS on `contact_submissions` table
    - Add policy for authenticated users to read their own submissions
    - Add policy for anon users to create submissions
*/

CREATE TABLE IF NOT EXISTS contact_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz DEFAULT now(),
  name text NOT NULL,
  email text NOT NULL,
  subject text NOT NULL,
  message text NOT NULL,
  status text NOT NULL DEFAULT 'new'
);

ALTER TABLE contact_submissions ENABLE ROW LEVEL SECURITY;

-- Only the portfolio owner can read contact submissions.
-- Checking the authenticated JWT avoids querying the protected auth.users table.
DROP POLICY IF EXISTS "Users can read own submissions" ON contact_submissions;
DROP POLICY IF EXISTS "Only Trey can read submissions" ON contact_submissions;

CREATE POLICY "Only Trey can read submissions"
  ON contact_submissions
  FOR SELECT
  TO authenticated
  USING ((select auth.jwt() ->> 'email') = 'treyrosenfeldt@gmail.com');

-- Allow anyone to create submissions
DROP POLICY IF EXISTS "Anyone can create submissions" ON contact_submissions;

CREATE POLICY "Anyone can create submissions"
  ON contact_submissions
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);
