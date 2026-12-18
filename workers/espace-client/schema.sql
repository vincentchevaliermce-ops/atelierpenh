CREATE TABLE IF NOT EXISTS clients (
  id TEXT PRIMARY KEY,            -- identifiant de connexion, ex. tianjiao
  name TEXT NOT NULL,             -- nom du commerce
  contact TEXT DEFAULT '',        -- prénom du patron
  phone TEXT DEFAULT '',          -- WhatsApp du client (pour la relance)
  biz_type TEXT DEFAULT 'autre',  -- resto, spa, ecole, clinique, boutique, hotel, autre
  offer TEXT DEFAULT '',
  lang TEXT DEFAULT 'en',
  pass_hash TEXT NOT NULL,
  salt TEXT NOT NULL,
  status TEXT DEFAULT 'nouveau',  -- nouveau, en_cours, envoye, a_completer, valide
  data TEXT DEFAULT '{}',
  progress INTEGER DEFAULT 0,
  missing TEXT DEFAULT '',        -- ce qu'il manque, écrit par Vincent, visible par le client
  created_at TEXT, last_seen TEXT, submitted_at TEXT, validated_at TEXT, reminded_at TEXT
);
CREATE TABLE IF NOT EXISTS files (
  id TEXT PRIMARY KEY,
  client_id TEXT NOT NULL,
  section TEXT NOT NULL,
  name TEXT NOT NULL,
  type TEXT DEFAULT 'application/octet-stream',
  size INTEGER DEFAULT 0,
  created_at TEXT
);
CREATE INDEX IF NOT EXISTS files_client ON files(client_id);
CREATE TABLE IF NOT EXISTS log (
  at TEXT, client_id TEXT, who TEXT, what TEXT
);
