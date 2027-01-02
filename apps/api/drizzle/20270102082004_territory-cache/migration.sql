CREATE TABLE "territory_cache" (
	"id" smallint PRIMARY KEY DEFAULT 1,
	"payload" jsonb NOT NULL,
	"version" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "territory_version" (
	"id" smallint PRIMARY KEY DEFAULT 1,
	"version" bigint NOT NULL
);
