# Whip Pop!
<!-- impeccable:product-schema 1 -->
## Platform
web
## Stack
Canvas 2D + JavaScript physics, packaged with Capacitor for iOS. Replaces the previous Unity word game in the same existing repository (existing visibility preserved).
## Users
Family-friendly casual players. User approved three modes: tower demolition, falling fruit and charging toy creatures.
## Product Purpose
A tactile whip game: drag the whip’s base and flick/reverse direction to send a wave down a flexible tapered whip. Only its fast-moving tip strikes targets.
## Capabilities and Constraints
Offline single-player; three menu-selected variations. Preserve com.play.wordcon and the existing App Store Connect record. New title, logo, gameplay and assets; previous word game is retired. Build, push and deliver through TestFlight; no public App Store submission requested. No ads, telemetry, purchases or accounts in this replacement.
## Brand Commitments
User references: Angry Birds, Fruit Ninja, Cut the Rope as a quality and accessible cartoon-art benchmark, not copied assets. User delegated naming and gameplay direction.
## Product Principles
- Finger controls the handle whip base, not a sword or a drawn hit line.
- A physical wave and tip collision cause visible reactions.
- Immediate retry and readable feedback.
- All modes available without currency or waiting.

## Control/layout correction (Alex, December 5)
All three gameplay areas occupy the upper screen. The lower region is reserved for the finger. No rendered handle, no angular handle or lever offset: the whip root follows the clamped finger directly. Tower platform is at logical y365, fruit stays above y455, critters at y205–305; finger base is constrained to y455–665.
