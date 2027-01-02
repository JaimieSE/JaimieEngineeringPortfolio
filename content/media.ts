import type { Media, MediaSlot } from "@/lib/types";
import dallegs from "@/public/images/concept/dallegs.webp";
import innowave from "@/public/images/concept/innowave.webp";
import inverter from "@/public/images/concept/inverter.webp";
import lite3 from "@/public/images/concept/lite3.webp";
import mazda from "@/public/images/concept/mazda-counter.webp";
import dallegsCad from "@/public/images/dallegs/whole.webp";

const concept = (project: string, image: { src: string; width: number; height: number }, slots: MediaSlot[]): Media => ({
  project, slots, kind: "concept", src: image.src, width: image.width, height: image.height, alt: "", caption: "Concept render, not project hardware", owner: "external",
});

/** Every published project picture. To replace a concept render, put the real file first for the same project and slot. */
export const media: Media[] = [
  {
    project: "dallegs", slots: ["preview"], kind: "cad-image", src: dallegsCad.src, width: dallegsCad.width, height: dallegsCad.height,
    alt: "CAD picture of the DalLegs robot: a box-shaped body on four curved legs, with an arm that ends in a wide roller brush.",
    caption: "Team CAD", owner: "team",
  },
  concept("lite3", lite3, ["preview"]),
  concept("innowave", innowave, ["preview", "hero"]),
  concept("mazda-counter", mazda, ["preview", "hero"]),
  concept("dallegs", dallegs, ["hero"]),
  concept("inverter", inverter, ["preview", "hero"]),
];

export const mediaFor = (project: string, slot: MediaSlot) => media.find((m) => m.project === project && m.slots.includes(slot));
