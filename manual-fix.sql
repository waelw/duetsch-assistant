-- Manual fix: Drop the existing index, then migration will recreate it
-- Run this BEFORE running: npx drizzle-kit migrate

DROP INDEX IF EXISTS "vocabulary_user_user_id_word_id_unique";

-- After running this, run: npx drizzle-kit migrate

