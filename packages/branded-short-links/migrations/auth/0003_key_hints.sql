-- Branded Short Links: auth database, migration 3.
-- Keeps the last 4 characters of each access key, so "access list" can tell keys apart without
-- storing them. Additive only: older Workers never read the column. A key change that stores no
-- new ending, such as one from an older CLI, clears the old one, so a stale ending is never shown.

ALTER TABLE tokens ADD COLUMN key_hint TEXT CHECK (key_hint IS NULL OR length(key_hint) = 4);

CREATE TRIGGER tokens_clear_stale_key_hint AFTER UPDATE OF key_hash ON tokens
WHEN NEW.key_hash IS NOT OLD.key_hash AND NEW.key_hint IS OLD.key_hint AND NEW.key_hint IS NOT NULL
BEGIN
  UPDATE tokens SET key_hint = NULL WHERE id = NEW.id;
END;

UPDATE meta SET value = '3' WHERE key = 'schema_version';
