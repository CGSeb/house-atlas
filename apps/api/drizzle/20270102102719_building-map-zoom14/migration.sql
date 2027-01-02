CREATE VIEW "building_map_zoom14" AS
SELECT
  rnb_id,
  energy_label,
  construction_year,
  simplified.geom AS geom,
  render_height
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
WHERE ST_IsValid(simplified.geom)
  AND ST_NumGeometries(simplified.geom) = ST_NumGeometries(simplified.original)
  AND NOT EXISTS (
    SELECT 1
    FROM building o
    WHERE o.rnb_id <> simplified.rnb_id
      AND ST_Dimension(o.footprint) = 2
      AND ST_SimplifyPreserveTopology((ST_Multi(ST_CollectionExtract(o.footprint, 3))::geometry(MultiPolygon, 4326)), 0.00002) && simplified.geom
      AND ST_Area(ST_Intersection(ST_MakeValid(simplified.geom), ST_MakeValid(ST_SimplifyPreserveTopology((ST_Multi(ST_CollectionExtract(o.footprint, 3))::geometry(MultiPolygon, 4326)), 0.00002)))) > 0
  )
  AND NOT EXISTS (
    SELECT 1
    FROM building o
    WHERE o.rnb_id <> simplified.rnb_id
      AND ST_Dimension(o.footprint) = 2
      AND ST_SimplifyPreserveTopology((ST_Multi(ST_CollectionExtract(o.footprint, 3))::geometry(MultiPolygon, 4326)), 0.00002) && simplified.original
      AND ST_Area(ST_Intersection(ST_MakeValid(simplified.original), ST_MakeValid(ST_SimplifyPreserveTopology((ST_Multi(ST_CollectionExtract(o.footprint, 3))::geometry(MultiPolygon, 4326)), 0.00002)))) > 0
  )
  AND NOT EXISTS (
    SELECT 1
    FROM building o
    WHERE o.rnb_id <> simplified.rnb_id
      AND ST_Dimension(o.footprint) = 2
      AND (ST_Multi(ST_CollectionExtract(o.footprint, 3))::geometry(MultiPolygon, 4326)) && simplified.geom
      AND ST_Area(ST_Intersection(ST_MakeValid(simplified.geom), ST_MakeValid((ST_Multi(ST_CollectionExtract(o.footprint, 3))::geometry(MultiPolygon, 4326))))) > 0
  )
  AND NOT EXISTS (
    SELECT 1
    FROM building o
    WHERE o.rnb_id <> simplified.rnb_id
      AND ST_Dimension(o.footprint) = 2
      AND (ST_Multi(ST_CollectionExtract(o.footprint, 3))::geometry(MultiPolygon, 4326)) && simplified.original
      AND ST_Area(ST_Intersection(ST_MakeValid(simplified.original), ST_MakeValid((ST_Multi(ST_CollectionExtract(o.footprint, 3))::geometry(MultiPolygon, 4326))))) > 0
  )
UNION ALL
SELECT
  rnb_id,
  energy_label,
  construction_year,
  fallback.original AS geom,
  render_height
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
WHERE NOT (
    ST_IsValid(fallback.geom)
    AND ST_NumGeometries(fallback.geom) = ST_NumGeometries(fallback.original)
  )
  OR EXISTS (
    SELECT 1
    FROM building o
    WHERE o.rnb_id <> fallback.rnb_id
      AND ST_Dimension(o.footprint) = 2
      AND ST_SimplifyPreserveTopology((ST_Multi(ST_CollectionExtract(o.footprint, 3))::geometry(MultiPolygon, 4326)), 0.00002) && fallback.geom
      AND ST_Area(ST_Intersection(ST_MakeValid(fallback.geom), ST_MakeValid(ST_SimplifyPreserveTopology((ST_Multi(ST_CollectionExtract(o.footprint, 3))::geometry(MultiPolygon, 4326)), 0.00002)))) > 0
  )
  OR EXISTS (
    SELECT 1
    FROM building o
    WHERE o.rnb_id <> fallback.rnb_id
      AND ST_Dimension(o.footprint) = 2
      AND ST_SimplifyPreserveTopology((ST_Multi(ST_CollectionExtract(o.footprint, 3))::geometry(MultiPolygon, 4326)), 0.00002) && fallback.original
      AND ST_Area(ST_Intersection(ST_MakeValid(fallback.original), ST_MakeValid(ST_SimplifyPreserveTopology((ST_Multi(ST_CollectionExtract(o.footprint, 3))::geometry(MultiPolygon, 4326)), 0.00002)))) > 0
  )
  OR EXISTS (
    SELECT 1
    FROM building o
    WHERE o.rnb_id <> fallback.rnb_id
      AND ST_Dimension(o.footprint) = 2
      AND (ST_Multi(ST_CollectionExtract(o.footprint, 3))::geometry(MultiPolygon, 4326)) && fallback.geom
      AND ST_Area(ST_Intersection(ST_MakeValid(fallback.geom), ST_MakeValid((ST_Multi(ST_CollectionExtract(o.footprint, 3))::geometry(MultiPolygon, 4326))))) > 0
  )
  OR EXISTS (
    SELECT 1
    FROM building o
    WHERE o.rnb_id <> fallback.rnb_id
      AND ST_Dimension(o.footprint) = 2
      AND (ST_Multi(ST_CollectionExtract(o.footprint, 3))::geometry(MultiPolygon, 4326)) && fallback.original
      AND ST_Area(ST_Intersection(ST_MakeValid(fallback.original), ST_MakeValid((ST_Multi(ST_CollectionExtract(o.footprint, 3))::geometry(MultiPolygon, 4326))))) > 0
  );
