CREATE VIEW "iris_label_map" AS
SELECT
  i.code,
  i.name,
  i.commune,
  ST_PointOnSurface(i.geom)::geometry(Point, 4326) AS geom
FROM iris_map i;
