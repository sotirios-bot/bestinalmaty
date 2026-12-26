import type { Photo } from "../types";

/**
 * Free-licensed photos (Wikimedia Commons), saved in public/photos. Keyed by
 * spot id, stay-area id, neighbourhood slug or history milestone.
 */
export const PHOTOS: Record<string, Photo> = {};
