CREATE TABLE "internet_access" (
	"address_id" text,
	"technology" text,
	"building_count" integer NOT NULL,
	"download_class" text NOT NULL,
	"operators" text[] NOT NULL,
	CONSTRAINT "internet_access_pkey" PRIMARY KEY("address_id","technology")
);
--> statement-breakpoint
CREATE TABLE "internet_address" (
	"address_id" text PRIMARY KEY,
	"building_count" integer NOT NULL
);
