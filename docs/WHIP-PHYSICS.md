# Tapered elastic whip (December 5, 2026)

## Research and scope
References: Goriely & McMillen, *Shape of a Cracking Whip*, PRL 88, 244301 (2002), https://doi.org/10.1103/PhysRevLett.88.244301 ; McMillen & Goriely, *Whip waves*, Physica D 184 (2003), https://doi.org/10.1016/S0167-2789(03)00221-5 . These describe a travelling loop on a tapered, inextensible elastic rod. They do not supply a universal flexibility value: material, braid, radius and construction matter.

The previous rope had zero bending stiffness and arbitrary inverse mass increasing by 100,000×. It also clipped particles to the bottom of the screen, injecting nonphysical impulses. These are replaced, not compensated by input gain.

## Implemented approximation
- Planar discrete rod: 3 m centreline, 36 equal segments, 120 pixels/m, 120 Hz with 16 substeps. Distance constraints enforce inextensibility; XPBD angle constraints seek zero curvature without imposing a handle direction.
- Effective homogeneous density 900 kg/m³, effective braid modulus 50 MPa, linear radius taper 6 mm to 0.12 mm. These are explicit engineering assumptions, **not experimentally calibrated leather measurements**. Segment mass = density × πr² × segment length; bending rigidity EI = Eπr⁴/4, angle energy coefficient EI/segment length. The thick root resists bending; the fine end is progressively more flexible. No global softness knob.
- Gravity 9.81 m/s² and velocity-dependent transverse cylinder drag (air density 1.225 kg/m³, Cd 1.1). Implicit drag update dissipates rather than reverses transverse velocity. No arbitrary per-frame damping, tip multiplier or screen-boundary clamp.
- Direct 1:1 finger displacement, preserving the grab offset. Sensitivity UI and gain removed, including legacy preference use. Lower base movement bounds and upper target layouts are unchanged.
- Only measured free-tip speed above 343 m/s during a crack can hit. Sound preferences cannot bypass this gate. Subsonic touches do nothing.

This is a physically motivated 2D real-time approximation, **not exact whip physics**. It lacks calibrated braided-material hysteresis, torsion, self-contact, axial stretch, aerodynamic shock feedback and full 3D motion. No claims of laboratory validation or exact replication. Desktop replay and phone-sized browser tests are functional numerical checks; hardware feel remains to be assessed on a real phone.

## Adjustable flexibility
Settings has a single Flexible → Rigid slider, plus step buttons and Reset flexibility. Default midpoint preserves the researched baseline. The normalized −100…100 preference maps logarithmically to 0.125…8× bending rigidity (EI), displaying the actual stiffness multiplier. This scales bending compliance only: taper, mass, length, drag, base movement and sonic threshold are untouched. Value persists, applies to newly started modes, and updates an existing whip while paused without advancing simulation or repositioning its nodes. These are gameplay material variants, not calibrated specific leather grades.

## Drag smoothing
Raw pointer events no longer move the root in abrupt event-sized steps. A time-based 12 ms exponential trajectory filter runs at the simulation's fixed 120 Hz, before physical substep interpolation. It settles 95% of a change in 36 ms, has unity displacement gain, no overshoot, and preserves grab offsets and movement bounds. There is no extra sensitivity setting and neither tip positions nor Mach values are cosmetically filtered. Reset the filter on a fresh grab/new game. The root is now pinned to the current substep position **before** bending constraints, avoiding one-substep stale-root impulses. Flexibility settings and measured supersonic collision gates are unchanged.
