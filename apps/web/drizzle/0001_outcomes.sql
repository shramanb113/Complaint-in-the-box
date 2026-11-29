CREATE TABLE "outcomes" (
	"id" serial PRIMARY KEY NOT NULL,
	"company" text NOT NULL,
	"situation" text NOT NULL,
	"result" text NOT NULL,
	"step" text NOT NULL,
	"amount_band" text,
	"reported_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE INDEX "outcomes_company_situation_idx" ON "outcomes" USING btree ("company","situation");