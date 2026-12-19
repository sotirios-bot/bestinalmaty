import { customType, uuid } from "drizzle-orm/pg-core";
import { v7 as uuidv7 } from "uuid";

/** Time-ordered UUID primary key (better index locality than v4). */
export const id = () => uuid("id").primaryKey().$defaultFn(() => uuidv7());

/** Case-insensitive text (requires the citext extension). */
export const citext = customType<{ data: string }>({
  dataType: () => "citext",
});

/**
 * PostGIS geometry column. Values are EWKT on write (e.g. "SRID=4326;POINT(76.9 43.2)")
 * and hex EWKB on read; select with ST_AsGeoJSON(...) when you need coordinates.
 */
export const geometry = (name: string, kind: "Point" | "Polygon" | "MultiPolygon", srid = 4326) =>
  customType<{ data: string; driverData: string }>({
    dataType: () => `geometry(${kind},${srid})`,
  })(name);
