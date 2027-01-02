import type { StationId } from "@/lib/types";

export const stations: { id: StationId; about: string; image?: string }[] = [
  { id: "arena", about: "Navigation, mapping, sensor integration and safety.", image: "lite3" },
  { id: "automation", about: "Diagnostics, enclosures and measurement.", image: "mazda-counter" },
  { id: "motion", about: "Winches, G-code and embedded motion.", image: "dallegs" },
  { id: "electronics", about: "Power, renewables and RF.", image: "inverter" },
  { id: "software", about: "Bots, retrieval and hackathon builds." },
];
