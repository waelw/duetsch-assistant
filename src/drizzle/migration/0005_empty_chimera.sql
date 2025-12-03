CREATE TABLE "quiz_attempts" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"quiz_type" text NOT NULL,
	"word_id" varchar NOT NULL,
	"is_correct" boolean NOT NULL,
	"user_answer" text,
	"correct_answer" text,
	"completed_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "vocabulary_words" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"german_word" text NOT NULL,
	"translation" text NOT NULL,
	"word_type" text NOT NULL,
	"artikel" text,
	"plural" text,
	"conjugations" text,
	"times_correct" integer DEFAULT 0,
	"times_incorrect" integer DEFAULT 0,
	"last_reviewed" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
DROP TABLE "chats" CASCADE;--> statement-breakpoint
DROP TABLE "test_results" CASCADE;--> statement-breakpoint
DROP TABLE "tests" CASCADE;--> statement-breakpoint
DROP TABLE "word_on_test" CASCADE;--> statement-breakpoint
DROP TABLE "words_on_chats" CASCADE;--> statement-breakpoint
DROP TABLE "words" CASCADE;