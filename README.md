<p align="center"><img src="silverlight-mark.svg" width="72" alt="Silverlight DevTech" /></p>

# Silverlight DevTech apps

A **Silverlight DevTech** project · © 2026 Silverlight DevTech. Source-available under the [PolyForm Noncommercial License 1.0.0](LICENSE.md).

The homepage at **https://lance6x5.github.io/** lists every Silverlight DevTech web app and links to each one. Each app is its own repo and GitHub Pages site under `https://lance6x5.github.io/<repo>/`.

## What's here

Plain static HTML, CSS and JS. There's no build step and no dependencies.

| File | Purpose |
|---|---|
| `index.html` | The page |
| `styles.css` | "Constellation" theme: dark sky, glass cards that glow in each app's brand colour |
| `main.js` | Renders the cards and category filter, and draws the twinkling starfield (respects reduced motion) |
| `fx.js`, `fx.css` | Motion layer: headline reveal, aurora, shooting stars, card tilt/glare, sliding filter pill, smooth filtering. Off with reduced motion or `?fx=off` |
| `intro.js`, `intro.css` | Loading intro with a curtain reveal (off with reduced motion or `?intro=off`) |
| `bg.js`, `bg.css` | Ten background scenes (Nebula, Orbits, Aurora, Synthwave, Constellation, Warp, Tides, Topo, Lava, plus Calm), shuffled on every refresh by default, click ripples, and the Background picker |
| `live.js`, `live.css` | Interactive layer: search (`/`), quick jump (Ctrl/Cmd+K), Surprise me, icon strip, hover glow, scroll progress, back-to-top, animated stats |
| `visits.js` | Anonymous visit counter shown in the footer |
| `apps.js` | **The app catalogue.** Add an entry here to list a new app |
| `icons/` | One SVG mark per app |
| `404.html` | Not-found page linking back home |
| `robots.txt`, `sitemap.xml` | Search-engine files for the whole domain (project sites can't serve their own `robots.txt`); `robots.txt` also points to Fileward's and Plotwise's own sitemaps |

## Feedback & ideas

The homepage has a **Feedback & ideas** section. Bug and feature links go to the chosen app's own repo; "Suggest a new app" uses the [New app idea](https://github.com/lance6x5/lance6x5.github.io/issues/new?template=app_idea.yml) form here; questions go to [Discussions](https://github.com/lance6x5/lance6x5.github.io/discussions). See [CONTRIBUTING.md](CONTRIBUTING.md) for the triage flow.

## Adding an app

1. Copy the app's logo mark into `icons/<brand>.svg`.
2. Add an entry to `APPS` in `apps.js` with `id` (repo name), `name`, `icon`, `color`, `cat`, `tagline` and `blurb`.
3. Add its URL to `sitemap.xml`, and add the app to the "Which app?" dropdowns in `.github/ISSUE_TEMPLATE/bug_report.yml` and `feature_request.yml`.
4. Bump `SITE.version` in `apps.js` and the `?v=` query on the asset links in `index.html`, add a `CHANGELOG.md` entry, commit and push. GitHub Pages publishes `main` automatically.

## Local preview

```bash
python -m http.server 8000
```

Then open http://localhost:8000.

## Privacy

The homepage loads only its own files, plus one anonymous visit count via the open-source [Abacus](https://github.com/JasonLovesDoggo/abacus) counter (`visits.js`): one count per browser session, nothing counted when Do Not Track or Global Privacy Control is on, no cookies, no page data sent. The request reveals your IP address to the counter service like any web request; the count is approximate (includes bots) and public. No third-party fonts or other analytics.

## License

Free for personal, educational, research, nonprofit and other noncommercial use under the PolyForm Noncommercial License 1.0.0. Commercial use requires a separate commercial license from Silverlight DevTech; ask via a GitHub issue. Anyone redistributing must keep `LICENSE.md` and its `Required Notice` line. This is source-available, not OSI open source.

## Trademarks

Silverlight DevTech, the app names (Bridgewise, Burnrate, Spanscope, Promptvault, Hushscribe, Clearcut, Folio, Duelbench, Statuscraft, Measure Twice, Hearthkeep, Gable, Trunkful, Moonpage, Chore Champs, Gravitas, Mnemos, Keystride, Earshot, Stepwise, Gatehouse, Plotwise, Fileward, Vellum, Bespoke, Veil, Glyph, Greenroom, Flipside, Brickshift, Mindspark, Gemfall, Tessera, Yearglow, Coinkeep, Simmer, Daystack, Keyhollow, Sigil, Handshake, Cadence, Meridian, Hueforge, Patternsmith, Reshape, Wayfare, Ledgerlight, Evenly, Stillpoint, Sunset, Dosewise, Zenith, R²z Aurora WLED, QRaft, Sealed) and their logos are trademarks of Silverlight DevTech. The license covers the code only, not the names or logos.

**Lazarus7** is listed here too but keeps its own [MIT License](https://github.com/lance6x5/Lazarus7/blob/main/LICENSE) (© 2026 lance6x5). Its card icon in `icons/lazarus7.svg` is a crop of its MIT-licensed logo. Lazarus7 is not affiliated with HP Inc.

**R²z Aurora WLED** and **Zenith** are proprietary (© 2026 Silverlight DevTech, all rights reserved; see each repo's LICENSE). Their card icons in `icons/` come from the apps themselves. Neither repo has issue forms, so their feedback goes to this repo.
