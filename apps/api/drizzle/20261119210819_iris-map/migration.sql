CREATE VIEW "iris_map" AS
SELECT
  z.code,
  z.name,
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
  ) AS commune,
  z.geom
FROM iris_zone z;
