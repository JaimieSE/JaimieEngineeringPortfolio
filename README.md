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

## Deployment

The site is a static export. Two build-time variables describe where it will live:

- `BASE_PATH`: path prefix, such as `/JaimieEngineeringPortfolio` for a GitHub Pages project site. Leave unset for a root domain.
- `SITE_URL`: full public URL without a trailing slash, used in the sitemap and metadata.

No deployment is configured.

## Assets and licences

Project material is published only where permitted. Third-party dependencies and assets retain their applicable licences and notices.
