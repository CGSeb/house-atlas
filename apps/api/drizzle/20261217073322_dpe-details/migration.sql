ALTER TABLE "energy_diagnosis" ADD COLUMN "insulation_overall" text;--> statement-breakpoint
ALTER TABLE "energy_diagnosis" ADD COLUMN "insulation_walls" text;--> statement-breakpoint
ALTER TABLE "energy_diagnosis" ADD COLUMN "insulation_roof" text;--> statement-breakpoint
ALTER TABLE "energy_diagnosis" ADD COLUMN "insulation_floor" text;--> statement-breakpoint
ALTER TABLE "energy_diagnosis" ADD COLUMN "insulation_windows" text;--> statement-breakpoint
ALTER TABLE "energy_diagnosis" ADD COLUMN "heating_energy" text;--> statement-breakpoint
ALTER TABLE "energy_diagnosis" ADD COLUMN "heating_system" text;--> statement-breakpoint
ALTER TABLE "energy_diagnosis" ADD COLUMN "hot_water_energy" text;--> statement-breakpoint
ALTER TABLE "energy_diagnosis" ADD COLUMN "ventilation" text;--> statement-breakpoint
ALTER TABLE "energy_diagnosis" ADD COLUMN "air_conditioning" boolean;--> statement-breakpoint
ALTER TABLE "energy_diagnosis" ADD COLUMN "summer_comfort" text;--> statement-breakpoint
ALTER TABLE "energy_diagnosis" ADD COLUMN "primary_energy_per_m2" double precision;--> statement-breakpoint
ALTER TABLE "energy_diagnosis" ADD COLUMN "annual_cost" double precision;