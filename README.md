# GameBox Arcade

An original browser arcade hosted on GitHub Pages. Every game card opens a game on this site; there are no outbound game redirects.

- index.html, home.css, and home.js: animated, searchable, category-filtered game shelf
- arcade-player.html, arcade-player.css, and arcade-player.js: centered player with related games at the sides and below
- star-patrol/: 50-wave space war campaign with escalating enemy patterns and boss battles
- prism-path/: 60-level mirror puzzle
- cricket-cup/: timing-based six-ball cricket challenge with a detailed animated field
- snake-run/: classic keyboard and touch snake game with shaded animated garden visuals
- bubble-burst/: 60 progressive boards, with endless play after level 60
- block-workshop/: 60 progressively harder shape-placement levels plus endless play
- tower-builder/: precision tower-building arcade game
- mini-games.js: 42 short original arcade and puzzle games, including Arrow Escape Puzzle, with mode-specific goals and controls
- desi-dialogue-duel/: original timed comedy quiz with fictional characters, original one-liners, score streaks, and no film or celebrity assets
- chicken-crossing/: original lane-dodging road hopper
- skyline-runner/: original three-lane endless runner
- fruit-swipe/: original fruit slicing arcade game
- tic-tac-toe/: player versus a blocking/winning bot
- territory-trail/: original trail and territory game
- firefly-frenzy/: original 30-second night-garden catching game with animated fireflies and synthesized sound effects
- glyph-siege/: original tower-defense campaign with three tower roles, ten waves, boss rounds, pausing, selling, and restart
- turbo-drift/: original multi-track racing game with selectable cars, quick races, time trials, and a championship
- ludo-league/: original dice-and-token board game
- happy-glass/: original draw-to-guide-water puzzle
- privacy.html: disclosures for local game progress and Google services
- about.html, contact.html, terms.html, and copyright.html: site identity, contact route, usage terms, and original/partner game ownership notes
- 404.html: helpful recovery links for unavailable pages
- site-info.css: shared responsive styling for the site information pages
- ads.txt: existing AdSense seller declaration

## Playgama partner catalog

`playgama-games.json` contains 311 partner games: the original 61 plus 250 more from the signed-in Playgama catalog export. `playgama.js` creates searchable game cards and `arcade-player.html` plays the selected game on this site. The games are served by Playgama and its game partners, not hosted by this repository. The homepage renders 48 matching cards at a time; search and filters still cover the full catalog.

## Adding games

- **Partner catalog:** Export the catalog from the approved partner account and update `playgama-games.json`. Keep the provider's title, ID, HTTPS game URL, image, description, and genre fields. New game hosts must be reviewed and added to the allowlists in `playgama.js`, `playgama-play.js`, and `arcade-player.js`. Confirm the provider's distribution and advertising terms before monetizing those game pages.
- **Mini-game using an existing mechanic:** Add a definition to the `GAMES` list in `mini-games.js` with a unique ID, title, emoji, supported mode, category, and color. The homepage card and player link are generated from that list. The shared mode supplies controls and instructions.
- **New original game:** Add the playable game files and instructions, add its homepage card and player route, update the player's `owned` list and route map in `arcade-player.js`, and add its public URL to `sitemap.xml`.
- **Install on Android:** The homepage's Install app button offers browser installation as a progressive web app (PWA). This opens GameBox in an app-style window; it is not a downloadable APK. A signed Android APK requires a separate Android wrapper, signing key, and domain association setup.

Game cards are now paged to reduce the amount of page layout and interaction setup at once. Run `node --check` on changed JavaScript and verify any new internal links before publishing.

The new browser games are original GameBox creations. Desi Dialogue Duel uses fictional characters and newly written jokes; it does not include celebrity likenesses, movie dialogue, or copied game assets. The PWA keeps only a small local site shell for repeat visits and offline fallback; external partner games and ads are not cached.

## GDevelop open-source examples

`gdevelop-examples.html` is a searchable directory of the 120 free GDevelop examples listed in its official catalog. The page is branded as part of GameBox Arcade, but links to each original GDevelop project page for creator and license details. These entries are not local HTML5 game builds and are not labeled as GameBox originals. Before exporting any example into this site, review its individual license and asset terms, retain required credits, and verify the resulting build.

## Advertising

The homepage has five reserved display-ad placements. The GDevelop examples directory and Privacy page each have one optional banner placement. The player page has one space below the recommendation shelf, well away from active play. All are inactive placeholders until real ad units are installed; they do not earn revenue yet. See [AD-NETWORK-SETUP.md](AD-NETWORK-SETUP.md) for the AdSense-first plan and [PARTNER-NETWORK-SETUP.md](PARTNER-NETWORK-SETUP.md) for partner catalog details.

See [GAMEPLAY-GUIDE.md](GAMEPLAY-GUIDE.md) for the mini-game rules and controls, plus the distinction between original games and licensed partner titles.



## Original mini-game collection

Forty-two lightweight mini-game entries reuse nine basic mechanics (tap, pop, catch, dodge, memory, match, timing, reaction, and arrow routing) with different names, themes, and colors. They are variations, not 42 distinct game designs. The distinct original game concepts and a staged plan for the next eleven are tracked in [GAME-ROADMAP.md](GAME-ROADMAP.md). Glyph Siege is the next standalone game and is linked from the homepage and player recommendations.

Star Catcher, Bubble Pop Party, Fruit Flick, Cookie Catch, Meteor Dodge, Garden Dash, Penguin Paddle, Rocket Raccoon Run, Rainbow Runner, Coral Reef Dash, Pixel Memory, Starry Sequence, Color Comet, Music Memo, Gem Garden, Pocket Pairs, Ocean Pairs, Snack Match, Dino Match, Space Pairs, Perfect Pounce, Drum Beat Dash, Ice Cream Scoop, Goal Line Glory, Neon Stoplight, Quick Click Critter, Lightning Tap, Robot Reflex, Panda Pop, Cherry Chase, Sky Bubble Basket, Turtle Treasure, Cloud Catcher, Candy Catcher, Firework Frenzy, Little Lanterns, Jelly Jump, Pumpkin Popper, Snowflake Spark, Magic Mushroom Mix, Tiny Treasure Tap.
