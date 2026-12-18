CREATE TABLE "parcel_permit" (
	"parcel_id" text,
	"permit_number" text,
	"kind" text NOT NULL,
	"authorized_on" date,
	"nature" text,
	"created_dwelling_count" integer,
	"created_housing_area" integer,
	"created_premises_area" integer,
	"progress" text,
	"link" text NOT NULL,
	CONSTRAINT "parcel_permit_pkey" PRIMARY KEY("parcel_id","permit_number")
);
