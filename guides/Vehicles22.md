# Vehicle garage

Open **Vehicles** on the toolbar and select a type and paint color. **New course** replaces your scene and builds a matching course. Save first. **Replace player** keeps your existing map and replaces the whole Player object, including any scripts and rig on it. Select Play. R resets the simulation. The right-hand panel shows vehicle speed, task progress and controls. Stop Play before editing.

## Driving and operating

Use W/S for forward and reverse, A/D to steer and Space to brake unless noted. Arrow keys also work.

| Vehicle | Exercise |
| --- | --- |
| Tracked carrier | Turn in place with A/D. The two belts have 42 guided links each. Link spacing constraints, vertical compliance and ground contact animate individual shoes. |
| Bulldozer | Q lowers the blade, E raises it. Drive over deformable ground to cut and push soil. |
| Skid steer | Turn in place. Q/E lowers or raises the arms. Z curls and X empties the bucket. |
| Combine | Drive through the crop. Raise the header with E to stop harvesting and lower it with Q. |
| Tractor | Pull the plow over loam. Q/E controls depth. F disconnects or reconnects within two meters. |
| Motorcycle | Accelerate and steer to lean automatically. |
| Bicycle | Pedal with W. Release to coast. The cadence counter follows pedal speed. |
| ATV / UTV | Drive over the uneven course and watch the individual wheel offsets. |
| Go-kart | Steer at low speed to compare inside and outside wheel angles. |
| Forklift | Approach the pallet with forks low. E lifts, Q lowers and F releases when low. Elevated loads reduce speed. |
| Articulated dump truck | Steer the chassis joint. Hold E to tip the load onto soft terrain. Q lowers the bed. |
| Road train | Pull three trailers. Turn gently and monitor peak hitch angle. |
| Locomotive | W/S controls traction along a loop with two wagons. The red signal stops forward travel automatically. F toggles the signal. |
| Motorboat | W/S controls thrust. Steer with A/D while moving. Use a lake with at least 0.25 m of water beneath the hull. |
| Light aircraft | W accelerates, S reduces thrust. E pitches up and Q down. A/D banks. Space brakes on the runway. |
| Helicopter / drone | E/Q climb and descend. W/S pitches, A/D yaws, Z/X slides and Space damps horizontal movement. Allow time to spin up. |
| Amphibious carrier | Drive toward the water. It switches to marine propulsion with enough depth and returns to wheels in shallow water. |

## Custom vehicle SDK v1

Choose **Custom vehicle SDK**. Edit the starter JSON, validate it, then download the type or create a course. To reuse a definition in another project, choose the downloaded JSON in the SDK. The project embeds a copy for save, load and game export.

- Set version to 1 and name to a nonempty string up to 60 characters.
- Choose land, skid, boat or rotor as the controller. Land and skid use top speed in m/s, acceleration in m/s² and turn sensitivity in rad/s. Boat and rotor use dedicated dynamics with the configured speed cap.
- Define up to 120 box parts. Use three-number arrays for size and local center at in meters. Y points up and negative Z points forward. Color accepts paint or a six-digit hex value.
- Optional wheels take a positive radius, half-track width and an axles array of up to 16 longitudinal positions.

## Scope and verification

These presets use simplified fixed-step vehicle controllers integrated with Relay terrain, existing Solid bounds, game triggers, cameras and exports. They are separate from the node-and-beam vehicle solver. Link guides, trailer joints, soil volumes, flight forces and buoyancy are approximations. Attachments and trailers do not have independent crash or breakage solvers. The rail course uses a fixed loop. Working loads and crop rows spawn for the exercise. Use a new course for matching terrain.

Run `node build.mjs` followed by `node tests/vehicles22.cjs` with Playwright and Edge installed. Supply 1 to 20 for an individual test or export for the standalone custom vehicle check.
