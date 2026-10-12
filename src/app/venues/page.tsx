"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  MapPin,
  Navigation,
  Search,
  Filter,
  Plus,
  Compass,
  CheckCircle2,
  ExternalLink,
  Calendar,
  X,
  Loader2,
  ShieldCheck,
  AlertCircle,
  Target,
  Activity,
  Lightbulb,
  Check,
} from "lucide-react";
import { api } from "@/lib/api";
import { Venue } from "@/types";
import InteractiveMap from "@/components/map/InteractiveMap";
import { MapCoordinate, MapMarker } from "@/components/map/types";

const CITIES = ["Bengaluru", "Mumbai", "Delhi", "Hyderabad", "Chennai", "Pune"];
const SPORTS = ["All", "Cricket", "Football"];

export default function VenuesDiscoveryPage() {
  const router = useRouter();
  const [venues, setVenues] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters & State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSport, setSelectedSport] = useState("All");
  const [selectedCity, setSelectedCity] = useState("Bengaluru");
  const [userLocation, setUserLocation] = useState<MapCoordinate | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [selectedVenue, setSelectedVenue] = useState<Venue | null>(null);

  // Custom Ground Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [customForm, setCustomForm] = useState({
    name: "",
    address: "",
    city: "Bengaluru",
    latitude: 12.9716,
    longitude: 77.5946,
    supported_sports: ["Cricket"],
    amenities: ["Drinking Water"],
    description: "",
  });
  const [submittingGround, setSubmittingGround] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Map center state
  const [mapCenter, setMapCenter] = useState<MapCoordinate>({
    latitude: 12.9716,
    longitude: 77.5946,
  });
  const [zoomLevel, setZoomLevel] = useState(13);

  // Fetch Venues
  const loadVenues = async (loc?: MapCoordinate | null) => {
    try {
      setLoading(true);
      setError(null);
      const params: Parameters<typeof api.getVenues>[0] = {
        city: selectedCity,
        sport: selectedSport !== "All" ? selectedSport : undefined,
        search: searchQuery.trim() || undefined,
      };

      if (loc) {
        params.latitude = loc.latitude;
        params.longitude = loc.longitude;
        params.radius_km = 30.0;
      }

      const data = await api.getVenues(params);
      setVenues(data);

      if (data.length > 0 && !selectedVenue) {
        // Center map to first venue if no venue selected
        setMapCenter({
          latitude: data[0].latitude,
          longitude: data[0].longitude,
        });
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load venues");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVenues(userLocation);
  }, [selectedCity, selectedSport]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadVenues(userLocation);
  };

  // Browser Geolocation Trigger ("Locate Me")
  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }

    setLocationLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          latitude: Number(pos.coords.latitude.toFixed(6)),
          longitude: Number(pos.coords.longitude.toFixed(6)),
        };
        setUserLocation(coords);
        setMapCenter(coords);
        setZoomLevel(14);
        setLocationLoading(false);
        loadVenues(coords);
      },
      (err) => {
        setLocationLoading(false);
        console.warn("Geolocation permission error:", err);
        alert(
          "Could not detect your location. Please check browser location permissions or choose a city from the list."
        );
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  // Build markers for map
  const markers: MapMarker[] = useMemo(() => {
    return venues.map((venue) => {
      let category: MapMarker["category"] = "multi";
      if (
        venue.supported_sports.includes("Cricket") &&
        !venue.supported_sports.includes("Football")
      ) {
        category = "cricket";
      } else if (
        venue.supported_sports.includes("Football") &&
        !venue.supported_sports.includes("Cricket")
      ) {
        category = "football";
      }

      return {
        id: venue.id,
        latitude: venue.latitude,
        longitude: venue.longitude,
        title: venue.name,
        subtitle: `${venue.address} • ${venue.city}`,
        category,
        data: venue,
      };
    });
  }, [venues]);

  const handleMarkerSelect = (marker: MapMarker) => {
    const venue = venues.find((v) => v.id === marker.id) || null;
    setSelectedVenue(venue);
    if (venue) {
      setMapCenter({
        latitude: venue.latitude,
        longitude: venue.longitude,
      });
    }
  };

  const handleMapClick = (coord: MapCoordinate) => {
    // If add modal is open, update lat/long in modal form
    if (isAddModalOpen) {
      setCustomForm((prev) => ({
        ...prev,
        latitude: coord.latitude,
        longitude: coord.longitude,
      }));
    }
  };

  const handleCreateVenue = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmittingGround(true);
      setFormError(null);
      const created = await api.createVenue(customForm);
      setIsAddModalOpen(false);
      setVenues((prev) => [created, ...prev]);
      setSelectedVenue(created);
      setMapCenter({
        latitude: created.latitude,
        longitude: created.longitude,
      });
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : "Failed to add sports ground");
    } finally {
      setSubmittingGround(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black text-gray-900 dark:text-gray-100 pb-20">
      {/* Header */}
      <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-4 py-4 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Compass className="w-6 h-6 text-emerald-600" />
              Sports Grounds Discovery
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">
              Explore authentic local pitches, turfs, and stadiums with map directions
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={handleLocateMe}
              disabled={locationLoading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 hover:bg-blue-100 border border-blue-200 dark:border-blue-900 transition-colors"
            >
              {locationLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Navigation className="w-4 h-4" />
              )}
              Locate Me
            </button>

            <button
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Ground
            </button>
          </div>
        </div>

        {/* Filters Bar */}
        <div className="max-w-7xl mx-auto mt-3.5 flex flex-wrap items-center gap-2.5">
          {/* Search Input */}
          <form onSubmit={handleSearchSubmit} className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search ground name or locality..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 text-xs rounded-xl bg-gray-100 dark:bg-gray-800 border border-transparent focus:border-emerald-500 focus:outline-hidden"
            />
          </form>

          {/* City Selector */}
          <select
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:outline-hidden"
          >
            {CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          {/* Sport Filter Tabs */}
          <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
            {SPORTS.map((sport) => (
              <button
                key={sport}
                onClick={() => setSelectedSport(sport)}
                className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors ${
                  selectedSport === sport
                    ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-xs"
                    : "text-gray-500 hover:text-gray-900"
                }`}
              >
                {sport === "Cricket" ? (
                  <span className="inline-flex items-center gap-1">
                    <Target className="w-3 h-3 text-amber-500" /> Cricket
                  </span>
                ) : sport === "Football" ? (
                  <span className="inline-flex items-center gap-1">
                    <Activity className="w-3 h-3 text-emerald-500" /> Football
                  </span>
                ) : (
                  "All Sports"
                )}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Content Layout */}
      <main className="max-w-7xl mx-auto px-4 py-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Interactive Map & Details */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          <div className="bg-white dark:bg-gray-900 rounded-3xl p-3 border border-gray-200 dark:border-gray-800 shadow-xs relative">
            <InteractiveMap
              center={mapCenter}
              zoom={zoomLevel}
              markers={markers}
              selectedMarkerId={selectedVenue?.id}
              onMarkerSelect={handleMarkerSelect}
              onMapClick={handleMapClick}
              userLocation={userLocation}
              className="h-[480px] w-full rounded-2xl"
            />

            {/* Map Legend & Count Badge */}
            <div className="absolute top-6 right-6 z-10 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-gray-200 dark:border-gray-800 text-[11px] font-medium shadow-md flex items-center gap-3">
              <span className="flex items-center gap-1 text-amber-500"><Target className="w-3 h-3" /> Cricket</span>
              <span className="flex items-center gap-1 text-emerald-500"><Activity className="w-3 h-3" /> Football</span>
              <span className="text-gray-400">|</span>
              <span className="text-gray-700 dark:text-gray-300">
                {venues.length} {venues.length === 1 ? "ground" : "grounds"}
              </span>
            </div>
          </div>

          {/* Selected Ground Detail Card */}
          {selectedVenue && (
            <div className="bg-white dark:bg-gray-900 rounded-3xl p-5 border border-emerald-500/40 shadow-md transition-all">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-lg font-bold">{selectedVenue.name}</h3>
                    {selectedVenue.is_verified && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400 px-2 py-0.5 rounded-full">
                        <ShieldCheck className="w-3 h-3" /> Verified Ground
                      </span>
                    )}
                    {selectedVenue.distance_km !== undefined && selectedVenue.distance_km !== null && (
                      <span className="text-[10px] font-semibold bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-400 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {selectedVenue.distance_km} km away
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-gray-400" />
                    {selectedVenue.address}, {selectedVenue.city}
                  </p>

                  {selectedVenue.description && (
                    <p className="text-xs text-gray-600 dark:text-gray-300 mt-2 bg-gray-50 dark:bg-gray-800/60 p-2.5 rounded-xl border border-gray-100 dark:border-gray-800">
                      {selectedVenue.description}
                    </p>
                  )}
                </div>

                <button
                  onClick={() => setSelectedVenue(null)}
                  className="text-gray-400 hover:text-gray-600 p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Sports & Amenities */}
              <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-800 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-medium text-gray-400 mr-1">Sports:</span>
                  {selectedVenue.supported_sports.map((s) => (
                    <span
                      key={s}
                      className="px-2 py-0.5 text-[11px] font-semibold rounded-md bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 inline-flex items-center gap-1"
                    >
                      {s === "Cricket" ? (
                        <>
                          <Target className="w-3 h-3 text-amber-500" /> Cricket
                        </>
                      ) : s === "Football" ? (
                        <>
                          <Activity className="w-3 h-3 text-emerald-500" /> Football
                        </>
                      ) : (
                        s
                      )}
                    </span>
                  ))}

                  {selectedVenue.amenities.length > 0 && (
                    <>
                      <span className="text-[11px] font-medium text-gray-400 ml-2 mr-1">Amenities:</span>
                      {selectedVenue.amenities.map((a) => (
                        <span
                          key={a}
                          className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-medium rounded-md bg-gray-50 dark:bg-gray-800/80 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700"
                        >
                          <Check className="w-2.5 h-2.5 text-emerald-400" /> {a}
                        </span>
                      ))}
                    </>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${selectedVenue.latitude},${selectedVenue.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Directions
                  </a>

                  <Link
                    href={`/matches/create?venue_id=${selectedVenue.id}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    Organize Match Here
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Venue Directory Cards */}
        <div className="lg:col-span-4 flex flex-col gap-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-bold uppercase tracking-wider text-gray-500">
              Grounds Directory ({venues.length})
            </h2>
            {userLocation && (
              <span className="text-[11px] font-medium text-blue-600 dark:text-blue-400">
                Sorted by distance
              </span>
            )}
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center p-12 bg-white dark:bg-gray-900 rounded-3xl border border-gray-200 dark:border-gray-800 text-gray-400 gap-2">
              <Loader2 className="w-6 h-6 animate-spin text-emerald-600" />
              <p className="text-xs">Finding available grounds...</p>
            </div>
          ) : error ? (
            <div className="p-4 bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 text-xs rounded-2xl border border-red-200 dark:border-red-900 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          ) : venues.length === 0 ? (
            <div className="p-8 text-center bg-white dark:bg-gray-900 rounded-3xl border border-gray-200 dark:border-gray-800 text-gray-500">
              <Compass className="w-8 h-8 mx-auto text-gray-300 mb-2" />
              <p className="text-sm font-semibold">No grounds found</p>
              <p className="text-xs text-gray-400 mt-1">
                Try selecting another city or adding a custom community pitch!
              </p>
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-emerald-600 text-white"
              >
                <Plus className="w-3.5 h-3.5" /> Add Ground Now
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5 max-h-[620px] overflow-y-auto pr-1">
              {venues.map((venue) => {
                const isSelected = selectedVenue?.id === venue.id;
                return (
                  <div
                    key={venue.id}
                    onClick={() => {
                      setSelectedVenue(venue);
                      setMapCenter({
                        latitude: venue.latitude,
                        longitude: venue.longitude,
                      });
                    }}
                    className={`p-3.5 rounded-2xl cursor-pointer transition-all border ${
                      isSelected
                        ? "bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-500 ring-2 ring-emerald-500/20 shadow-xs"
                        : "bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-1.5">
                          <h4 className="font-bold text-xs line-clamp-1">{venue.name}</h4>
                          {venue.is_verified && (
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          )}
                        </div>
                        <p className="text-[11px] text-gray-500 mt-0.5 line-clamp-1">
                          {venue.address}
                        </p>
                      </div>

                      {venue.distance_km !== undefined && venue.distance_km !== null && (
                        <span className="shrink-0 text-[10px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 rounded-full">
                          {venue.distance_km} km
                        </span>
                      )}
                    </div>

                    <div className="mt-2.5 flex items-center justify-between text-[10px]">
                      <div className="flex items-center gap-1">
                        {venue.supported_sports.map((s) => (
                          <span
                            key={s}
                            className="bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 px-1.5 py-0.5 rounded-md font-medium inline-flex items-center gap-1"
                          >
                            {s === "Cricket" ? (
                              <>
                                <Target className="w-2.5 h-2.5 text-amber-500" /> Cricket
                              </>
                            ) : s === "Football" ? (
                              <>
                                <Activity className="w-2.5 h-2.5 text-emerald-500" /> Football
                              </>
                            ) : (
                              s
                            )}
                          </span>
                        ))}
                      </div>

                      <span className="text-emerald-600 dark:text-emerald-400 font-semibold hover:underline">
                        View details →
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Add Custom Ground Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 rounded-3xl max-w-lg w-full p-6 border border-gray-200 dark:border-gray-800 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <MapPin className="w-5 h-5 text-emerald-600" />
                Add Community Sports Ground
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 text-xs rounded-xl border border-red-200">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateVenue} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold mb-1 text-gray-700 dark:text-gray-300">
                  Ground Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. HSR Sector 1 Community Turf"
                  value={customForm.name}
                  onChange={(e) => setCustomForm({ ...customForm, name: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:outline-hidden focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1 text-gray-700 dark:text-gray-300">
                  Address / Locality *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Near BDA Complex, 19th Main"
                  value={customForm.address}
                  onChange={(e) => setCustomForm({ ...customForm, address: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:outline-hidden focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1 text-gray-700 dark:text-gray-300">
                    City *
                  </label>
                  <select
                    value={customForm.city}
                    onChange={(e) => setCustomForm({ ...customForm, city: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:outline-hidden"
                  >
                    {CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1 text-gray-700 dark:text-gray-300">
                    Sports Available
                  </label>
                  <div className="flex gap-2 pt-1">
                    {["Cricket", "Football"].map((sport) => {
                      const checked = customForm.supported_sports.includes(sport);
                      return (
                        <button
                          type="button"
                          key={sport}
                          onClick={() => {
                            const updated = checked
                              ? customForm.supported_sports.filter((s) => s !== sport)
                              : [...customForm.supported_sports, sport];
                            if (updated.length > 0) {
                              setCustomForm({ ...customForm, supported_sports: updated });
                            }
                          }}
                          className={`px-2.5 py-1 text-xs rounded-lg font-medium border inline-flex items-center gap-1.5 ${
                            checked
                              ? "bg-emerald-50 border-emerald-500 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                              : "border-gray-200 dark:border-gray-700 text-gray-500"
                          }`}
                        >
                          {sport === "Cricket" ? (
                            <>
                              <Target className="w-3 h-3 text-amber-500" /> Cricket
                            </>
                          ) : (
                            <>
                              <Activity className="w-3 h-3 text-emerald-500" /> Football
                            </>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Coordinates */}
              <div className="grid grid-cols-2 gap-3 bg-gray-50 dark:bg-gray-800/50 p-3 rounded-2xl border border-gray-100 dark:border-gray-800">
                <div>
                  <label className="block text-[11px] font-medium text-gray-500 mb-1">
                    Latitude (-90 to 90)
                  </label>
                  <input
                    type="number"
                    step="0.000001"
                    required
                    value={customForm.latitude}
                    onChange={(e) =>
                      setCustomForm({ ...customForm, latitude: parseFloat(e.target.value) || 0 })
                    }
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-gray-500 mb-1">
                    Longitude (-180 to 180)
                  </label>
                  <input
                    type="number"
                    step="0.000001"
                    required
                    value={customForm.longitude}
                    onChange={(e) =>
                      setCustomForm({ ...customForm, longitude: parseFloat(e.target.value) || 0 })
                    }
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700"
                  />
                </div>
                <p className="col-span-2 text-[10px] text-gray-400 flex items-center gap-1">
                  <Lightbulb className="w-3 h-3 text-amber-400 shrink-0" />
                  Tip: You can click anywhere on the background map to automatically capture exact coordinates!
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1 text-gray-700 dark:text-gray-300">
                  Amenities
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {["Floodlights", "Parking", "Drinking Water", "Washrooms", "Changing Rooms", "Turf"].map(
                    (item) => {
                      const active = customForm.amenities.includes(item);
                      return (
                        <button
                          type="button"
                          key={item}
                          onClick={() => {
                            const updated = active
                              ? customForm.amenities.filter((a) => a !== item)
                              : [...customForm.amenities, item];
                            setCustomForm({ ...customForm, amenities: updated });
                          }}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] rounded-md border ${
                            active
                              ? "bg-blue-50 border-blue-500 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                              : "border-gray-200 dark:border-gray-700 text-gray-400"
                          }`}
                        >
                          {active ? (
                            <Check className="w-3 h-3" />
                          ) : (
                            <Plus className="w-3 h-3" />
                          )}
                          {item}
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1 text-gray-700 dark:text-gray-300">
                  Description / Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Notes about ground condition, turf quality, or gate entry..."
                  value={customForm.description}
                  onChange={(e) => setCustomForm({ ...customForm, description: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:outline-hidden"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingGround}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs"
                >
                  {submittingGround && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Save Sports Ground
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
