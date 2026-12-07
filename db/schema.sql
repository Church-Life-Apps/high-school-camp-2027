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
