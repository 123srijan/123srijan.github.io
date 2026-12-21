# GameBox Arcade

GameBox Arcade is a browser-game website published with GitHub Pages at https://123srijan.github.io/.

## Current public library

- **15 original GameBox game listings:** Glyph Siege, Star Patrol, Prism Path, Tower Builder, Block Workshop, Snake Run, Bubble Burst, Fruit Swipe, Tic Tac Trio, Territory Trail, Firefly Frenzy, Turbo Drift, Desi Dialogue Duel, Streetlight Switch, and Stack Panic.
- **14 distinct core game designs:** Tower Builder and Stack Panic currently share the same stacking-game code and core mechanic. Both titles remain playable, but Tower Builder is kept out of search indexing to avoid a near-duplicate game page.
- **42 mini-game variations:** short entries built from nine shared mechanics. They are variations, not 42 independent game engines.
- **311 third-party partner catalogue entries:** supplied through the Playgama partner catalogue. They load only after a visitor selects the homepage's **Load 311 partner games** button, so the initial page prioritizes GameBox-created games. Partner content is served by its providers and is not represented as GameBox-owned content.

## Main pages

- `index.html`: original game library, search, categories, saved local preferences, and on-demand partner catalogue.
- `games.html`: original game objectives, rules, and controls.
- `mini-games.html`: mini-game titles grouped by their shared mechanics.
- `faq.html`: visitor questions about games, local storage, partner titles, privacy, and support.
- `about.html`, `contact.html`, `privacy.html`, `terms.html`, and `copyright.html`: site identity, support route, privacy disclosures, usage terms, and ownership information.
- `sitemap.xml` and `robots.txt`: crawl discovery and indexing guidance.
- `ads.txt`: the current Google authorised-seller declaration.

## Game implementation

Each original game has a direct, crawlable game page with its own title, description, canonical URL, and instructions. The homepage links directly to these pages instead of sending visitors through the generic noindex player wrapper.

The three original games that use the shared legacy canvas engine—Fruit Swipe, Tic Tac Trio, and Territory Trail—have individual explanatory pages and open their playable canvas at `play.html?game=...`. The generic canvas engine page is noindexed; the individual guide pages are the indexable landing pages.

The 42 mini-games use `mini-games.js` and `mini-game.html`. The generic mini-game engine is noindexed; `mini-games.html` is the public, indexable guide. Partner and generic player wrappers are also noindexed.

## Development checks

The GitHub Actions workflow `.github/workflows/site-quality.yml` runs `scripts/site-audit.mjs` on pushes and pull requests. It checks JavaScript syntax, local HTML references, required metadata on indexable pages, JSON files, sitemap targets, robots.txt, and the AdSense publisher ID in ads.txt.

## Advertising status

The homepage contains the AdSense publisher library script and the repository contains a matching `ads.txt` seller record. No explicit AdSense display ad units are currently configured in the repository. Auto ads, privacy messages, and account-level site settings must be checked in the AdSense account. Do not insert ad units over gameplay or in a way that resembles game controls.

## Partner content

The partner catalogue is loaded from `playgama-games.json` only after the visitor requests it. The games are supplied by Playgama and their respective publishers. Confirm that the active partner agreement permits the current embed and distribution method, and review third-party content before monetising any page that displays it.
