CREATE TABLE "clay_exposure_zone" (
	"commune_code" text,
	"level" integer,
	"geom" geometry(MultiPolygon,4326) NOT NULL,
	CONSTRAINT "clay_exposure_zone_pkey" PRIMARY KEY("commune_code","level")
);
--> statement-breakpoint
CREATE TABLE "commune_hazard" (
	"commune_code" text PRIMARY KEY,
	"seismic_zone" integer,
	"radon_class" integer
);
--> statement-breakpoint
CREATE TABLE "commune_listed_risk" (
	"commune_code" text,
	"code" text,
	"label" text NOT NULL,
	"family_code" text NOT NULL,
	CONSTRAINT "commune_listed_risk_pkey" PRIMARY KEY("commune_code","code")
);
--> statement-breakpoint
CREATE TABLE "natural_disaster_order" (
	"commune_code" text,
	"order_id" text,
	"type_code" text,
	"type_label" text NOT NULL,
	"published_on" date NOT NULL,
	CONSTRAINT "natural_disaster_order_pkey" PRIMARY KEY("commune_code","order_id","type_code")
);
--> statement-breakpoint
CREATE TABLE "prevention_plan" (
	"commune_code" text,
	"procedure_code" text,
	"kind" text NOT NULL,
	"name" text NOT NULL,
	"risks" text[] NOT NULL,
	"state" text NOT NULL,
	"approved_on" date,
	CONSTRAINT "prevention_plan_pkey" PRIMARY KEY("commune_code","procedure_code")
);
--> statement-breakpoint
CREATE INDEX "clay_exposure_zone_geom_idx" ON "clay_exposure_zone" USING gist ("geom");