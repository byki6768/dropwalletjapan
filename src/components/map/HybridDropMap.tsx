"use client";

import { useEffect, useState, type ComponentType } from "react";
import { googleMapsDirectionsUrl } from "@/lib/maps/googleMapsUrl";

export interface MapPin {
  id: string;
  lat: number;
  lng: number;
  label: string;
  color?: string;
}

interface HybridDropMapProps {
  center: { lat: number; lng: number };
  radiusKm?: number;
  pins: MapPin[];
  heightClassName?: string;
}

type MapViewProps = {
  center: { lat: number; lng: number };
  radiusKm: number;
  pins: MapPin[];
  onSelect: (pin: MapPin) => void;
};

/**
 * Zero-cost hybrid map: OSM via Leaflet (client-only) + Google Maps URL directions.
 * Dynamic import avoids Next.js SSR "window is not defined" crashes.
 */
export function HybridDropMap({
  center,
  radiusKm = 10,
  pins,
  heightClassName = "h-64",
}: HybridDropMapProps) {
  const [selected, setSelected] = useState<MapPin | null>(pins[0] ?? null);
  const [MapView, setMapView] = useState<ComponentType<MapViewProps> | null>(
    null,
  );

  useEffect(() => {
    let cancelled = false;
    void import("./LeafletMapInner").then((mod) => {
      if (!cancelled) setMapView(() => mod.LeafletMapInner);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (pins.length && !selected) setSelected(pins[0]);
  }, [pins, selected]);

  return (
    <div className="overflow-hidden rounded-2xl border border-black/5 bg-white shadow-sm" data-testid="hybrid-map">
      <div className={`relative w-full ${heightClassName}`}>
        {MapView ? (
          <MapView
            center={center}
            radiusKm={radiusKm}
            pins={pins}
            onSelect={setSelected}
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-canvas text-sm text-muted-ink">
            Loading map…
          </div>
        )}
      </div>

      {selected ? (
        <div className="border-t border-black/5 p-3" data-testid="map-bottom-sheet">
          <p className="text-sm font-semibold text-primary-ink">{selected.label}</p>
          <a
            className="mt-2 inline-flex min-h-11 items-center rounded-full bg-pop-coral px-4 text-sm font-semibold text-white"
            href={googleMapsDirectionsUrl({
              lat: selected.lat,
              lng: selected.lng,
              travelmode: "transit",
            })}
            target="_blank"
            rel="noreferrer"
            data-testid="google-maps-directions"
          >
            Open in Google Maps
          </a>
        </div>
      ) : null}
    </div>
  );
}
