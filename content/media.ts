import type { Media, MediaSlot } from "@/lib/types";

/** Path of a file in public/. Plain paths, so videos work the same way as pictures. */
const file = (path: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/${path}`;

const concept = (project: string, slots: MediaSlot[]): Media => ({
  project, slots, kind: "concept", src: file(`images/concept/${project}.webp`), width: 1600, height: 1000, alt: "", caption: "Concept render, not project hardware", owner: "external",
});

/** Every published project picture. To replace a concept render, put the real file first for the same project and slot. */
export const media: Media[] = [
  {
    project: "dallegs", slots: ["preview"], kind: "cad-image", src: file("images/dallegs/whole.webp"), width: 1140, height: 855,
    alt: "CAD picture of the DalLegs robot: a box-shaped body on four curved legs, with an arm that ends in a wide roller brush.",
    caption: "Team CAD", owner: "team",
  },
  concept("lite3", ["preview"]),
  concept("innowave", ["preview", "hero"]),
  concept("mazda-counter", ["preview", "hero"]),
  concept("dallegs", ["hero"]),
  concept("inverter", ["preview", "hero"]),
];

export const mediaFor = (project: string, slot: MediaSlot) => media.find((m) => m.project === project && m.slots.includes(slot));
