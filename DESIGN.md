# Website Design System and Content Guide

This file explains how the betaflight.com design system works, where the homepage content lives and how to update it. For setting up a local copy, see [README.md](README.md).

## Architecture

The site stays on Docusaurus 3. The homepage, navigation and footer are custom React components that use the design tokens below. The docs and blog use the standard Docusaurus theme, styled with the same tokens. The site is dark only: there is no light theme and no theme switch.

These decisions keep the site simple to maintain:

- **No second framework.** Astro or a separate marketing site would mean two builds, two deploys and two places for contributors to learn. Docusaurus gives us the docs and the blog in one build.
- **Static data, refreshed at build time.** Statistics, hardware counts and release versions come from `src/data/site-data.json`. `npm run build` runs `scripts/fetch-site-data.mjs` first, which refreshes the file from GitHub and Cloud Build. If a request fails, the previous values stay, so an outage never breaks the build or shows a wrong number. Visitors' browsers do not call these APIs.
- **Docs URLs do not change.** Docs URLs come from file paths. Do not move or rename doc files without adding a redirect to `static/_redirects` (Cloudflare Pages format).
- **Search uses the Betaflight search API.** The search dialog (Ctrl+K or ⌘+K) queries `https://search.betaflight.com` (set `SEARCH_API_URL` to use another server). The index is built from the rendered site and uploaded on each deploy. If the API cannot be reached, the dialog falls back to the pages listed in the navigation and says so.
- **Self-hosted fonts.** Fonts are served from `static/fonts` and preloaded, so text does not move when they arrive. After you upgrade a `@fontsource` package, run `npm run fonts` and commit the files.

## Design Tokens

All colours, type, spacing and motion values are CSS custom properties in `src/css/tokens.css`. Use the tokens. Do not hard-code values.

| Token                                | Value            | Use                                                                             |
| :----------------------------------- | :--------------- | :------------------------------------------------------------------------------ |
| `--bf-yellow`                        | `#FFBB00`        | The logo yellow. Primary buttons, active states, key highlights. Use sparingly. |
| `--bf-carbon`                        | `#0A0A0C`        | Main dark background                                                            |
| `--bf-graphite`                      | `#191C21`        | Alternate sections and panels                                                   |
| `--bf-titanium`                      | `#9299A3`        | Secondary text, captions, rules                                                 |
| `--bf-off-white`                     | `#F5F5F5`        | Text on dark backgrounds                                                        |
| `--bf-font-display`                  | Barlow Condensed | Uppercase headings                                                              |
| `--bf-font-body`                     | Inter            | Body text                                                                       |
| `--bf-font-mono`                     | JetBrains Mono   | Technical values, OSD text, code                                                |
| `--bf-display-lg`, `--bf-display-md` | fluid sizes      | Hero and section headings                                                       |
| `--bf-space-1` to `--bf-space-10`    | 4 px to 144 px   | Spacing                                                                         |
| `--bf-angle`                         | 1.75 rem         | The one diagonal used for section edges and button corners                      |

### Rules

- Yellow marks action and importance. Do not use it for decoration or large areas of text.
- Headings are uppercase Barlow Condensed. Body text is sentence case Inter. Do not use all caps for small labels.
- Every diagonal uses `--bf-angle`. Do not add other angles.
- Motion is limited to one page-load sequence (the hero) and responses to user actions. All animation stops when the visitor prefers reduced motion.
- Mark any illustrative graphic or data as illustrative, in visible text.

## Components

| Component         | File                                                                        | Use                                                               |
| :---------------- | :-------------------------------------------------------------------------- | :---------------------------------------------------------------- |
| `Section`         | `src/components/bf/Section.tsx`                                             | Page section with heading, lede, optional angled top edge (`cut`) |
| Buttons           | `.bf-button`, `.bf-button--primary`, `.bf-button--sm` in `src/css/base.css` | Calls to action                                                   |
| Text link         | `.bf-link`                                                                  | Inline call to action with a yellow underline                     |
| Icons             | `src/components/bf/Icons.tsx`                                               | GitHub, Discord, YouTube, RSS, external link                      |
| Navbar            | `src/theme/Navbar/Content`                                                  | Mega menus. Content comes from `src/data/navigation.json`         |
| Footer            | `src/theme/Footer`                                                          | Content comes from `src/data/navigation.json`                     |
| Sponsor rotation  | `src/components/Sponsors/SponsorRotation.tsx`                               | Sponsor banners from Cloud Build, loaded when scrolled into view  |
| Homepage sections | `src/components/Home/sections/*`                                            | One file and one CSS module for each section                      |

## Updating Content

| To change                       | Edit                                                                                                                                                                                             |
| :------------------------------ | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Navigation menus, footer links  | `src/data/navigation.json`. The mobile menu is generated from the same file.                                                                                                                     |
| "Built for every flight" panels | `src/data/flight-types.json`. Set `image` to `{ "src": "/img/…", "alt": "…" }` to replace the flight-path drawing with a photo.                                                                  |
| Betaflight App feature tabs     | `src/data/app-features.json`. Put screenshots in `static/img/app/` and set `image`. `src/data/app-screenshots.md` records how the current screenshots were made.                                 |
| Latest release highlights       | Add `src/data/releases/<line>.json` (copy `2026.12.json`) and list it in `src/data/releases/index.ts`. The homepage shows the release that matches the latest stable firmware version on GitHub. |
| Community showcase              | Add entries to `src/data/showcase.json`: `{ "title", "by", "kind", "href", "image": { "src", "alt" } }`. Only add content you have permission to use, and credit the owner.                      |
| Team                            | `src/json/team.json`, generated by `tools/team_generation.mjs`.                                                                                                                                  |
| Statistics                      | Automatic. To refresh them by hand, run `npm run site-data`. Set `GITHUB_TOKEN` to avoid the GitHub rate limit.                                                                                  |

## Testing

Before you open a pull request:

1. `npm run lint` and `npm run typecheck`.
2. `npm run build`. The build must finish with no broken links or anchors.
3. Look at the changed pages at desktop (1440 px) and phone (390 px) widths, using `npm run serve`.
4. Use the keyboard only: every menu, tab and control must work with Tab, Enter, Escape and the arrow keys, with a visible focus ring.
