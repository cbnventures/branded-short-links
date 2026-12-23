-- Branded Short Links: auth database, migration 2.
-- Marks each computer's own terminal token, so no other computer rekeys it, shows it as a QR
-- code, or turns it into a viewer key. Additive only: older Workers never read the column.

ALTER TABLE tokens ADD COLUMN kind TEXT NOT NULL DEFAULT 'app' CHECK (kind IN ('app', 'cli'));

UPDATE meta SET value = '2' WHERE key = 'schema_version';
