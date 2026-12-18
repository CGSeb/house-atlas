CREATE TABLE "building_electricity" (
	"group_id" text,
	"year" integer,
	"meter_count" double precision NOT NULL,
	"consumption" double precision NOT NULL,
	CONSTRAINT "building_electricity_pkey" PRIMARY KEY("group_id","year")
);
--> statement-breakpoint
ALTER TABLE "energy_diagnosis" ADD COLUMN "final_energy" double precision;--> statement-breakpoint
CREATE INDEX "building_characteristics_group_id_idx" ON "building_characteristics" ("group_id");