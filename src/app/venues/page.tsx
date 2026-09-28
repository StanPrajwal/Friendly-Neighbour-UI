import React from "react";
import { MapPin } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";

export default function VenuesPage() {
  return (
    <div className="py-12">
      <EmptyState
        icon={MapPin}
        title="Interactive Map Venues Coming Soon in Phase 2"
        description="Geographic venue exploration with Mapbox / Leaflet and turf booking filters will launch in Phase 2."
      />
    </div>
  );
}
