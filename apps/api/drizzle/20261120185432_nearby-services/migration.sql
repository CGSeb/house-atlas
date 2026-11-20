CREATE TABLE "amenity" (
	"id" text PRIMARY KEY,
	"service" text NOT NULL,
	"name" text,
	"geom" geometry(Point,4326) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "school" (
	"id" text,
	"service" text,
	"name" text NOT NULL,
	"sector" text NOT NULL,
	"geom" geometry(Point,4326) NOT NULL,
	CONSTRAINT "school_pkey" PRIMARY KEY("id","service")
);
--> statement-breakpoint
CREATE TABLE "transit_stop" (
	"id" text PRIMARY KEY,
	"name" text NOT NULL,
	"lines" jsonb NOT NULL,
	"geom" geometry(Point,4326) NOT NULL
);
--> statement-breakpoint
CREATE INDEX "amenity_geom_idx" ON "amenity" USING gist ("geom");--> statement-breakpoint
CREATE INDEX "school_geom_idx" ON "school" USING gist ("geom");--> statement-breakpoint
CREATE INDEX "transit_stop_geom_idx" ON "transit_stop" USING gist ("geom");