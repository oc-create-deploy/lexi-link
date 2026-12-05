# Supersonic crack-only impacts

User requirement (December 5): objects react only to the actual free tip while it is supersonic and cracking. All target areas remain above a separate lower finger area; the base has no handle, angle, rotational lever or root offset.

## Model and units
- Rope length: 3 metres, displayed at 120 logical pixels/metre (360 px).
- Time: actual simulation seconds, game 120 Hz with 16 rope substeps (1920 Hz).
- Gravity: 9.81 m/s². Weighted position-based distance constraints, progressively lighter tapered particles ending in a light fiber cracker; inverse mass from 1 to 100,000.
- Tip velocity: each final particle's substep displacement / substep seconds / pixels-per-metre. No gameplay speed multiplier. Mach = tip m/s / 343 m/s (dry air near 20 °C).
- A crack is a measured crossing to Mach >1; 80ms de-bounce prevents acoustic chatter. Only measured supersonic swept-tip segments belonging to that crack can hit.
- Below Mach 1, at exactly Mach 1, or without a crack: no target impulse, damage, split, bomb trigger or score. Sound-off does not disable physical crack events.
- Swept tip vs actual rotated block rectangle or circular fruit/critter physical body. Rope body/root do not collide with targets. A struck block can then collide naturally with other blocks.

This is a simplified two-dimensional game simulation, not a validated aerodynamics or real-whip engineering solver. The physical scale and threshold are explicit, not invented Mach labels applied to the old low-speed hit threshold.

## Evidence
14 unit checks include slow-versus-fast input replay, direct SI/Mach equality, strict sonic/subsonic/non-crack guards for all target kinds, stable idle towers and rotated-box contact. One sampled slow replay peaked near 28 m/s with no cracks; a strong wave exceeded 387 m/s and cracked. Real browser pointer gestures still clear the upper tower under the strict gate, advance level and persist it; controls remain below the gameplay area. CI native acceptance is separate.

## Sensitivity (latest user refinement)
Persistent Settings control spans −200% to +200%, with 10-point buttons and a slider. The signed setting is an explicit logarithmic control curve: −200% = ¼× drag displacement, 0% = 1:1, +200% = 4×. Default −100% = ½×. Pointer deltas are measured from the grip origin; an off-centre grab cannot teleport the base or inject a fake flick. Gain scales the actual base trajectory fed into the rope solver, not the tip-speed result, Mach threshold, crack event or collision eligibility. Available from both home and paused-game Settings. 17 unit tests plus real-input browser checks cover endpoints, reset, persistence, default-setting tower completion and returning from settings without resuming a paused game.
