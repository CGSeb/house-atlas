CREATE VIEW "building_map_zoom14" AS
SELECT rnb_id, energy_label, construction_year, geom, render_height
FROM (
  SELECT
    rnb_id,
    energy_label,
    construction_year,
    ST_SimplifyPreserveTopology(geom, 0.00002)::geometry(MultiPolygon, 4326) AS geom,
    geom AS original,
    render_height
  FROM building_map
) simplified
WHERE ST_IsValid(geom) AND ST_NumGeometries(geom) = ST_NumGeometries(original)
UNION ALL
SELECT rnb_id, energy_label, construction_year, original AS geom, render_height
FROM (
  SELECT
    rnb_id,
    energy_label,
    construction_year,
    ST_SimplifyPreserveTopology(geom, 0.00002)::geometry(MultiPolygon, 4326) AS geom,
    geom AS original,
    render_height
  FROM building_map
) fallback
WHERE NOT (ST_IsValid(geom) AND ST_NumGeometries(geom) = ST_NumGeometries(original));
