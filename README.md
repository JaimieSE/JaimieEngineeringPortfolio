# The Integration Lab

Engineering portfolio of Jaimie Ngu: a repository of the projects I have done, focusing on robotics, mechatronics and automation.

The site presents selected engineering work, technical investigations and interactive demonstrations. Case studies separate individual contributions from team outcomes, and mark work that is ongoing or unverified. Demonstrations are illustrative; recorded results are labelled separately.

## Development

Requires Node.js 22. The build downloads fonts from Google Fonts and self-hosts them.

| Command | Purpose |
|---|---|
| `npm ci` | Install |
| `npm run dev` | Local development at http://localhost:3000 |
| `npm run build` | Static export to `out/` |
| `npm run preview` | Serve `out/` at http://localhost:4173 |
| `npm run typecheck` | Type check |
| `npm test` | Unit tests |
| `npm run test:e2e` | Build, then run browser and accessibility tests (first run: `npx playwright install chromium`) |

## Project structure

- `app/`: routes
- `components/`: layout, case-study, diagram and simulation components
- `content/`: projects, incidents, skills, architecture and profile. Pages read all facts from here.
- `lib/`: shared types and simulation maths
- `tests/`: unit and browser tests

To add a project, add an entry to `content/projects.ts`. Unit tests check that every cross-reference resolves.

## Adding project media

`content/media.ts` lists every published picture and video. Pages pick media by project and slot, and the first match wins.

| Slot | Where it appears |
|---|---|
| `preview` | Project cards |
| `hero` | Top of the project page and its Workbench station. The Lite3 page has its own header and does not use this slot. |
| `detail` | "Photos and media" section of the project page, which appears once there is something to show |

To add a file:

1. Put it in `public/images/<project>/` or `public/videos/<project>/`.
2. Add an entry to `content/media.ts`:

   ```ts
   {
     project: "inverter", slots: ["detail"], kind: "photo", src: file("images/inverter/board.webp"), width: 2000, height: 1250,
     alt: "What the picture shows, for someone who cannot see it.", caption: "Short caption", owner: "mine",
   },
   ```

3. To replace a concept render, put the real entry above it with the same project and slot, then delete the render's entry and file once no slot uses them.
4. Run `npm test`. It checks that files exist and that every entry is labelled.

| Type | `kind` | Format and size |
|---|---|---|
| Photo | `photo` | WebP or JPEG, landscape, 2000 px wide, under about 400 KB. Remove location data first. |
| Video | `video` | MP4 (H.264), 1280 x 720 or 1920 x 1080, 10 to 30 seconds, under about 10 MB, no sound. Needs `poster: file("...")`, a still frame, and uses the `detail` slot only. |
| CAD picture | `cad-image` | WebP or PNG, 2000 px wide, plain background |
| Drawing | `drawing` | PNG or WebP of one sheet, 2500 px wide, white background |
| Screenshot | `screenshot` | PNG or WebP at original size |

`owner` says whose work is shown: `mine`, `team` or `teammate`. `concept` is only for renders that are not project hardware, and real material must never use it.

3D models go in `public/models/<project>/` as a GLB, with an entry in `content/assemblies.ts` that names each part and its owner. Use one named node per component, metres, Y up, and keep the file under about 5 MB.

## Mission replay recordings

The Lite3 page can replay one recorded run. No recording is published, so the page says so. A visitor can open a file from their own device; it is read in the browser and never uploaded.

A recording is one JSON file:

```json
{
  "title": "Run name",
  "source": "recorded",
  "pose": { "samples": [[0.0, 1.2, 3.4, 1.57], [0.1, 1.3, 3.4, 1.55]], "maxGap": 0.5 },
  "channels": [{ "name": "Computer temperature", "unit": "°C", "samples": [[0, 61.5], [1, null]] }],
  "events": [{ "t": 0.1, "label": "Navigation goal sent", "incident": "bb-005" }],
  "map": { "resolution": 0.05, "origin": [0, 0], "rows": ["####", "#..#", "#??#"] }
}
```

The numbers above only show the format. Times are seconds on one shared clock. Pose samples are `[t, x, y, yaw]` in metres and radians. Use `"source": "synthetic"` for made-up data, which the replay then labels as such. Missing data is shown as missing, never filled in. The full rules are in `lib/telemetry.ts`.

The replay also opens sessions exported with **JSON** on the History page of the Lite3 Monitoring Dashboard. Simulator sessions are labelled as test data.

## Deployment

The site is a static export. Two build-time variables describe where it will live:

- `BASE_PATH`: path prefix, such as `/JaimieEngineeringPortfolio` for a GitHub Pages project site. Leave unset for a root domain.
- `SITE_URL`: full public URL without a trailing slash, used in the sitemap and metadata.

No deployment is configured.

## Assets and licences

Project material is published only where permitted. Third-party dependencies and assets retain their applicable licences and notices.
