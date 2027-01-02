ALTER TABLE "address" ADD COLUMN "search_text" text GENERATED ALWAYS AS (
  ' ' || regexp_replace(
    translate(
      replace(replace(lower(coalesce("number", '') || ' ' || coalesce("street", '') || ' ' || coalesce("postcode", '') || ' ' || coalesce("city", '')), 'œ', 'oe'), 'æ', 'ae'),
      'àáâãäåçèéêëìíîïñòóôõöùúûüýÿ',
      'aaaaaaceeeeiiiinooooouuuuyy'
    ),
    '[^a-z0-9]+', ' ', 'g'
  )
) STORED;--> statement-breakpoint
CREATE INDEX "address_search_text_idx" ON "address" USING gin ("search_text" gin_trgm_ops);