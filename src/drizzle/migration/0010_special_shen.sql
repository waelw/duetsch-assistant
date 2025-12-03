CREATE TABLE "quiz_questions" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"quiz_session_id" varchar NOT NULL,
	"word_id" varchar NOT NULL,
	"question_type" text NOT NULL,
	"question_text" text NOT NULL,
	"correct_answer" text NOT NULL,
	"user_answer" text,
	"is_correct" boolean,
	"question_order" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "quiz_sessions" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"started_at" timestamp DEFAULT now() NOT NULL,
	"completed_at" timestamp,
	"total_questions" integer NOT NULL,
	"correct_answers" integer DEFAULT 0,
	"score" integer DEFAULT 0
);
