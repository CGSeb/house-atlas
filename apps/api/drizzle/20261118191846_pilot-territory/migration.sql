CREATE TABLE "address" (
	"id" text PRIMARY KEY,
	"commune_code" text NOT NULL,
	"number" text,
	"street" text NOT NULL,
	"postcode" text,
	"city" text NOT NULL,
	"parcel_ids" text[] NOT NULL,
	"geom" geometry(Point,4326) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "building" (
	"rnb_id" text PRIMARY KEY,
	"status" text NOT NULL,
	"geom" geometry(Point,4326) NOT NULL,
	"footprint" geometry(Geometry,4326)
);
--> statement-breakpoint
CREATE TABLE "building_address" (
	"rnb_id" text,
	"address_id" text,
	CONSTRAINT "building_address_pkey" PRIMARY KEY("rnb_id","address_id")
);
--> statement-breakpoint
CREATE TABLE "energy_diagnosis" (
	"id" text PRIMARY KEY,
	"commune_code" text,
	"issued_on" date,
	"energy_label" text,
	"climate_label" text,
	"building_type" text,
	"construction_year" integer,
	"living_area" double precision,
	"address_id" text,
	"rnb_id" text
);
--> statement-breakpoint
CREATE TABLE "iris_zone" (
	"code" text PRIMARY KEY,
	"commune_code" text NOT NULL,
	"name" text NOT NULL,
	"kind" text NOT NULL,
	"geom" geometry(MultiPolygon,4326) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "parcel" (
	"id" text PRIMARY KEY,
	"commune_code" text NOT NULL,
	"area" integer,
	"geom" geometry(MultiPolygon,4326) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "property_sale" (
	"mutation_id" text,
	"line" integer,
	"sold_on" date NOT NULL,
	"nature" text NOT NULL,
	"price" double precision,
	"commune_code" text NOT NULL,
	"parcel_id" text,
	"property_type" text,
	"built_area" double precision,
	"rooms" integer,
	"land_area" double precision,
	"geom" geometry(Point,4326),
	CONSTRAINT "property_sale_pkey" PRIMARY KEY("mutation_id","line")
);
--> statement-breakpoint
CREATE INDEX "address_commune_code_idx" ON "address" ("commune_code");--> statement-breakpoint
CREATE INDEX "address_geom_idx" ON "address" USING gist ("geom");--> statement-breakpoint
CREATE INDEX "building_geom_idx" ON "building" USING gist ("geom");--> statement-breakpoint
CREATE INDEX "building_address_address_id_idx" ON "building_address" ("address_id");--> statement-breakpoint
CREATE INDEX "energy_diagnosis_address_id_idx" ON "energy_diagnosis" ("address_id");--> statement-breakpoint
CREATE INDEX "energy_diagnosis_rnb_id_idx" ON "energy_diagnosis" ("rnb_id");--> statement-breakpoint
CREATE INDEX "iris_zone_geom_idx" ON "iris_zone" USING gist ("geom");--> statement-breakpoint
CREATE INDEX "parcel_commune_code_idx" ON "parcel" ("commune_code");--> statement-breakpoint
CREATE INDEX "parcel_geom_idx" ON "parcel" USING gist ("geom");--> statement-breakpoint
CREATE INDEX "property_sale_parcel_id_idx" ON "property_sale" ("parcel_id");--> statement-breakpoint
CREATE INDEX "property_sale_geom_idx" ON "property_sale" USING gist ("geom");