CREATE VIEW "commune_map" AS
SELECT
  z.commune_code AS code,
  COALESCE(
    (
      SELECT a.city
      FROM address a
      WHERE a.commune_code = z.commune_code
      GROUP BY a.city
      ORDER BY count(*) DESC, a.city
      LIMIT 1
    ),
    'Commune ' || z.commune_code
  ) AS name,
  ST_Multi(ST_CollectionExtract(ST_Union(z.geom), 3))::geometry(MultiPolygon, 4326) AS geom
FROM iris_zone z
GROUP BY z.commune_code;
--> statement-breakpoint
CREATE VIEW "commune_label_map" AS
SELECT
  c.code,
  c.name,
  ST_PointOnSurface(c.geom)::geometry(Point, 4326) AS geom
FROM commune_map c;
