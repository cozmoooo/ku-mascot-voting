CREATE TABLE IF NOT EXISTS votes (
  email_hash TEXT PRIMARY KEY NOT NULL,
  choice TEXT NOT NULL CHECK(choice IN ('wahaj','madar','bayan','noor','barq'))
);
