-- Email list schema. Safe to run more than once (npm run db:setup).

CREATE TABLE IF NOT EXISTS subscribers (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email           text NOT NULL UNIQUE,
  status          text NOT NULL DEFAULT 'pending'
                  CHECK (status IN ('pending', 'active', 'unsubscribed')),
  -- Random secret used in confirm and unsubscribe links
  token           text NOT NULL UNIQUE,
  -- When the last confirmation email was sent (limits repeat sends)
  token_sent_at   timestamptz NOT NULL DEFAULT now(),
  created_at      timestamptz NOT NULL DEFAULT now(),
  confirmed_at    timestamptz,
  unsubscribed_at timestamptz
);

CREATE INDEX IF NOT EXISTS subscribers_status_idx ON subscribers (status);

CREATE TABLE IF NOT EXISTS campaigns (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject         text NOT NULL,
  body            text NOT NULL,
  recipient_count integer NOT NULL,
  failed_count    integer NOT NULL DEFAULT 0,
  sent_at         timestamptz NOT NULL DEFAULT now()
);

-- Serving Ones Stacker leaderboard (Fun Things page)
CREATE TABLE IF NOT EXISTS scores (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text NOT NULL,
  score      integer NOT NULL CHECK (score > 0),
  lines      integer NOT NULL,
  level      integer NOT NULL,
  -- One entry per game: the id from the signed token issued when the game started
  run_id     text NOT NULL UNIQUE,
  -- Hashed IP address, only used to rate-limit submissions
  ip_hash    text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS scores_score_idx ON scores (score DESC, created_at);
CREATE INDEX IF NOT EXISTS scores_ip_idx ON scores (ip_hash, created_at);

-- Uploaded photos. The files live in Cloudflare R2; this table only keeps
-- what the site needs to list them by folder.
CREATE TABLE IF NOT EXISTS photos (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  -- Free-form folder path, e.g. 2027/groups/eagles
  folder        text NOT NULL,
  -- Object key in the R2 bucket: photos/<folder>/<uuid>.<ext>
  storage_key   text NOT NULL UNIQUE,
  original_name text NOT NULL,
  content_type  text NOT NULL,
  size_bytes    integer NOT NULL,
  -- pending until the browser finishes uploading the file to R2
  status        text NOT NULL DEFAULT 'pending'
                CHECK (status IN ('pending', 'ready')),
  uploaded_by   text NOT NULL CHECK (uploaded_by IN ('admin', 'leader')),
  uploader_name text,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS photos_folder_idx ON photos (folder, status, created_at DESC);

-- Small groups (the teams on the camp leaderboard) and their members.
-- Loaded from a JSON file on /admin/teams; ids are slugs like "eagles".
CREATE TABLE IF NOT EXISTS small_groups (
  id       text PRIMARY KEY,
  name     text NOT NULL,
  leader   text,
  position integer NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS group_members (
  id       uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id text NOT NULL REFERENCES small_groups (id) ON DELETE CASCADE,
  name     text NOT NULL,
  position integer NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS group_members_group_idx ON group_members (group_id);

-- One row per verse a member has recited; each verse counts once per member.
CREATE TABLE IF NOT EXISTS verse_memorizations (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id  uuid NOT NULL REFERENCES group_members (id) ON DELETE CASCADE,
  reference  text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS verse_memorizations_unique_idx ON verse_memorizations (member_id, lower(reference));

-- Small group challenges, loaded from a JSON file on /admin/challenges.
-- A group completes one by uploading a photo for it (photos.challenge_id).
CREATE TABLE IF NOT EXISTS challenges (
  id          text PRIMARY KEY,
  title       text NOT NULL,
  description text,
  points      integer NOT NULL DEFAULT 1 CHECK (points >= 0),
  position    integer NOT NULL DEFAULT 0
);

ALTER TABLE photos ADD COLUMN IF NOT EXISTS challenge_id text;
ALTER TABLE photos ADD COLUMN IF NOT EXISTS group_id text;
CREATE INDEX IF NOT EXISTS photos_challenge_idx ON photos (challenge_id, group_id) WHERE challenge_id IS NOT NULL;

-- Activities (games, competitions…) with points per group, entered on /admin/scores.
CREATE TABLE IF NOT EXISTS activities (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS activity_scores (
  activity_id uuid NOT NULL REFERENCES activities (id) ON DELETE CASCADE,
  group_id    text NOT NULL REFERENCES small_groups (id) ON DELETE CASCADE,
  points      integer NOT NULL CHECK (points >= 0),
  PRIMARY KEY (activity_id, group_id)
);

-- How much each category counts toward the team total. A single row (id = 1).
CREATE TABLE IF NOT EXISTS score_weights (
  id         integer PRIMARY KEY CHECK (id = 1),
  verses     integer NOT NULL CHECK (verses >= 0),
  activities integer NOT NULL CHECK (activities >= 0),
  challenges integer NOT NULL CHECK (challenges >= 0)
);

-- What each verse is worth, uploaded on /admin/verses. A memorized verse that
-- isn't listed here earns 1 point (DEFAULT_VERSE_POINTS in camp-rules.ts).
CREATE TABLE IF NOT EXISTS verse_points (
  reference text NOT NULL,
  points    integer NOT NULL CHECK (points >= 0),
  position  integer NOT NULL DEFAULT 0
);

CREATE UNIQUE INDEX IF NOT EXISTS verse_points_reference_idx ON verse_points (lower(reference));
