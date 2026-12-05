# Tapered elastic whip (December 5, 2026)

## Research and scope
References: Goriely & McMillen, *Shape of a Cracking Whip*, PRL 88, 244301 (2002), https://doi.org/10.1103/PhysRevLett.88.244301 ; McMillen & Goriely, *Whip waves*, Physica D 184 (2003), https://doi.org/10.1016/S0167-2789(03)00221-5 . These describe a travelling loop on a tapered, inextensible elastic rod. They do not supply a universal flexibility value: material, braid, radius and construction matter.

The previous rope had zero bending stiffness and arbitrary inverse mass increasing by 100,000×. It also clipped particles to the bottom of the screen, injecting nonphysical impulses. These are replaced, not compensated by input gain.

## Implemented approximation
- Planar discrete rod: 3 m centreline, 36 equal segments, 120 pixels/m, 120 Hz with 16 substeps. Distance constraints enforce inextensibility; XPBD angle constraints seek zero curvature without imposing a handle direction.
- Effective homogeneous density 900 kg/m³, effective braid modulus 50 MPa, linear radius taper 6 mm to 0.06 mm. These are explicit engineering assumptions, **not experimentally calibrated leather measurements**. Segment mass = density × πr² × segment length; bending rigidity EI = Eπr⁴/4, angle energy coefficient EI/segment length. The thick root resists bending; the fine end is progressively more flexible. Settings scales bending rigidity, as described below.
- Gravity 9.81 m/s² and velocity-dependent transverse cylinder drag (air density 1.225 kg/m³, effective gameplay Cd 0.35). Implicit drag update dissipates rather than reverses transverse velocity. No arbitrary per-frame damping, tip multiplier or screen-boundary clamp.
- Direct 1:1 finger displacement, preserving the grab offset. Sensitivity UI and gain removed, including legacy preference use. Lower base movement bounds and upper target layouts are unchanged.
- Only measured free-tip speed above 343 m/s during a crack can hit. Sound preferences cannot bypass this gate. Subsonic touches do nothing.

This is a physically motivated 2D real-time approximation, **not exact whip physics**. It lacks calibrated braided-material hysteresis, torsion, self-contact, axial stretch, aerodynamic shock feedback and full 3D motion. No claims of laboratory validation or exact replication. Desktop replay and phone-sized browser tests are functional numerical checks; hardware feel remains to be assessed on a real phone.

## Adjustable flexibility
Settings has a single Flexible → Rigid slider, plus step buttons and Reset flexibility. Default midpoint preserves the researched baseline. The normalized −100…100 preference maps logarithmically to 0.125…8× bending rigidity (EI), displaying the actual stiffness multiplier. This scales bending compliance only: taper, mass, length, drag, base movement and sonic threshold are untouched. Value persists, applies to newly started modes, and updates an existing whip while paused without advancing simulation or repositioning its nodes. These are gameplay material variants, not calibrated specific leather grades.

## Drag smoothing
Raw pointer events no longer move the root in abrupt event-sized steps. A time-based 9 ms exponential trajectory filter runs at the simulation's fixed 120 Hz, before physical substep interpolation. It settles 95% of a change in 27 ms, has unity displacement gain, no overshoot, and preserves grab offsets and movement bounds. There is no extra sensitivity setting and neither tip positions nor Mach values are cosmetically filtered. Reset the filter on a fresh grab/new game. The root is now pinned to the current substep position **before** bending constraints, avoiding one-substep stale-root impulses. Flexibility settings and measured supersonic collision gates are unchanged.

## Easier cracking and lower distal inertia
The root radius and density stay unchanged, while the end radius changes from 0.12 to 0.06 mm. This quarters the terminal segment mass (and reduces its bending rigidity sixteenfold); the thick end still carries the input wave. Effective aerodynamic drag coefficient changes from 1.1 to 0.35 to retain more of that wave. This is an intentional gameplay tuning parameter, not a calibrated cylindrical/leather drag measurement. Input reconstruction is shortened from 12 to 9 ms; displacement gain remains one. No tip-speed multiplier, contact grace below Mach 1, or injected crack impulses. Identical loop replay (140 px horizontal, 60 px vertical, 30 rad/s, 7 s including 1 s settling) must now produce at least 8 measured supersonic cracks. Slow input and idle towers still cannot score.

HUD replaces the text-only Mach counter with a 0–2 Mach semicircular gauge, a labeled Mach 1 threshold and numeric measured speed. Needle rises immediately and the existing peak-display decay makes fast cracks readable; this display envelope is not collision speed. Values beyond 2 remain numeric while the needle saturates at the end. Meter accessibility text includes actual speed and crack threshold; no per-frame live announcement.

## Rigid grip and drag anticipation (December 5)
The finger now controls a 40 logical-pixel rigid grip. The rope attaches to its cap, not the finger/pommel. Grip orientation leans into reconstructed horizontal drag velocity (0.00032 radians per px/s), bounded to ±0.5 radians with a 45 ms exponential response. It returns upright at rest; translation remains 1:1, with no positional prediction or extra speed multiplier. This is an authored control aid, not measured wrist dynamics. Rope length, rigidity settings and measured supersonic-tip-only collisions are unchanged.

### Full rotation correction
Removed the upright spring and ±0.5rad cap after user feedback. The grip now follows the full two-dimensional reconstructed drag heading, using shortest-arc rotation with an18ms exponential response; holds the last heading below45px/s to suppress stationary jitter. No positional prediction or tip-speed scaling. Four-direction tests verify orientation, fixed grip length, cap attachment and no upright reset.

### Opposite drag heading
User correction: the rigid grip points opposite the reconstructed drag direction (atan2(-dy,-dx)), rather than into the movement. Shortest-arc smoothing, heading retention, finger translation and sonic collision gate are unchanged.
