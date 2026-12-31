# Phase 26 · Advanced crash and mechanical simulation

For the supplied two-vehicle range, choose **Runtime → New test range** in a new project. For a custom project, use a soft-body player vehicle with linked chassis nodes, wheel hubs and surface triangles. Select **Crash 26**, enable the simulation, choose frame material and panel thickness, then apply. Save to keep these settings or use Publish to package them.

Phase 26 activates Dynamics 25 during play. Disabling Crash 26 leaves your independent Dynamics 25 setting intact. A project without the new option keeps the previous physics. The controls apply to every soft-body rig in a scene. Use **Play**, W/A/S/D, Space for the service brake and V to change drivers. Expand **Crash telemetry · 26** on the left. The controls apply synthetic loads to the selected rig, including in exported builds. Restart between destructive tests.

## Comparing structures

| Feature | How to exercise it |
| --- | --- |
| Chassis flex | **Load chassis** applies a central load and opposing end loads. Watch live mid-span displacement and the peak in mm. |
| Buckling | **Compress column** loads a long structural member. Compression beyond the modeled critical load shortens it and reduces stiffness. |
| Material curves | Compare Steel, Aluminum and Titanium on the same setup. Yield and tangent stiffness vary with the material and permanent deformation. |
| Sheet metal | Compare 0.8 and 1.6 mm skins. Each triangle contributes area × thickness × density to node mass. Edge stiffness includes a cubic thickness term. |
| Stress propagation | **Impulse rail** sends stress through the beam graph. Check the count of affected neighbors. |
| Center of gravity | **Toggle rear ballast** adds or removes 120 kg at the rear. Watch the offset in the moving chassis frame and the mass still connected to the main body. |
| Crumple zones | Use Crush beams in a custom rig. **Load crush zone** compresses those members. Their resistance rises as they run out of stroke. The joule readout estimates absorbed work. |

## Mechanical failures

| Feature | How to exercise it |
| --- | --- |
| Powertrain mounts | **Mount impact** excites the engine and gearbox mounts. Their travel and mount failures affect delivered drive torque. |
| Suspension anchors | **Overload mount** tears attachments at a suspension anchor. The telemetry counts broken links. |
| Rim damage | **Strike rim** causes runout, wobble and a pressure leak when the rim cracks. |
| Bearing | **Contaminate bearing** accelerates wear. Check resistance and seizure. |
| Steering | **Bend tie rod** changes toe on a steerable wheel. Drive straight and check the pull. |
| Brake temperature | Brake repeatedly or use **Heat brakes** to force fluid boiling and pad fade. Cooling restores hydraulic effectiveness. |
| Line rupture | **Cut brake line** drains one diagonal circuit. Press Space to hasten the loss. The other circuit and mechanical handbrake are independent. |

## Airflow and occupants

| Feature | How to exercise it |
| --- | --- |
| Ground effect | Accelerate over terrain. The simulated floor load depends on speed, ride height and orientation. |
| Drafting | Put a second moving rig about 10 m ahead on the same heading. Check the trailing car's pressure reduction, then switch to the leader. |
| Active aero | Watch the rear wing change angle under steering and braking. Check the load at speed and the return after brake release. |
| Dummy | **Dummy sled pulse** applies a deceleration pulse to the occupant. The head and torso respond to belt, neck and dashboard forces. Watch peak head acceleration, relative travel and the game injury score. |

These are simplified real-time game models. The occupant model is longitudinal, with a fixed seat and two moving masses. Its score is fictional and cannot predict injury. Material curves, structural thresholds and aerodynamic coefficients have not been calibrated to a real vehicle.

## Browser tests

Build with `node build.mjs` and run `node tests/crash26.cjs` with Playwright, Edge and windows/Runtime24.zip available. Append a number from 1 to 18 to run one case. Test 16 saves and reopens a moving two-car project. Test 18 exports the game and drives its HTML from the Windows package. Set GAME26 to a destination ZIP path to keep that package.
