CREATE TABLE "building_characteristics" (
	"rnb_id" text PRIMARY KEY,
	"group_id" text NOT NULL,
	"group_building_count" integer NOT NULL,
	"usage" text,
	"construction_year" integer,
	"wall_materials" text,
	"roof_materials" text,
	"level_count" integer,
	"dwelling_count" integer,
	"height" double precision,
	"condominium_id" text
);
--> statement-breakpoint
CREATE TABLE "condominium" (
	"id" text PRIMARY KEY,
	"name" text,
	"lot_count" integer,
	"dwelling_lot_count" integer,
	"parking_lot_count" integer,
	"construction_period" text,
	"manager_type" text,
	"mandate" text
);
--> statement-breakpoint
ALTER TABLE "energy_diagnosis" ADD COLUMN "is_new" boolean DEFAULT false NOT NULL;