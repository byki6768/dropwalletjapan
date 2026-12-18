import { readFileSync, writeFileSync } from "node:fs";

const path = "src/lib/drops/mockDrops.ts";
let s = readFileSync(path, "utf8");

const coords = {
  shibuya: [35.6618, 139.7041],
  shinjuku: [35.6938, 139.7034],
  chuo: [35.6702, 139.772],
  minato: [35.6581, 139.7514],
  chiyoda: [35.6938, 139.7536],
};

s = s.replace(
  /areaCode: "([^"]+)",([\s\S]*?)distanceKm: ([0-9.]+),/g,
  (m, code, mid, dist) => {
    if (m.includes("lat:")) return m;
    const c = coords[code] ?? [35.68, 139.76];
    return `areaCode: "${code}",${mid}distanceKm: ${dist},\n    lat: ${c[0]},\n    lng: ${c[1]},`;
  },
);

writeFileSync(path, s);
console.log("patched lat/lng");
