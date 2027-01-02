import type { StationId } from "@/lib/types";

export const stations: { id: StationId; about: string; image?: string }[] = [
  { id: "arena", about: "Robotics: a robot that maps, plans and keeps itself safe while nobody drives it.", image: "lite3" },
  { id: "automation", about: "Automation: finding out why equipment fails, and counting small parts two ways.", image: "mazda-counter" },
  { id: "motion", about: "Mechatronics: motors, drivers and embedded code that move a load precisely.", image: "dallegs" },
  { id: "electronics", about: "Electronics: power conversion, solar supply and radio hardware.", image: "inverter" },
  { id: "software", about: "Software: bots, document search and hackathon builds." },
];
