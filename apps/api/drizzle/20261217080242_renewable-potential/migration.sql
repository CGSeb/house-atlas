ALTER TABLE "building_characteristics" ADD COLUMN "solar_thermal_favourable" boolean;--> statement-breakpoint
ALTER TABLE "building_characteristics" ADD COLUMN "probe_geothermal_favourable" boolean;--> statement-breakpoint
ALTER TABLE "building_characteristics" ADD COLUMN "probe_minor_geothermal" text;--> statement-breakpoint
ALTER TABLE "building_characteristics" ADD COLUMN "aquifer_geothermal_favourable" boolean;--> statement-breakpoint
ALTER TABLE "building_characteristics" ADD COLUMN "aquifer_minor_geothermal" text;--> statement-breakpoint
ALTER TABLE "building_characteristics" ADD COLUMN "aquifer_geothermal_potential" text;--> statement-breakpoint
ALTER TABLE "building_characteristics" ADD COLUMN "aquifer_well_space" boolean;