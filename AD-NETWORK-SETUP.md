# Advertising status and safe implementation plan

## Current implementation

- The homepage loads the Google AdSense library for publisher `ca-pub-3642224896936056`.
- `ads.txt` contains the matching Google authorised-seller record: `google.com, pub-3642224896936056, DIRECT, f08c47fec0942fa0`.
- The repository does **not** currently contain explicit AdSense display ad-unit markup or configured ad-slot IDs. The presence of the library script alone is not evidence that display units are configured.
- Auto ads, privacy messages, account-level site approval, and the Policy Center must be checked inside the AdSense account; they cannot be confirmed from repository source.
- No other advertising network is integrated in the current site code.

## Before enabling ads

1. Wait until the site is approved in AdSense.
2. In AdSense, create the required ad units and copy the exact code generated for those units. Never invent an ad-slot ID.
3. Configure and publish the applicable privacy and consent messages in AdSense Privacy & messaging. For personalised ads in the EEA, UK, and Switzerland, use a Google-certified CMP integrated with the IAB Transparency and Consent Framework.
4. Keep ads visually distinct from game cards, controls, scores, and navigation. Do not use pop-ups, pop-unders, forced redirects, or automatic downloads.
5. Do not place ads on partner-game pages or alongside framed third-party content until the partner agreement and the applicable Google policies have been checked.
6. Keep the seller declaration in `ads.txt` matched to the publisher account. Add another seller only when the provider supplies its exact authorised-seller record.

## Game pages and ad placement

GameBox Arcade is designed around interactive play. Ads must not overlap a game board, cover controls, interrupt a round, or look like a Play, Download, or navigation button. Start with a small number of placements outside active gameplay and evaluate the actual visitor experience before adding more.

Google's H5 Games Ads product is a separate programme with its own integration requirements. Do not simulate rewarded ads or interstitials with ordinary display units.

## Account checks

- AdSense **Sites**: confirm the correct site entry and review status.
- AdSense **Policy center**: resolve any listed policy issue before enabling ads.
- AdSense **Privacy & messaging**: publish the consent messages appropriate to the site's audience and visitor regions.
- AdSense **ads.txt**: verify the file is detected and the publisher ID matches.
- Never click your own ads, ask others to click them, or buy traffic that generates artificial impressions.

## Important distinction

Repository checks can validate the publisher ID in the HTML and `ads.txt`, but they cannot verify account-level approval, Auto ads settings, CMP publication, actual ad delivery, or policy notifications. Those items must be checked in the authenticated AdSense account.

References:
- Google AdSense programme policies: https://support.google.com/adsense/answer/48182
- Google guidance for game pages: https://support.google.com/adsense/answer/2768340
- Google consent requirements: https://support.google.com/adsense/answer/13554116
- Google ads.txt guidance: https://support.google.com/adsense/answer/12171612
