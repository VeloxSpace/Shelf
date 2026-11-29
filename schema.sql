-- Shelf schema. created_at intentionally has no type affinity so imported
-- ISO strings and numeric epoch timestamps can retain their original JSON type.
CREATE TABLE IF NOT EXISTS sites (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  url TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  created_at NOT NULL,
  updated_at
);
CREATE INDEX IF NOT EXISTS idx_sites_created_at ON sites(created_at);
