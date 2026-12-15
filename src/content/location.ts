/**
 * Location content. The project's coordinates are as supplied by the client.
 * Each place was checked against Google Maps (December 2026), and those added
 * for the full map against OpenStreetMap too. Distances are not typed in: they
 * are calculated from these coordinates.
 */
export interface Coordinates {
  lat: number;
  lon: number;
}

export interface Place extends Coordinates {
  id: string;
  name: string;
  category: "School" | "Hospital" | "Shopping" | "Leisure" | "Park" | "Transit";
  /** Which side of its pin the label sits, so neighbours do not collide. */
  labelSide: "above" | "below" | "below-right" | "left" | "right";
  /** What to search for on Google Maps. */
  query: string;
}

export const project: Coordinates = { lat: 18.480222, lon: 73.920139 };

const search = (query: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

/** Built from the coordinates. Replace with the client's own share link. */
export const projectMapsUrl = search(`${project.lat},${project.lon}`);

export const placeUrl = (place: Place) => search(place.query);

/** Great-circle (straight-line) distance from the project, in kilometres. */
export function distanceKm({ lat, lon }: Coordinates) {
  const rad = Math.PI / 180;
  const a =
    Math.sin(((lat - project.lat) * rad) / 2) ** 2 +
    Math.cos(project.lat * rad) * Math.cos(lat * rad) * Math.sin(((lon - project.lon) * rad) / 2) ** 2;
  return 2 * 6371.0088 * Math.asin(Math.sqrt(a));
}

export const locationIntro = {
  eyebrow: "The Location",
  heading: ["Connected to", "What Matters."],
  area: "Mohammadwadi, Pune",
  note: "Illustrative map – not to scale",
  method: "Distances are straight-line, not road distances.",
  radiiKm: [1, 3, 5],
} as const;

export const places: readonly Place[] = [
  { id: "hospital", name: "PBMA's H. V. Desai Eye Hospital", category: "Hospital", lat: 18.4731, lon: 73.924, labelSide: "right", query: "PBMA's H. V. Desai Eye Hospital Pune" },
  { id: "school", name: "Delhi Public School Pune", category: "School", lat: 18.465456, lon: 73.923633, labelSide: "right", query: "Delhi Public School Pune Mohammadwadi" },
  { id: "clinic", name: "Ruby Hall Clinic, Wanowrie", category: "Hospital", lat: 18.484937, lon: 73.904868, labelSide: "left", query: "Ruby Hall Clinic Wanowrie Pune" },
  { id: "resort", name: "The Corinthians Resort", category: "Leisure", lat: 18.463885, lon: 73.919444, labelSide: "below-right", query: "The Corinthians Resort and Club Pune" },
  { id: "mall", name: "Royale Heritage Mall", category: "Shopping", lat: 18.467402, lon: 73.906196, labelSide: "below", query: "Royale Heritage Mall Pune" },
  { id: "plaza", name: "Clover Hills Plaza", category: "Shopping", lat: 18.467446, lon: 73.901493, labelSide: "above", query: "Clover Hills Plaza NIBM Road Pune" },
  { id: "bishops", name: "The Bishop's Co-Ed School", category: "School", lat: 18.458381, lon: 73.915445, labelSide: "below", query: "The Bishop's Co-Ed School Undri Pune" },
  { id: "park", name: "Shivarkar Garden", category: "Park", lat: 18.498068, lon: 73.900238, labelSide: "left", query: "Vitthalrao Shivarkar Udyan Wanowrie Pune" },
  { id: "bus", name: "Hadapsar Gadital Bus Stand", category: "Transit", lat: 18.500287, lon: 73.93908, labelSide: "right", query: "Hadapsar Gadital Bus Stand Pune" },
  { id: "amanora", name: "Amanora Mall", category: "Shopping", lat: 18.51873, lon: 73.933735, labelSide: "right", query: "Amanora Mall Hadapsar Pune" },
];

/** Places within the map's 5 km ring, nearest first; `number` is the pin's number. */
export const nearby = places
  .map((place) => ({ ...place, km: distanceKm(place) }))
  .filter((place) => place.km <= 5)
  .sort((a, b) => a.km - b.km)
  .map((place, index) => ({ ...place, number: index + 1 }));

export type GroupId = "education" | "healthcare" | "shopping" | "leisure" | "connectivity";

export const groupOf: Record<Place["category"], GroupId> = {
  School: "education",
  Hospital: "healthcare",
  Shopping: "shopping",
  Leisure: "leisure",
  Park: "leisure",
  Transit: "connectivity",
};

export const placeGroups: readonly { id: GroupId; label: string }[] = [
  { id: "education", label: "Education" },
  { id: "healthcare", label: "Healthcare" },
  { id: "shopping", label: "Shopping" },
  { id: "leisure", label: "Leisure & Parks" },
  { id: "connectivity", label: "Connectivity" },
];

export const locationDescription = (projectName: string) =>
  `Thoughtfully positioned in Mohammadwadi, ${projectName} connects everyday living with essential destinations, education, healthcare and lifestyle conveniences.`;

export const groupedNearby = placeGroups
  .map((group) => ({ ...group, items: nearby.filter((place) => groupOf[place.category] === group.id) }))
  .filter((group) => group.items.length > 0);
