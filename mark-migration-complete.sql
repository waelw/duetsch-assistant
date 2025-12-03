-- Mark migration 0012_groovy_invaders as complete
-- Run this if the index already exists and migration keeps failing

-- Check if index exists
SELECT 
  CASE 
    WHEN EXISTS (
      SELECT 1 FROM pg_indexes 
      WHERE indexname = 'vocabulary_user_user_id_word_id_unique'
    ) THEN 'Index exists - migration goal achieved'
    ELSE 'Index does not exist - need to run migration'
  END as status;

-- Manually insert migration record if index exists and migration not recorded
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_indexes 
    WHERE indexname = 'vocabulary_user_user_id_word_id_unique'
  ) AND NOT EXISTS (
    SELECT 1 FROM drizzle.__drizzle_migrations 
    WHERE hash = '0012_groovy_invaders'
  ) THEN
    INSERT INTO drizzle.__drizzle_migrations (hash, created_at)
    VALUES ('0012_groovy_invaders', NOW());
    RAISE NOTICE 'Migration marked as complete';
  ELSE
    RAISE NOTICE 'Migration already recorded or index does not exist';
  END IF;
END $$;

