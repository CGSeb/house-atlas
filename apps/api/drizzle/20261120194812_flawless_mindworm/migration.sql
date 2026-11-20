CREATE TABLE "commune_rent" (
	"commune_code" text,
	"property_type" text,
	"rent_per_sqm" double precision NOT NULL,
	"lower_per_sqm" double precision NOT NULL,
	"upper_per_sqm" double precision NOT NULL,
	"scale" text NOT NULL,
	"listings" integer NOT NULL,
	"adjusted_r2" double precision NOT NULL,
	CONSTRAINT "commune_rent_pkey" PRIMARY KEY("commune_code","property_type")
);
