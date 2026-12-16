DROP VIEW "building_map";
--> statement-breakpoint
CREATE VIEW "building_map" AS
SELECT
  b.rnb_id,
  d.energy_label,
  d.construction_year,
  ST_Multi(ST_CollectionExtract(b.footprint, 3))::geometry(MultiPolygon, 4326) AS geom,
  round(
    COALESCE(
      CASE WHEN c.height >= 0.5 THEN c.height END,
      3 * CASE WHEN c.level_count >= 1 AND c.group_building_count = 1 THEN c.level_count END,
      0
    )::numeric,
    1
  )::double precision AS render_height
FROM building b
LEFT JOIN building_characteristics c ON c.rnb_id = b.rnb_id
LEFT JOIN LATERAL (
  SELECT e.energy_label, e.construction_year
  FROM energy_diagnosis e
  WHERE e.rnb_id = b.rnb_id AND e.energy_label IS NOT NULL
  ORDER BY e.issued_on DESC NULLS LAST, e.id
  LIMIT 1
) d ON true
WHERE ST_Dimension(b.footprint) = 2;
