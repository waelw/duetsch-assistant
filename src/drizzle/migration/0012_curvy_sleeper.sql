ALTER TABLE "users" DROP CONSTRAINT IF EXISTS "users_id_unique";--> statement-breakpoint
ALTER TABLE "vocabulary_user" DROP CONSTRAINT IF EXISTS "vocabulary_user_user_id_word_id_unique";--> statement-breakpoint
CREATE UNIQUE INDEX "vocabulary_user_user_id_word_id_unique" ON "vocabulary_user" USING btree ("user_id","word_id");