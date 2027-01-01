CREATE TABLE "noise_exposure_zone" (
	"commune_code" text,
	"infrastructure" text,
	"low_db" integer,
	"high_db" integer,
	"geom" geometry(MultiPolygon,4326) NOT NULL,
	CONSTRAINT "noise_exposure_zone_pkey" PRIMARY KEY("commune_code","infrastructure","low_db")
);
--> statement-breakpoint
CREATE INDEX "noise_exposure_zone_geom_idx" ON "noise_exposure_zone" USING gist ("geom");