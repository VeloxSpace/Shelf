CREATE TABLE IF NOT EXISTS links (
    slug TEXT PRIMARY KEY,
    target_url TEXT NOT NULL,
    remark TEXT DEFAULT '',
    password TEXT DEFAULT '',
    geo_rules TEXT DEFAULT '{}',
    expires_at INTEGER DEFAULT NULL,
    clicks INTEGER DEFAULT 0,
    created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS click_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL,
    country TEXT,
    city TEXT,
    asn TEXT,
    ip_hash TEXT,
    user_agent TEXT,
    referer TEXT,
    created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_links_created ON links(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_logs_slug_time ON click_logs(slug, created_at DESC);
