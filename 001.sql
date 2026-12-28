PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS records(id TEXT PRIMARY KEY,kind TEXT NOT NULL,body TEXT NOT NULL CHECK(json_valid(body)));
BEGIN IMMEDIATE;
CREATE UNIQUE INDEX IF NOT EXISTS school_year_cohort ON records(
  json_extract(body,'$.parent'),
  json_extract(body,'$.title'),
  coalesce(nullif(json_extract(body,'$.cohortNo'),''),0)
) WHERE kind='Angkatan' AND NOT coalesce(json_extract(body,'$.archived'),0);
DROP INDEX IF EXISTS batch;
CREATE TABLE IF NOT EXISTS admin(id INTEGER PRIMARY KEY CHECK(id=1), salt TEXT, digest TEXT);
CREATE TABLE IF NOT EXISTS audit(time TEXT,actor TEXT,action TEXT,target TEXT);
PRAGMA user_version=2;
COMMIT;
