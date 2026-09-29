"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import { InteractiveMapProps, MapCoordinate, MapMarker } from "./types";

function createMarkerIcon(marker: MapMarker, isSelected: boolean): L.DivIcon {
  let iconHtml = "🏟️";
  let bgClass = "bg-emerald-600";
  let borderClass = "border-white";

  if (marker.category === "cricket") {
    iconHtml = "🏏";
    bgClass = "bg-emerald-600";
  } else if (marker.category === "football") {
    iconHtml = "⚽";
    bgClass = "bg-blue-600";
  } else if (marker.category === "custom") {
    iconHtml = "📍";
    bgClass = "bg-amber-600";
  } else if (marker.category === "user") {
    return L.divIcon({
      className: "user-loc-icon",
      html: `
        <div class="relative flex items-center justify-center w-6 h-6">
          <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
          <span class="relative inline-flex rounded-full h-4 w-4 bg-blue-600 border-2 border-white shadow-md"></span>
        </div>
      `,
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    });
  }

  if (isSelected) {
    bgClass = "bg-rose-600 scale-125 z-50 ring-4 ring-rose-300";
    borderClass = "border-white shadow-xl";
  }

  return L.divIcon({
    className: "venue-custom-marker",
    html: `
      <div class="flex items-center justify-center w-8 h-8 rounded-full ${bgClass} ${borderClass} border-2 shadow-lg transition-transform duration-200 cursor-pointer text-sm">
        <span>${iconHtml}</span>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -18],
  });
}

export default function LeafletMap({
  center = { latitude: 12.9716, longitude: 77.5946 }, // Bengaluru default
  zoom = 13,
  markers = [],
  selectedMarkerId,
  onMarkerSelect,
  onMapClick,
  userLocation,
  className = "h-[450px] w-full rounded-2xl",
  interactive = true,
}: InteractiveMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [center.latitude, center.longitude],
        zoom: zoom,
        zoomControl: interactive,
        dragging: interactive,
        scrollWheelZoom: interactive,
        doubleClickZoom: interactive,
        touchZoom: interactive,
      });

      // Standard OpenStreetMap tiles (free, reliable, global coverage)
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(map);

      const markersGroup = L.layerGroup().addTo(map);
      markersLayerRef.current = markersGroup;
      mapInstanceRef.current = map;

      // Handle map clicks for custom pin drop
      if (onMapClick) {
        map.on("click", (e: L.LeafletMouseEvent) => {
          onMapClick({
            latitude: Number(e.latlng.lat.toFixed(6)),
            longitude: Number(e.latlng.lng.toFixed(6)),
          });
        });
      }
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update map view when center or zoom changes
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    mapInstanceRef.current.setView([center.latitude, center.longitude], zoom, {
      animate: true,
    });
  }, [center.latitude, center.longitude, zoom]);

  // Update markers
  useEffect(() => {
    if (!mapInstanceRef.current || !markersLayerRef.current) return;

    markersLayerRef.current.clearLayers();

    markers.forEach((marker) => {
      const isSelected = selectedMarkerId === marker.id;
      const icon = createMarkerIcon(marker, isSelected);

      const leafletMarker = L.marker([marker.latitude, marker.longitude], {
        icon,
      });

      // Tooltip/Popup
      leafletMarker.bindPopup(`
        <div class="text-xs p-1">
          <p class="font-bold text-gray-900">${marker.title}</p>
          ${marker.subtitle ? `<p class="text-gray-600 mt-0.5">${marker.subtitle}</p>` : ""}
        </div>
      `);

      leafletMarker.on("click", () => {
        if (onMarkerSelect) {
          onMarkerSelect(marker);
        }
      });

      markersLayerRef.current?.addLayer(leafletMarker);

      if (isSelected) {
        leafletMarker.openPopup();
      }
    });
  }, [markers, selectedMarkerId, onMarkerSelect]);

  // Update user location marker
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    if (userLocation) {
      const userMarkerItem: MapMarker = {
        id: "user-current-location",
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        title: "Your Location",
        category: "user",
      };
      const userIcon = createMarkerIcon(userMarkerItem, false);

      if (userMarkerRef.current) {
        userMarkerRef.current.setLatLng([userLocation.latitude, userLocation.longitude]);
      } else {
        userMarkerRef.current = L.marker([userLocation.latitude, userLocation.longitude], {
          icon: userIcon,
        }).addTo(mapInstanceRef.current);
        userMarkerRef.current.bindPopup("<strong>You are here</strong>");
      }
    } else if (userMarkerRef.current) {
      userMarkerRef.current.remove();
      userMarkerRef.current = null;
    }
  }, [userLocation]);

  return (
    <div className={`relative overflow-hidden border border-gray-200 dark:border-gray-800 ${className}`}>
      <div ref={mapContainerRef} className="h-full w-full z-0" />
    </div>
  );
}
