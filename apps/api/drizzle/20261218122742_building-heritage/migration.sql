ALTER TABLE "building_characteristics" ADD COLUMN "is_historic_monument" boolean;--> statement-breakpoint
ALTER TABLE "building_characteristics" ADD COLUMN "in_monument_surroundings" boolean;--> statement-breakpoint
ALTER TABLE "building_characteristics" ADD COLUMN "has_plan_heritage" boolean;--> statement-breakpoint
ALTER TABLE "building_characteristics" ADD COLUMN "historic_monument_name" text;--> statement-breakpoint
ALTER TABLE "building_characteristics" ADD COLUMN "historic_monument_distance" integer;