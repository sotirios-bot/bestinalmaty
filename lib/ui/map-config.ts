import type { CityConfig } from "@/config/cities/schema";
import type { CityMapConfig } from "@/components/map/types";

export function mapConfig(city: CityConfig): CityMapConfig {
  const { center, zoom, pitch, bearing, flyoverFrom } = city.map;
  return { camera: { center, zoom, pitch, bearing }, flyoverFrom, bounds: city.bounds };
}
