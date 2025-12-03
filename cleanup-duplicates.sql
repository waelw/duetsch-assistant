-- Manual script to clean up duplicate vocabulary entries
-- Run this BEFORE running the migration if migration fails due to duplicates
-- You can run this with: psql $DATABASE_URL -f cleanup-duplicates.sql

-- Remove duplicate entries, keeping only the first one (by id - keeps oldest entry)
WITH duplicates AS (
  SELECT id,
    ROW_NUMBER() OVER (
      PARTITION BY user_id, word_id 
      ORDER BY created_at ASC, id ASC
    ) as rn
  FROM vocabulary_user
)
DELETE FROM vocabulary_user
WHERE id IN (
  SELECT id FROM duplicates WHERE rn > 1
);

-- Verify no duplicates remain
SELECT user_id, word_id, COUNT(*) as count
FROM vocabulary_user
GROUP BY user_id, word_id
HAVING COUNT(*) > 1;
