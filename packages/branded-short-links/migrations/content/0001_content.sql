-- Branded Short Links: content database (binding BSL_DB, <worker_name>-db).
-- Links, trackers, settings, click counts and internal meta. The only database `bsl database restore` rewinds.

CREATE TABLE links (
  id            TEXT PRIMARY KEY,
  shortcode     TEXT NOT NULL UNIQUE,
  redirect_url  TEXT NOT NULL,
  http_response INTEGER NOT NULL CHECK (http_response IN (301, 302, 303, 307, 308)),
  created_at    INTEGER NOT NULL,
  updated_at    INTEGER NOT NULL,
  etag          TEXT NOT NULL
);

CREATE TABLE trackers (
  id         TEXT PRIMARY KEY,
  name       TEXT NOT NULL UNIQUE,
  type       TEXT NOT NULL,
  config     TEXT NOT NULL,
  position   INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  etag       TEXT NOT NULL
);

CREATE TABLE settings (
  key   TEXT PRIMARY KEY CHECK (key IN ('fallback_url', 'root_page')),
  value TEXT NOT NULL
) WITHOUT ROWID;

CREATE TABLE meta (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
) WITHOUT ROWID;

CREATE TABLE click_counts (
  link_id TEXT NOT NULL,
  day     TEXT NOT NULL,
  clicks  INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (link_id, day)
) WITHOUT ROWID;

INSERT INTO meta (key, value) VALUES ('schema_version', '1');
