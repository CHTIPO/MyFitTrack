-- MyFitTrack - schéma SQLite (créé automatiquement par server.js au premier démarrage)
-- Les mots de passe sont stockés hachés (scrypt, sel aléatoire). Aucun mot de passe en clair.

CREATE TABLE users (
  id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, first_name TEXT NOT NULL, last_name TEXT NOT NULL,
  pwd_hash TEXT NOT NULL, must_change INTEGER NOT NULL DEFAULT 1, temp_expires INTEGER,
  role TEXT NOT NULL CHECK (role IN ('admin','coache','observateur','pending')),
  athlete_id TEXT, failed INTEGER NOT NULL DEFAULT 0, locked_until INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL, added_at INTEGER);

CREATE TABLE auth_sessions (
  token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL);

CREATE TABLE docs (
  col TEXT NOT NULL, id TEXT NOT NULL, athlete_id TEXT, data TEXT NOT NULL CHECK (json_valid(data)),
  updated_at INTEGER NOT NULL, PRIMARY KEY (col, id));

CREATE TABLE audit (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, user_id TEXT, event TEXT NOT NULL, detail TEXT);

CREATE TABLE schema_info (key TEXT PRIMARY KEY, value TEXT NOT NULL);

CREATE INDEX idx_docs_ath ON docs(col, athlete_id);
