# Changelog

All notable changes to the Silverlight DevTech homepage. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.39.0] - 2026-12-18

### Changed
- Twinkle Trail's card describes the redesigned app with the real Minnesota listings, route builder and report flows, and no longer says demo.

## [1.38.0] - 2026-12-18

### Added
- Twinkle Trail (Family): a finder and checklist for holiday light shows. Published as a demo preview while the real Minnesota listings are collected. Has its own card icon, sitemap entry, footer link and trademark entry, and works on the device.

## [1.37.0] - 2026-12-12

### Changed
- Gable's card mentions its new optional address suggestions, which fill in your climate from the address you pick.

## [1.36.0] - 2026-12-12

### Changed
- Refreshed the app cards so each one describes the app as it is today: the new designs (boarding passes, a taxi meter, a transit map, seed packets, a tarot table and more), new features such as undo, copy and print options, and the Design switch in Mindspark, Zenith, Aurora and Lazarus7. Ascendant lists its five looks, Yearglow has its new scrapbook tagline, and the Aurora card, footer link, trademark notes and issue forms now use the app's own name, Aurora.

## [1.35.0] - 2026-12-12

### Added
- Gable, a home-maintenance planner under Home: describe your house once and it builds a 12-month plan sized to your roof, gutters and windows, with checklists, trackers and smart suggestions. It has a card icon, sitemap entry, footer link and trademark entry, and works on the device.

## [1.34.0] - 2026-12-05

### Added
- Eight browser tools: Keyhollow (passwords), Sigil (hashes), Handshake (Bluetooth and USB inspector), Patternsmith (regex and JSON), Reshape (images and PDFs) under Tools; Cadence (connection tests) and Meridian (time zone planner) under Work; Hueforge (palettes and contrast) under Creative. Each has a card icon, sitemap entry, footer link and trademark entry, and works on the device.

## [1.33.0] - 2026-12-05

### Added
- Six new apps: Wayfare (mileage log) and Ledgerlight (receipt scanner) under Work; Evenly (split expenses), Stillpoint (focus timer), Sunset (subscription tracker) and Dosewise (medication reminders) under Life. Each has its own card icon, sitemap entry, footer link and trademark entry, and works on the device.

## [1.32.0] - 2026-12-04

### Changed
- App cards no longer show a "Source" link. Each card has just "Open app".

## [1.31.0] - 2026-12-04

### Added
- **Five more background scenes**, joining Nebula, Orbits, Aurora, Synthwave and Calm (ten animated scenes in all):
  - **Constellation:** a drifting web of glowing nodes (some in the app category colours) that reaches for your cursor and scatters when you click.
  - **Warp:** hyperspace streaks that speed up when you scroll or click.
  - **Tides:** layered ocean waves with a shimmering reflection under a setting sun, a rising moon or a dawn sun.
  - **Topo:** a GPU-drawn glowing contour map that slowly reshapes itself and ripples when you click.
  - **Lava:** GPU metaballs that merge, split and chase your cursor.
- Each has a new palette or layout on every refresh, joins the Shuffle rotation, and has a preview in the Background menu (which now scrolls). The GPU scenes share one WebGL context; if a shader cannot compile, that scene falls back to Orbits.

### Changed
- Card version badges refreshed (ResumeWrite 1.21.0 to 1.29.1, Ascendant 1.19.0 to 1.21.0).

## [1.30.0] - 2026-12-03

### Added
- **Loading intro** (`intro.js`, `intro.css`): the Ag tile pops in with planets orbiting it, the wordmark spreads, a progress bar fills while the page really loads, then a two-part curtain opens on the page. The headline, app count and cards start as it opens, and the background scene blooms in. Click, tap or press any key to skip. Off with reduced motion or `?intro=off`.
- **A different background on every refresh.** "Shuffle" is now the default: each visit picks a different scene than last time (never the same twice in a row) and a new palette and layout inside it: five Nebula palettes, three suns for Orbits (and either side of the page), four Aurora colour sets, three Synthwave skies.
- The Background menu has a Shuffle option. Picking a scene pins it; picking Shuffle goes back. `B` now peeks at the next scene for this visit only.
- **More dynamic backgrounds:** clicking empty space sends a ripple through every scene and a real shockwave through the Nebula; the view drifts gently on its own when there is no pointer (touch, or an idle mouse), and eases toward the cursor otherwise.

### Changed
- The share-preview text no longer says "Forty-one" apps.
- Card version badges refreshed.

## [1.29.0] - 2026-12-03

### Added
- Five switchable background scenes (`bg.js`, `bg.css`): **Nebula** (a WebGL shader of living clouds that follows the cursor and glows in the colour of the app you hover), **Orbits** (planets in each category's colour circling a star, with an asteroid belt and comets), **Aurora** (northern-lights curtains over a mountain ridge), **Synthwave** (a neon sun and a rushing grid) and **Calm**. All react to the cursor and scroll.
- A "Background" button (bottom-left) and the `B` key switch scenes; the choice is remembered on the device only. `?scene=orbits` (etc.) overrides it.
- With reduced motion each scene renders as a still image. Hidden tabs pause, Nebula runs at half resolution and 30 fps, and if WebGL is unavailable Nebula falls back to Orbits.

### Changed
- Card version badges refreshed (for example Ascendant 1.11.0 to 1.15.1).

## [1.28.0] - 2026-12-03

### Added
- Instant search across all apps (press `/`), with a "suggest it as a new app" shortcut when nothing matches. `?q=` pre-fills it.
- Quick jump palette (Ctrl/Cmd + K): fuzzy-find any app, arrow keys to move, Enter to open, Ctrl/Cmd + Enter for a new tab.
- "Surprise me": a slot-machine shuffle across the cards that lands on a random app.
- A scrolling strip of every app icon (pauses on hover), a background glow that takes the hovered card's colour, a scroll progress bar, a back-to-top button, and stats that count up on scroll.
- Search, quick jump and Surprise me work with reduced motion on; only the decorative movement is turned off.

## [1.27.0] - 2026-12-02

### Added
- Motion layer (`fx.js`, `fx.css`): the headline rises in word by word, drifting aurora light with gentle pointer parallax, shooting stars and a soft cursor glow, the app count counts up, cards float in as you scroll and tilt in 3D with a pointer-following glare and a glowing animated border, a sliding filter pill, and smooth card reshuffles when filtering (View Transitions).
- All of it is off with prefers-reduced-motion, pauses in background tabs, skips pointer effects on touch devices, and can be disabled with `?fx=off`.

## [1.26.0] - 2026-12-02

### Added
- Anonymous visit counter in the footer (`visits.js`, open-source Abacus): one count per browser session, respects Do Not Track and Global Privacy Control, sends no page data, fails silently. README Privacy section updated.
- ResumeWrite (Work) and Ascendant (Learn) in the catalogue, the sitemap and the issue-form app dropdowns. Neither repo has issue forms yet, so their feedback comes here.

## [1.25.0] - 2026-12-01

### Added
- Each app card shows the app's current version. versions.json lists them, read from each app's repo (package.json, a version.js constant, its latest tag, or its changelog) by scripts/update-versions.mjs, and the Update app versions workflow refreshes it every 6 hours and whenever the catalogue changes.

## [1.24.0] - 2026-12-01

### Added
- Sealed (encrypted links and password tools) in the Tools category, the sitemap, the footer list and the issue-form app dropdowns, with its card icon. (Its catalogue entry and the 1.24.0 version number landed early, inside the 1.23.0 commit.)

## [1.23.0] - 2026-12-01

### Added
- Five Learn apps alongside Gravitas: Mnemos (spaced-repetition flashcards), Keystride (touch typing), Earshot (ear training), Stepwise (algorithms step by step) and Gatehouse (digital logic). Each is in the catalogue, the sitemap, the footer, the issue-form app dropdowns and the trademark list, with its own card icon.

## [1.22.0] - 2026-11-30

### Added
- Simmer (meal planner, recipe box and grocery list) in the Life category, the sitemap and the issue-form app dropdowns.

## [1.21.0] - 2026-11-30

### Added
- QRaft (QR code studio) in the Tools category, the sitemap and the issue-form app dropdowns; `robots.txt` lists its per-type sitemap. (Its icon landed early in commit 474fd9a.)

## [1.20.0] - 2026-11-30

### Added
- Five private, on-device apps: Vellum (document scanner), Bespoke (form photo and signature resizer), Veil (photo metadata remover) and Glyph (QR codes) under Tools, and Greenroom (pre-call camera and mic check) under Work. Each is in the catalogue, the sitemap, the footer, the issue-form app dropdowns and the trademark list, with its own card icon.

## [1.19.0] - 2026-11-30

### Added
- Coinkeep (budget and bills tracker) in the Life category, the sitemap and the issue-form app dropdowns.

## [1.18.0] - 2026-11-30

### Added
- Daystack (habit and streak tracker) in a new Life category, the sitemap and the issue-form app dropdowns. The app-idea form now lists all current categories.

## [1.17.0] - 2026-11-30

### Added
- Tessera (block grid puzzle), Family Arcade game 5, in the Games category, the sitemap and the issue-form app dropdowns. All five arcade games are now listed.

## [1.16.0] - 2026-11-27

### Added
- Moonpage (bedtime story studio, Family) in the sitemap and issue-form app dropdowns.

## [1.15.0] - 2026-11-27

### Added
- Folio (private doc chat, AI) in the sitemap and issue-form app dropdowns; `robots.txt` lists its sitemap.

## [1.14.0] - 2026-11-27

### Added
- Duelbench (model arena + AI cost calculator, AI) in the issue-form app dropdowns; the sitemap lists the arena and its /cost-calculator/ page, and `robots.txt` lists its sitemap.

## [1.13.0] - 2026-11-27

### Added
- Clearcut (background remover, AI) in the sitemap and issue-form app dropdowns; `robots.txt` lists its sitemap.

## [1.12.0] - 2026-11-27

### Added
- Gemfall (asteroid and gem catcher), Family Arcade game 4, in the Games category, the sitemap and the issue-form app dropdowns.

## [1.11.0] - 2026-11-27

### Added
- Brickshift (brick breaker) and Mindspark (memory and pattern games), Family Arcade games 2 and 3, in the Games category, the sitemap and the issue-form app dropdowns.

## [1.10.0] - 2026-11-27

### Added
- Hushscribe (private transcriber, AI) and Statuscraft (status report coach, Work), in the sitemap and the issue-form app dropdowns. `robots.txt` also lists Hushscribe's sitemap.

## [1.9.0] - 2026-11-27

### Added
- Flipside (gravity-flip runner), the first Family Arcade game, in a new Games category, the sitemap and the issue-form app dropdowns.

## [1.8.0] - 2026-11-27

### Added
- Plotwise (garden planner) in the Home category, the sitemap and the issue-form app dropdowns. `robots.txt` now also lists Plotwise's sitemap so its crop guides can be found.

## [1.7.0] - 2026-11-27

### Changed
- Uses the Silverlight DevTech company mark (the "47 Ag" periodic-table tile with the SILVERLIGHT / DEVTECH · EST. 2007 wordmark, as in Zenith) in the header, footer and site icon, replacing the interim crescent mark.

## [1.6.0] - 2026-11-27

### Added
- Zenith (2-year calisthenics program) in a new Fitness category, the sitemap and the issue-form app dropdowns. It is proprietary, noted in the footer; its feedback goes to this repo.

## [1.5.0] - 2026-11-27

### Added
- Fileward (private file toolkit) in the Tools category, and in the issue-form app dropdowns.
- Domain-wide `robots.txt` and `sitemap.xml`. `robots.txt` also lists Fileward's per-tool sitemap, since project sites can't serve their own.

## [1.4.0] - 2026-11-27

### Added
- R²z Aurora WLED (browser WLED controller) in the Home category, and in the issue-form app dropdowns. The footer notes it is proprietary.
- Card icons can be PNG as well as SVG.
- Apps whose repo has no issue forms (R²z Aurora WLED) send Bug/Feature feedback to this repo's forms, with the app name in the title.

## [1.3.0] - 2026-11-27

### Added
- Yearglow (year-in-review card maker) in a new "Creative" category, and in the issue-form app dropdowns.

### Changed
- "Feedback & ideas" is now a compact card in the app grid, the same size as an app tile, instead of a large section. Its app choice is kept when you change the category filter.

## [1.2.0] - 2026-11-27

### Added
- "Feedback & ideas" section: report a bug or request a feature (routed to the chosen app's own repo), suggest a new app, or ask a question. Linked from the hero.
- Issue forms on this repo: New app idea, plus bug and feature forms with a "Which app?" dropdown for when people aren't sure where to post.
- GitHub Discussions (Q&A, Ideas) and labels: idea, question, bug, enhancement, triage.
- CONTRIBUTING.md with where-to-post guide and triage flow.

## [1.1.1] - 2026-11-27

### Fixed
- The bottom of "big orbits." in the hero heading was clipped (gradient text only paints inside the heading box). The heading now has room for descenders.
- Stylesheet and script links carry a version query so browsers pick up updates immediately.

## [1.1.0] - 2026-11-27

### Added
- Lazarus7 (HP Stream 7 recovery wizard) in a new "Tools" category, with a square icon cropped from its logo. The footer and README note that Lazarus7 keeps its own MIT license.

### Changed
- Card icons load immediately instead of lazily (they are tiny SVGs), so they never appear blank.

## [1.0.1] - 2026-11-27

### Fixed
- Clicking anywhere on an app card (including "Open app") now opens the app. The card link only covered the top row before.

## [1.0.0] - 2026-11-27

### Added
- Homepage listing all Silverlight DevTech apps, with the "Constellation" theme: twinkling parallax starfield, glass cards glowing in each app's brand colour, and category filters (Work, AI, Home, Family, Learn, Tools).
- Each card links to the live app and its source repo.
- Silverlight DevTech mark, copyright, license and trademark notice in the footer.
- 404 page, PolyForm Noncommercial 1.0.0 license.

[Unreleased]: https://github.com/lance6x5/lance6x5.github.io/compare/v1.34.0...HEAD
[1.34.0]: https://github.com/lance6x5/lance6x5.github.io/compare/v1.33.0...v1.34.0
[1.33.0]: https://github.com/lance6x5/lance6x5.github.io/compare/v1.32.0...v1.33.0
[1.32.0]: https://github.com/lance6x5/lance6x5.github.io/compare/v1.31.0...v1.32.0
[1.31.0]: https://github.com/lance6x5/lance6x5.github.io/compare/v1.30.0...v1.31.0
[1.30.0]: https://github.com/lance6x5/lance6x5.github.io/compare/v1.29.0...v1.30.0
[1.29.0]: https://github.com/lance6x5/lance6x5.github.io/compare/v1.28.0...v1.29.0
[1.28.0]: https://github.com/lance6x5/lance6x5.github.io/compare/v1.27.0...v1.28.0
[1.27.0]: https://github.com/lance6x5/lance6x5.github.io/compare/v1.26.0...v1.27.0
[1.26.0]: https://github.com/lance6x5/lance6x5.github.io/compare/v1.25.0...v1.26.0
[1.25.0]: https://github.com/lance6x5/lance6x5.github.io/compare/v1.24.0...v1.25.0
[1.24.0]: https://github.com/lance6x5/lance6x5.github.io/compare/v1.23.0...v1.24.0
[1.23.0]: https://github.com/lance6x5/lance6x5.github.io/compare/v1.22.0...v1.23.0
[1.22.0]: https://github.com/lance6x5/lance6x5.github.io/compare/v1.21.0...v1.22.0
[1.21.0]: https://github.com/lance6x5/lance6x5.github.io/compare/v1.20.0...v1.21.0
[1.20.0]: https://github.com/lance6x5/lance6x5.github.io/compare/v1.19.0...v1.20.0
[1.19.0]: https://github.com/lance6x5/lance6x5.github.io/compare/v1.18.0...v1.19.0
[1.18.0]: https://github.com/lance6x5/lance6x5.github.io/compare/v1.17.0...v1.18.0
[1.17.0]: https://github.com/lance6x5/lance6x5.github.io/compare/v1.16.0...v1.17.0
[1.16.0]: https://github.com/lance6x5/lance6x5.github.io/compare/v1.15.0...v1.16.0
[1.15.0]: https://github.com/lance6x5/lance6x5.github.io/compare/v1.14.0...v1.15.0
[1.14.0]: https://github.com/lance6x5/lance6x5.github.io/compare/v1.13.0...v1.14.0
[1.13.0]: https://github.com/lance6x5/lance6x5.github.io/compare/v1.12.0...v1.13.0
[1.12.0]: https://github.com/lance6x5/lance6x5.github.io/compare/v1.11.0...v1.12.0
[1.11.0]: https://github.com/lance6x5/lance6x5.github.io/compare/v1.10.0...v1.11.0
[1.10.0]: https://github.com/lance6x5/lance6x5.github.io/compare/v1.9.0...v1.10.0
[1.9.0]: https://github.com/lance6x5/lance6x5.github.io/compare/v1.8.0...v1.9.0
[1.8.0]: https://github.com/lance6x5/lance6x5.github.io/compare/v1.7.0...v1.8.0
[1.7.0]: https://github.com/lance6x5/lance6x5.github.io/compare/v1.6.0...v1.7.0
[1.6.0]: https://github.com/lance6x5/lance6x5.github.io/compare/v1.5.0...v1.6.0
[1.5.0]: https://github.com/lance6x5/lance6x5.github.io/compare/v1.4.0...v1.5.0
[1.4.0]: https://github.com/lance6x5/lance6x5.github.io/compare/v1.3.0...v1.4.0
[1.3.0]: https://github.com/lance6x5/lance6x5.github.io/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/lance6x5/lance6x5.github.io/compare/v1.1.1...v1.2.0
[1.1.1]: https://github.com/lance6x5/lance6x5.github.io/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/lance6x5/lance6x5.github.io/compare/v1.0.1...v1.1.0
[1.0.1]: https://github.com/lance6x5/lance6x5.github.io/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/lance6x5/lance6x5.github.io/releases/tag/v1.0.0
