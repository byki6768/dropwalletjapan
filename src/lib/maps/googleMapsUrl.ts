/** Open Google Maps centered on a place (no turn-by-turn from current location). */
export function googleMapsPlaceUrl(input: {
  lat: number;
  lng: number;
  label?: string;
}) {
  const query = input.label?.trim()
    ? `${input.label} @${input.lat},${input.lng}`
    : `${input.lat},${input.lng}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function googleMapsDirectionsUrl(input: {
  lat: number;
  lng: number;
  travelmode?: "transit" | "walking" | "driving";
}) {
  const mode = input.travelmode ?? "transit";
  return `https://www.google.com/maps/dir/?api=1&destination=${input.lat},${input.lng}&travelmode=${mode}`;
}

export function googleMapsMultiWaypointUrl(input: {
  stops: Array<{ lat: number; lng: number }>;
  travelmode?: "transit" | "walking" | "driving";
}) {
  if (!input.stops.length) return "https://www.google.com/maps";
  const mode = input.travelmode ?? "transit";
  const dest = input.stops[input.stops.length - 1];
  const waypoints = input.stops
    .slice(0, -1)
    .map((s) => `${s.lat},${s.lng}`)
    .join("|");
  const base = `https://www.google.com/maps/dir/?api=1&destination=${dest.lat},${dest.lng}&travelmode=${mode}`;
  return waypoints ? `${base}&waypoints=${encodeURIComponent(waypoints)}` : base;
}
