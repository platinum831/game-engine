# Phase 27 · Advanced vehicle realism

Start in a new project and choose **Runtime → New test range** for two soft-body vehicles. Select **Realism 27**, enable the checkbox and apply. Press Play, drive with W/A/S/D and expand **Vehicle systems · 27** on the left. V switches drivers. Use the lower part of the scrollable panel for experiments, service and recovery.

The option enables Phase 25 and Phase 26 for the current run without changing their independent project settings. The supplied Windows game has Realism 27 enabled. Simulation buttons remain available in exported games.

## Bodywork

- **Detach panel** removes a group of adjacent, matching triangles. **Pull seam** applies a tensile load that weakens connected neighbors. Normal chassis loads can also tear seams.
- **Strike glass** cracks a window. Strike again to shatter it. For custom rigs set `glass: true` on window faces. The range vehicle also recognizes its windshield and rear glass colors.
- **Door**, **Hood** and **Trunk** operate spring-loaded hinges. Panel selection uses the position and color of faces on a conventional car body. Check hinge placement on custom meshes. The simulated panels are simplified groups of one or two triangles. They do not cut imported model skins into individual parts.
- **Break mounts** releases both powertrain components and interrupts torque. Large mount excursions can release components individually. **Debris strike** tests momentum exchange between debris and vehicle nodes. Debris uses bounding spheres and expires after a short time.
- **Wind tunnel** adds crosswind. Compare yaw with a door closed and open. The model uses approximate surface pressure and tangential drag.

## Save and repair

**Save damage** downloads a project JSON. Reopen it with the editor's project loader and press Play. The project keeps deformed node geometry, beam set and failures, glass and panel loss, powertrain detachment, tire damage, differential failure, clutch state, oil scoring, mud, flooding and fire state. Use the same rig topology. The snapshot does not preserve loose debris, momentary forces or every earlier phase's internal counter.

**Replace glass** and **Service wheels** work in place. **Full repair & restart** clears the selected rig's stored damage and restarts the entire scene. Save first to preserve the other rigs' damage.

## Suspension and drivetrain

- **Nail puncture** starts a slow leak. Check the air reading, then service the wheels.
- **Adjust toe** changes the alignment offset. Suspension motion also changes camber and toe. **Bottom suspension** tests progressive bump stops.
- **Lock differential** couples driven wheels by axle. **Shock axle** while locked forces a failure. The failed differential interrupts drive.
- **Slip clutch** injects friction heat. Cooling restores some grip while wear persists until replacement. **Sustained corner** simulates lateral acceleration at the oil pickup. Prolonged starvation reduces torque and damages the engine.

## Terrain, weather and recovery

- Drive on deformable Mud terrain to collect mass and stamp wheel tracks into the surface. The rigid test range does not rut. **Wash body** removes carried mud. Use the terrain controls to retain terrain edits separately.
- Drive into a lake or river. Submerged nodes experience drag. A submerged intake can stop the engine. Recover to dry ground before using **Drain intake**.
- **Ignite engine bay** starts a fire that spreads between three body zones. **Extinguish** cools all zones and suppresses reignition briefly. Accumulated heat damage remains.
- **Attach / release** connects to the nearest other rig within 30 m. **Winch** toggles reeling. The line transfers tension to both anchors and can break. **Recover upright** rotates the selected chassis and places it on terrain without repairing damage.

## Browser verification

Build with `node build.mjs` and run `node tests/realism27.cjs` using Edge, Playwright and windows/Runtime24.zip. Append a case number from 1 to 20 to test one feature. Case 7 saves and reopens damage. Cases 15–17 use mud and water projects. Case 20 exports a Windows game and drives its packaged HTML. Set GAME27 to keep the ZIP.

The models are designed for gameplay and have not been validated against real vehicle measurements.
