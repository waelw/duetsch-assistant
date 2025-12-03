-- Script to fix the migration issue
-- The unique index already exists, so we just need to mark the migration as complete

-- First, check if the index exists
SELECT EXISTS (
  SELECT 1 FROM pg_indexes 
  WHERE indexname = 'vocabulary_user_user_id_word_id_unique'
) as index_exists;

-- If the index exists, manually insert the migration record (if not already there)
-- Note: Replace '0012_groovy_invaders' with the actual hash from your migration file name
INSERT INTO drizzle.__drizzle_migrations (hash, created_at)
SELECT '0012_groovy_invaders', NOW()
WHERE NOT EXISTS (
  SELECT 1 FROM drizzle.__drizzle_migrations 
  WHERE hash = '0012_groovy_invaders'
);

