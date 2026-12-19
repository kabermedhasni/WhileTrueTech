import { feature } from "topojson-client";
import type { Topology } from "topojson-specification";

export type LonLat = [number, number];
export type Country = { name: string; polygons: LonLat[][][] };

export const HOME: LonLat = [-15.9582, 18.0735]; // Nouakchott

// Keep each ring continuous across the 180th meridian (the South Pole edge is left alone).
function unwrap(ring: LonLat[]): LonLat[] {
  let shift = 0;
  return ring.map(([lon, lat], i) => {
    const jump = i ? lon - ring[i - 1][0] : 0;
    if (Math.abs(jump) > 180 && lat > -85) shift -= Math.sign(jump) * 360;
    return [lon + shift, lat];
  });
}

export function toCountries(world: unknown): Country[] {
  const topology = world as Topology;
  const collection = feature(topology, topology.objects.countries) as unknown as {
    features: { properties: { name: string }; geometry: { type: string; coordinates: never } }[];
  };
  return collection.features.map(({ properties, geometry }) => {
    const polygons = (geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates) as LonLat[][][];
    return { name: properties.name, polygons: polygons.map((rings) => rings.map(unwrap)) };
  });
}

function inRing(ring: LonLat[], lon: number, lat: number) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

export function countryAt(countries: Country[], lon: number, lat: number) {
  return countries.find((c) =>
    c.polygons.some(([outer, ...holes]) =>
      [lon, lon + 360, lon - 360].some((x) => inRing(outer, x, lat) && !holes.some((h) => inRing(h, x, lat))),
    ),
  )?.name;
}

export function km([lonA, latA]: LonLat, [lonB, latB]: LonLat) {
  const rad = Math.PI / 180;
  const a =
    Math.sin(((latB - latA) * rad) / 2) ** 2 +
    Math.cos(latA * rad) * Math.cos(latB * rad) * Math.sin(((lonB - lonA) * rad) / 2) ** 2;
  return Math.round(12742 * Math.asin(Math.sqrt(a)));
}
