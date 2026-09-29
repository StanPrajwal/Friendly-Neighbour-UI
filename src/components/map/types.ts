export interface MapCoordinate {
  latitude: number;
  longitude: number;
}

export interface MapMarker {
  id: string;
  latitude: number;
  longitude: number;
  title: string;
  subtitle?: string;
  category?: "cricket" | "football" | "multi" | "custom" | "user";
  data?: unknown;
}

export interface InteractiveMapProps {
  center?: MapCoordinate;
  zoom?: number;
  markers?: MapMarker[];
  selectedMarkerId?: string | null;
  onMarkerSelect?: (marker: MapMarker) => void;
  onMapClick?: (coord: MapCoordinate) => void;
  userLocation?: MapCoordinate | null;
  className?: string;
  interactive?: boolean;
}
