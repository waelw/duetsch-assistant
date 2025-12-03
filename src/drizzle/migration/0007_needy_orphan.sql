CREATE TABLE "vocabulary_user" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"word_id" varchar NOT NULL,
	"times_correct" integer DEFAULT 0,
	"times_incorrect" integer DEFAULT 0,
	"last_reviewed" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "words" (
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
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
DROP TABLE "vocabulary_words" CASCADE;