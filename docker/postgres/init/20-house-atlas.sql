-- Runs once, when the database volume is created.
-- The postgis/postgis image also installs the US TIGER geocoder and topology:
-- unused here, and Martin would publish their tables as tiles.
DROP EXTENSION IF EXISTS postgis_tiger_geocoder CASCADE;
DROP EXTENSION IF EXISTS postgis_topology CASCADE;
DROP SCHEMA IF EXISTS tiger CASCADE;
DROP SCHEMA IF EXISTS tiger_data CASCADE;
DROP SCHEMA IF EXISTS topology CASCADE;
