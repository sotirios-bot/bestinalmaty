-- Vote score: lower bound of the Wilson score interval (95%), scaled 0–100.
-- Mirrors lib/votes/score.ts (tests check both agree). NULL when there are no votes.
CREATE OR REPLACE FUNCTION wilson_score(up integer, down integer)
RETURNS double precision
LANGUAGE sql IMMUTABLE PARALLEL SAFE AS $$
  SELECT CASE WHEN up + down = 0 THEN NULL ELSE
    100 * (
      (up::double precision / (up + down)) + 1.96 ^ 2 / (2 * (up + down))
      - 1.96 * sqrt(((up::double precision / (up + down)) * (1 - up::double precision / (up + down)) + 1.96 ^ 2 / (4 * (up + down))) / (up + down))
    ) / (1 + 1.96 ^ 2 / (up + down))
  END
$$;
--> statement-breakpoint

-- Finds the neighbourhood for a point: the smallest containing polygon, else the
-- nearest one within 300 m (flagged "nearest"), else none (flagged "none").
CREATE OR REPLACE FUNCTION neighbourhood_for_point(p_city uuid, p_point geometry, OUT neighbourhood_id uuid, OUT flag text)
LANGUAGE plpgsql STABLE AS $$
BEGIN
  SELECT n.id INTO neighbourhood_id
  FROM neighbourhoods n
  WHERE n.city_id = p_city AND ST_Contains(n.geom, p_point)
  ORDER BY ST_Area(n.geom) ASC
  LIMIT 1;
  IF neighbourhood_id IS NOT NULL THEN
    flag := NULL;
    RETURN;
  END IF;

  SELECT n.id INTO neighbourhood_id
  FROM neighbourhoods n
  WHERE n.city_id = p_city AND ST_DWithin(n.geom::geography, p_point::geography, 300)
  ORDER BY n.geom::geography <-> p_point::geography
  LIMIT 1;
  flag := CASE WHEN neighbourhood_id IS NULL THEN 'none' ELSE 'nearest' END;
END;
$$;
--> statement-breakpoint

CREATE OR REPLACE FUNCTION listings_set_neighbourhood()
RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE r record;
BEGIN
  IF TG_OP = 'INSERT' OR NEW.location IS DISTINCT FROM OLD.location THEN
    SELECT * INTO r FROM neighbourhood_for_point(NEW.city_id, NEW.location);
    NEW.neighbourhood_id := r.neighbourhood_id;
    NEW.neighbourhood_flag := r.flag;
  END IF;
  RETURN NEW;
END;
$$;
--> statement-breakpoint

DROP TRIGGER IF EXISTS listings_set_neighbourhood_trg ON listings;
--> statement-breakpoint
CREATE TRIGGER listings_set_neighbourhood_trg
BEFORE INSERT OR UPDATE OF location ON listings
FOR EACH ROW EXECUTE FUNCTION listings_set_neighbourhood();
--> statement-breakpoint

-- Re-runs the assignment for every listing in a city (after boundaries change).
-- Listings an admin assigned by hand (flag 'manual') are left alone.
CREATE OR REPLACE FUNCTION reassign_listing_neighbourhoods(p_city uuid)
RETURNS integer LANGUAGE plpgsql AS $$
DECLARE changed integer;
BEGIN
  WITH calc AS (
    SELECT l.id, r.neighbourhood_id, r.flag
    FROM listings l, LATERAL neighbourhood_for_point(l.city_id, l.location) r
    WHERE l.city_id = p_city AND l.neighbourhood_flag IS DISTINCT FROM 'manual'
  )
  UPDATE listings l SET neighbourhood_id = calc.neighbourhood_id, neighbourhood_flag = calc.flag
  FROM calc
  WHERE l.id = calc.id
    AND (l.neighbourhood_id IS DISTINCT FROM calc.neighbourhood_id OR l.neighbourhood_flag IS DISTINCT FROM calc.flag);
  GET DIAGNOSTICS changed = ROW_COUNT;
  RETURN changed;
END;
$$;
