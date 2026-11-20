CREATE TABLE "source_extract" (
	"source" text PRIMARY KEY,
	"retrieved_on" date NOT NULL
);
--> statement-breakpoint
DROP TABLE "data_extract";