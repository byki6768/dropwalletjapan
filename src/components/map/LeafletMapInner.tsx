"use client";

import { Circle, MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { MapPin } from "./HybridDropMap";

const pinIcon = new L.DivIcon({
  className: "",
  html: `<div style="width:14px;height:14px;border-radius:9999px;background:#FF5E6C;border:2px solid white;box-shadow:0 2px 8px rgba(15,23,42,.35)"></div>`,
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

export function LeafletMapInner({
  center,
  radiusKm,
  pins,
  onSelect,
}: {
  center: { lat: number; lng: number };
  radiusKm: number;
  pins: MapPin[];
  onSelect: (pin: MapPin) => void;
}) {
  return (
    <MapContainer
      center={[center.lat, center.lng]}
      zoom={12}
      scrollWheelZoom={false}
      className="h-full w-full"
      style={{ zIndex: 0 }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Circle
        center={[center.lat, center.lng]}
        radius={radiusKm * 1000}
        pathOptions={{
          color: "#FF5E6C",
          fillColor: "#FFE4E6",
          fillOpacity: 0.25,
          weight: 2,
        }}
      />
      {pins.map((pin) => (
        <Marker
          key={pin.id}
          position={[pin.lat, pin.lng]}
          icon={pinIcon}
          eventHandlers={{ click: () => onSelect(pin) }}
        >
          <Popup>{pin.label}</Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
