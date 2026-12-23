-- Branded Short Links: auth database (binding BSL_AUTH_DB, <worker_name>-auth).
-- Access tokens, replacement records, the CLI lock and internal meta. Never time-travelled.

CREATE TABLE tokens (
  id           TEXT PRIMARY KEY,
  name         TEXT NOT NULL,
  role         TEXT NOT NULL CHECK (role IN ('viewer', 'editor', 'admin')),
  key_hash     TEXT NOT NULL,
  created_at   INTEGER NOT NULL,
  last_used_on TEXT,
  revoked_at   INTEGER,
  replaced_by  TEXT
);

CREATE UNIQUE INDEX tokens_active_name ON tokens (name) WHERE revoked_at IS NULL;

CREATE TABLE meta (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
) WITHOUT ROWID;

CREATE TABLE locks (
  name         TEXT PRIMARY KEY,
  operation_id TEXT NOT NULL,
  expires_at   INTEGER NOT NULL
) WITHOUT ROWID;

INSERT INTO meta (key, value) VALUES ('schema_version', '1');
