CREATE TABLE "tests" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "tests_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"title" varchar(255) NOT NULL,
	"createdAt" date DEFAULT now() NOT NULL,
	"userId" varchar(255) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "word_on_test" (
	"word_id" integer NOT NULL,
	"testId" integer NOT NULL,
	CONSTRAINT "word_on_test_word_id_testId_pk" PRIMARY KEY("word_id","testId")
);
--> statement-breakpoint
ALTER TABLE "tests" ADD CONSTRAINT "tests_userId_users_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "word_on_test" ADD CONSTRAINT "word_on_test_word_id_words_id_fk" FOREIGN KEY ("word_id") REFERENCES "public"."words"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "word_on_test" ADD CONSTRAINT "word_on_test_testId_tests_id_fk" FOREIGN KEY ("testId") REFERENCES "public"."tests"("id") ON DELETE no action ON UPDATE no action;