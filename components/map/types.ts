export interface MapCamera {
  center: [number, number];
  zoom: number;
  pitch: number;
  bearing: number;
}

export interface CityMapConfig {
  camera: MapCamera;
  flyoverFrom: MapCamera;
  bounds: [number, number, number, number];
}

export interface PinFeature {
  slug: string;
  name: string;
  categoryKey: string;
  verified: boolean;
  hasVideo: boolean;
  score: number | null;
  lng: number;
  lat: number;
}

export interface MapLabels {
  skip: string;
  loading: string;
  noKey: string;
  reset: string;
  places: string;
  score: string;
  newLabel: string;
  open: string;
}
