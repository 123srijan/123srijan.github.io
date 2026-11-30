# GameBox original game roadmap

This roadmap counts a game as a distinct concept only when its main decisions and play loop differ. Changing a theme, title, or difficulty value does not create a new game. The 42 short entries in `mini-games.js` share nine reusable mechanics (tap, pop, catch, dodge, memory, match, timing, reaction, and arrow routing), so they are useful quick variations but are not counted as 42 distinct designs here.

## Existing distinct concepts

| Game | Core loop | Status |
| --- | --- | --- |
| Star Patrol | Aim and survive escalating shooter waves | Live |
| Prism Path | Rotate mirrors to route a light beam | Live |
| Cricket Cup | Time a bat swing against delivered balls | Live |
| Snake Run | Navigate a growing snake without collisions | Live |
| Bubble Burst | Match groups of bubbles with aimed shots | Live |
| Block Workshop | Fit shapes into a board and clear lines | Live |
| Tower Builder | Time moving platforms to stack a tower | Live |
| Fruit Swipe | Draw swipe paths through fruit targets | Live |
| Tic Tac Trio | Place marks against a strategic opponent | Live |
| Territory Trail | Claim space while avoiding exposed trails | Live |
| Ludo League | Race tokens around a dice-driven board | Live |
| Happy Glass | Draw barriers to guide flowing water | Live |
| Dragon Jump | Keep a jumping character clear of obstacles | Live |
| Chicken Crossing | Choose gaps through moving traffic lanes | Live |
| Skyline Sprint | Change runner lanes to collect and avoid hazards | Live |
| Turbo Drift | Steer cars around racing tracks | Live |
| Desi Dialogue Duel | Identify fictional speakers in a timed comedy quiz | Live |
| Streetlight Switch | Solve a lights-out grid through neighbor toggles | Live |
| Glyph Siege | Place and sell tower types to stop pathing enemy waves | Implemented in this batch |

## Next distinct concepts

These are design targets, not games already available on the website. Build and validate them in small batches before listing them as playable.

| # | Working title | Distinct play loop |
| --- | --- | --- |
| 20 | Vault Cipher | Deduce a hidden symbol code from exact and misplaced clues, with limited guesses. |
| 21 | Pocket Mini Golf | Set angle and power, bank shots off walls, and finish each hole under par. |
| 22 | Rail Yard Dispatcher | Switch track junctions and schedule trains to prevent collisions and deliver cargo. |
| 23 | Echo Cartographer | Use sonar pings with limited range to map a dark cave and find its exit. |
| 24 | Word Relay | Build linked words from letter tiles under category and turn limits. |
| 25 | Clockwork Heist | Move through a guard patrol grid, plan timing, collect keys, and escape unseen. |
| 26 | Orbit Sling | Use gravity wells and launch timing to sling a probe through checkpoints. |
| 27 | Rhythm Bridge | Place beats on a measure grid to make a character cross timed hazards. |
| 28 | Tiny Tactics | Draft a small team and resolve turn-based positioning, range, and cover battles. |
| 29 | Reef Keeper | Balance food, shelter, and species needs in a changing aquarium ecosystem. |
| 30 | Sand Lab | Combine falling materials and draw barriers to solve physics contraptions. |

## Delivery order

1. **Playable foundations:** finish and manually exercise Glyph Siege. Add Vault Cipher and Pocket Mini Golf next because they introduce deduction and trajectory physics.
2. **Systems and timing:** build Rail Yard Dispatcher, Echo Cartographer, and Rhythm Bridge with keyboard and touch controls.
3. **Planning and language:** add Word Relay, Clockwork Heist, and Tiny Tactics after their rules can be explained clearly on small screens.
4. **Simulation and physics:** add Reef Keeper and Sand Lab only after performance remains smooth on a mid-range phone.

Every release should have a dedicated game page, clear controls, a restart path, a win/loss state, responsive sizing, and a tested homepage/player route. Keep each game independent so loading one does not load the others. The current repository has no multiplayer service or accounts; these concepts are scoped as single-player browser games. A large catalog is a gradual production goal, not a claim that 100,000 handcrafted, distinct games can be generated or quality-checked in one change.
