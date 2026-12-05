# Whip Pop! replacement acceptance

## Identity
Existing repository `oc-create-deploy/lexi-link`, existing bundle `com.play.wordcon`, ASC app `6812286038`. Name **Whip Pop!**, marketing version **2.0**, release candidate build **7**. Existing repository visibility preserved. Original Unity game retained in Git history with `legacy-lexi-link-before-whip-pop`; not included in new runtime.

## Functional acceptance
Pommel-only drag controls a rigid handle; weighted position-based tapered rope updated at 120 Hz transmits a wave. Fast swept tip, not full rope or swipe-line, applies target hits. Target rigid bodies use Matter.js. Three selectable modes; immediate retry, local score/progression/settings, pause/background safety, sound and native iOS haptics.

Tower Tumble: pyramid/arch/wall structures, cleared by knocking blocks off the stage or two direct tip hits. Progression increases stack size through six rows and repeats layouts. No claim of handcrafted unlimited unique levels. Fruit Flurry: 45-second combo session, bombs/missed fruit cost three shared chances. Critter Rush: 60-second session with advancing rascals and three allowed escapes.

## Observed local validation
- 9 engine tests passed: pommel grab/bounds; swept collision; repeated violent reversals stay finite; towers stable without input across 12 patterns; missed fruit lives/end; combo and bomb behavior; two-tip-hit fallback; completed-round finalization once.
- Browser with real pointer gestures cleared tower one, opened next level and persisted it over reload. Pause froze simulation time. All modes spawned. Sound/calm settings persisted; three phone sizes fit; zero page errors.
- Separate real drag sessions scored 300 in Fruit Flurry (then lost at zero chances) and 800 in Critter Rush. These were actual canvas input, not state injection.
- Menu, tower, win/result, fruit and rush captures inspected. Impeccable detector returned no findings. Original generated icon and island art, local licensed fonts; standalone SVG wordmark included.

## Release gates
macOS/Xcode 26 workflow compiles Simulator, installs and launches it, runs XCTest UI steps (all 3 modes, pommel drag, pause, settings, relaunch), archives, validates binary bundle/display name/version/device family, exports privately and uploads. No camera/sensor/media hardware feature is claimed. Actual physical-device feel/performance remains a tester check, not established by Simulator or browser.

App Store metadata was changed to the new name, subtitle, description and draft 2.0 without public submission. Beta build processing, intended tester/group membership and installable status must be read from ASC before declaring delivery.

## Superseding acceptance
The original low-field/handle prototype above is historical. Current release uses upper gameplay in all three modes, direct base with no handle, strict SI-measured Mach >1 crack-only impacts, and a persistent −200% to +200% sensitivity control (default −100%=½×). 17 engine/input checks pass. Updated real-pointer browser acceptance clears the tower at the reduced default, verifies actual Mach>1 cracks, next-level/reload persistence, settings endpoints/reset/persistence and paused-game settings. XcodeGen bundle resources are explicit source entries with buildPhase resources; CI checks actual packaged public/index.html and config before launch. Native/App Store validation for the latest candidate remains pending until its release record is updated.
