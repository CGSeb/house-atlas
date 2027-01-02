CREATE FUNCTION territory_bump_version() RETURNS trigger AS $body$
  BEGIN
    INSERT INTO territory_version (id, version)
    VALUES (1, 1)
    ON CONFLICT (id) DO UPDATE SET version = territory_version.version + 1;
    RETURN NULL;
  END;
  $body$ LANGUAGE plpgsql;

CREATE TRIGGER territory_version_after_iris_zone_change
  AFTER INSERT OR UPDATE OR DELETE OR TRUNCATE ON iris_zone
  FOR EACH STATEMENT EXECUTE FUNCTION territory_bump_version();

CREATE TRIGGER territory_version_after_building_change
  AFTER INSERT OR UPDATE OR DELETE OR TRUNCATE ON building
  FOR EACH STATEMENT EXECUTE FUNCTION territory_bump_version();

CREATE TRIGGER territory_version_after_energy_diagnosis_change
  AFTER INSERT OR UPDATE OR DELETE OR TRUNCATE ON energy_diagnosis
  FOR EACH STATEMENT EXECUTE FUNCTION territory_bump_version();
