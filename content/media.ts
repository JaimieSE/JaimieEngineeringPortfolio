import type { Media, MediaSlot } from "@/lib/types";

/** Path of a file in public/. Plain paths, so videos work the same way as pictures. */
const file = (path: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/${path}`;

const concept = (project: string, slots: MediaSlot[]): Media => ({
  project, slots, kind: "concept", src: file(`images/concept/${project}.webp`), width: 1600, height: 1000, alt: "", caption: "Concept render, not project hardware", owner: "external",
});

/** Every published project picture. To replace a concept render, put the real file first for the same project and slot. */
export const media: Media[] = [
  {
    project: "lite3", slots: ["preview"], kind: "photo", src: file("images/lite3/stairs.webp"), width: 1080, height: 810,
    alt: "The Lite3 quadruped standing in front of a short set of metal stairs in the practice arena, with a wooden obstacle beside it.",
    caption: "The Lite3 in the challenge arena", owner: "team",
  },
  {
    project: "lite3", slots: ["hero"], kind: "video", src: file("videos/lite3/stairs.mp4"), poster: file("images/lite3/stairs.webp"), width: 1080, height: 810,
    alt: "The Lite3 quadruped walks up to a set of metal stairs, climbs them and walks down the other side.",
    caption: "The Lite3 climbs the stairs with no one controlling it, SUTD Legged Robot Challenge 2026", owner: "team",
  },
  {
    project: "lite3", slots: ["detail"], kind: "screenshot", src: file("images/lite3/nuc-temperature.webp"), width: 1500, height: 470,
    alt: "Two charts from one 14-minute run. The LiDAR scan rate holds at about 10 Hz, then falls to zero. The NUC temperature stays near 100 °C for the first five minutes, then settles around 80 °C.",
    caption: "Recorded on a 14-minute practice run: LiDAR scan rate and NUC temperature", owner: "team",
  },
  {
    project: "lite3", slots: ["detail"], kind: "screenshot", src: file("images/lite3/dashboard-simulator.webp"), width: 1512, height: 945,
    alt: "The monitoring dashboard in simulator mode: a map with the robot's trail, its pose, navigation state and diagnostics.",
    caption: "The monitoring dashboard, shown with simulated data. My concept and specification, built with AI coding tools", owner: "mine",
  },
  {
    project: "dallegs", slots: ["preview"], kind: "cad-image", src: file("images/dallegs/whole.webp"), width: 1140, height: 855,
    alt: "CAD picture of the DalLegs robot: a box-shaped body on four curved legs, with an arm that ends in a wide roller brush.",
    caption: "Team CAD", owner: "team",
  },
  {
    project: "dallegs", slots: ["hero"], kind: "photo", src: file("images/dallegs/rig.webp"), width: 1120, height: 860,
    alt: "The robot hanging inside an aluminium frame, with its black body and blue feet facing outwards and cables running down to a control box.",
    caption: "The robot on its test rig at the project showcase", owner: "team",
  },
  {
    project: "dallegs", slots: ["detail"], kind: "photo", src: file("images/dallegs/winch-wiring.webp"), width: 2000, height: 1500,
    alt: "Two blue motor drivers on a workbench, wired to an ESP32 board on a breadboard between them.",
    caption: "Two motor drivers wired to an ESP32 on the bench", owner: "mine",
  },
  {
    project: "dallegs", slots: ["detail"], kind: "screenshot", src: file("images/dallegs/control-page.webp"), width: 1920, height: 1012,
    alt: "Web page with a camera view of the brush on a dirty test panel, a status list, and buttons for the motors, arm, brush and water.",
    caption: "The web page used to operate the robot", owner: "team",
  },
  {
    project: "inverter", slots: ["preview"], kind: "photo", src: file("images/inverter/bridge.webp"), width: 1000, height: 625,
    alt: "Close view of four transistors on gold heatsinks, next to the large DC bus capacitor.",
    caption: "The transistor bridge on my inverter board", owner: "mine",
  },
  {
    project: "inverter", slots: ["hero"], kind: "photo", src: file("images/inverter/board.webp"), width: 2000, height: 1258,
    alt: "Hand-soldered inverter board: fuse, filter coil, rectifier and DC bus capacitor along the bottom right, four transistors on gold heatsinks on the left, and gate-driver chips on adapter boards along the top.",
    caption: "My hand-soldered inverter board", owner: "mine",
  },
  {
    project: "hive", slots: ["preview", "detail"], kind: "photo", src: file("images/hive/prototype.webp"), width: 920, height: 575,
    alt: "Prototype on a display table: a grey base carrying folded gold panels, next to a circuit board and the printed opening mechanism.",
    caption: "The prototype, with its electronics beside it", owner: "team",
  },
  {
    project: "hive", slots: ["detail"], kind: "cad-image", src: file("images/hive/unit.webp"), width: 1920, height: 1080,
    alt: "CAD picture of one unit with its blue solar panels partly unfolded above a white base.",
    caption: "One unit with its panels opening", owner: "team",
  },
  {
    project: "hive", slots: ["hero"], kind: "cad-image", src: file("images/hive/exploded.webp"), width: 1920, height: 1080,
    alt: "Exploded CAD picture: folded panels at the top, then the opening mechanism and its motor, a cover, and the base.",
    caption: "Exploded view: panels, opening mechanism, cover and base", owner: "team",
  },
  {
    project: "hive", slots: ["detail"], kind: "cad-image", src: file("images/hive/mechanism.webp"), width: 1920, height: 1080,
    alt: "CAD picture of the opening mechanism: a red plate with three curved slots over three rails.",
    caption: "The opening mechanism, with three rails and three arms", owner: "team",
  },
  {
    project: "colonoscopy-antenna", slots: ["preview", "hero"], kind: "photo", src: file("images/colonoscopy-antenna/antenna.webp"), width: 1280, height: 960,
    alt: "A small coiled wire antenna on a brass connector, next to a wrapped sweet of about the same size.",
    caption: "The antenna beside a wrapped sweet, for scale", owner: "team",
  },
  {
    project: "colonoscopy-antenna", slots: ["detail"], kind: "screenshot", src: file("images/colonoscopy-antenna/s11.webp"), width: 640, height: 480,
    alt: "Network analyser screen from 100 kHz to 3 GHz, with a marker at 907.57 MHz reading -10.05 dB.",
    caption: "Measured S11: −10.05 dB at 907.57 MHz", owner: "team",
  },
  {
    project: "colonoscopy-antenna", slots: ["detail"], kind: "screenshot", src: file("images/colonoscopy-antenna/pattern.webp"), width: 528, height: 529,
    alt: "Simulated radiation pattern drawn as a rounded orange shell around the coiled antenna.",
    caption: "Simulated radiation pattern", owner: "team",
  },
  {
    project: "pdfbot", slots: ["preview", "hero"], kind: "screenshot", src: file("images/pdfbot/retrieval.webp"), width: 2000, height: 1487,
    alt: "PDFbot showing the four passages of a PDF that best match a question, each with a match score.",
    caption: "Passages matched to a question, run without the answer model", owner: "mine",
  },
  concept("mazda-counter", ["preview", "hero"]),
];

export const mediaFor = (project: string, slot: MediaSlot) => media.find((m) => m.project === project && m.slots.includes(slot));
