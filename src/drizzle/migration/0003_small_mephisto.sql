ALTER TABLE "tests" ADD COLUMN "done" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "tests" ADD COLUMN "score" integer DEFAULT 0 NOT NULL;