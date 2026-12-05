# Whip Pop!

An original offline whip-physics game replacing Lexi Link: Word Trails. Same existing repository and `com.play.wordcon` App Store identity; entirely new runtime, name, art and gameplay. Previous Unity source is preserved in Git history at `legacy-lexi-link-before-whip-pop`.

## Three playgrounds
- **Tower Tumble** — knock toy blocks off the platform; a second direct tip strike breaks stubborn blocks. Progressive pyramid, arch and wall patterns.
- **Fruit Flurry** — 45-second combo challenge. Avoid bombs; three missed fruit/bombs ends the round.
- **Critter Rush** — boop toy rascals before they cross the guard lines. Survive 60 seconds or three escapes.

Grab only the circular whip base at the handle base. Swing wide, then reverse direction to send a wave through the tapered rope. Only the fast moving tip hits. No swipe-line substitutes. The heavy root is constrained to the direct finger anchor, the rope uses weighted position-based constraints at 120 Hz, targets use Matter.js, and swept tip collision prevents tunneling.

## Web
Play at https://whip-pop.pages.dev/ on its own free Cloudflare Pages project. Static assets only; no paid Workers, functions, analytics or advertising. `npm run deploy:web` uses a server-side Cloudflare token, never a browser credential.

## Development
`npm ci`, `npm test`, `npm run dev`, `npm run build`, `npx cap sync ios`. Browser acceptance: `node tests/whip-browser.cjs` with system Chromium (override `CHROMIUM`, `GAME_URL`). QA exposes read-only `whipObserve` only on development/explicit observe URL, never writes simulation state.

## iOS
Capacitor 8, iPhone portrait, iOS 16+, version 2.0, no ads/accounts/analytics/purchases. Local best scores, tower progression and settings. Haptics use the native Capacitor plugin. Existing App Store Connect app `6812286038`. Xcode 26/macOS 26 workflow `.github/workflows/whip-pop-ios.yml` generates native project via XcodeGen, compiles/runs Simulator UI acceptance, signs with existing protected signing assets, archives and uploads. It never publishes an IPA artifact or submits a public App Store release.

`PRODUCT.md` and `DESIGN.md` record product/design direction. `public/art/ASSETS.md` records original generated assets; font licenses and Matter.js/Capacitor licenses remain with the repository/packages. Historical Lexi acceptance records do not validate the new game.

## Control/layout correction (Alex, December 5)
All three gameplay areas occupy the upper screen. The lower region is reserved for the finger. No rendered handle, no angular handle or lever offset: the whip root follows the clamped finger directly. Tower platform is at logical y365, fruit stays above y455, critters at y205–305; finger base is constrained to y455–665.

## Sensitivity
Settings (home or pause) offers −200% to +200% drag sensitivity, remembered per device. The explicit curve is ¼× to 4×; default −100% is ½×. Off-centre grips do not jump the base. Only the actual simulated supersonic tip crack can hit; sensitivity never changes the speed-of-sound threshold.
