-- Exécuté une seule fois, à la création du volume de la base.
-- L'image postgis/postgis installe aussi le géocodeur américain TIGER et la
-- topologie : inutiles ici, et Martin publierait leurs tables en tuiles.
DROP EXTENSION IF EXISTS postgis_tiger_geocoder CASCADE;
DROP EXTENSION IF EXISTS postgis_topology CASCADE;
DROP SCHEMA IF EXISTS tiger CASCADE;
DROP SCHEMA IF EXISTS tiger_data CASCADE;
DROP SCHEMA IF EXISTS topology CASCADE;
