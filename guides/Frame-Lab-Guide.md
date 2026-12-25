> Earlier workflow guide. Use the current editor in the repository root. Some controls have moved. See [Collision Range](Collision-Guide.md) for current vehicle behavior.

# Relay Frame Lab

Open Relay-Collision-Range.html in Edge or Chrome. The yard opens with the orange Ridgeback selected. Press Play and hold W for a wall impact. Release W and press C to inspect from the side. P pauses the run and opens the beam display. Press the period key to step forward.

## Build a vehicle from a blank sheet

1. Choose Frame Lab > Blank. The frame is empty. Enter a name. If you want to place every point yourself, skip to Manual construction below.
2. Choose + Axle. Use Z = -1.30 m, track = 1.96 m and radius = 0.365 m. Keep Steered and Driven on. Click Insert axle.
3. Choose + Axle again. Set Z = 1.30 m. Keep Driven and Join nearest axle enabled. Leave Steered off. Insert the rear axle. You now have a 2.60 m wheelbase with 20 nodes, four hubs and 76 links.
4. Click Check. Use Orbit to drag around the structure. Change to Top, Side or Front to move points. Select a node to edit its mass or coordinates. Press Powertrain & tires for gearing, torque, tire pressure, braking, traction control and ABS.
5. Use Save rig to keep a separate .rig.json. Apply to player replaces the active player in this scene. Press Play. After stopping, Save project writes the whole scene. Export HTML builds a browser game. The earlier Workshop Windows builder can package that HTML separately.
6. Set the scene object's position so the tires start just above the surface. The frame uses its original coordinate origin, not the center of mass. Use zero for the object's rotation X and Z for a level spawn.

## Manual construction

Coordinates are meters. X points right, Y up, and negative Z toward the nose. The depth field is the hidden axis. In Side view, set Depth to -0.7 to work on the left rail. Set it to +0.7 for the right. Adjust snap spacing for finer work. Right drag pans and scroll zooms. Switch to Orbit to separate overlapping nodes or select the exact ID from the list.

- Node adds a point at the cursor. Drag it in Select mode or type X, Y and Z. Mirror across X duplicates a node only. Connect the new node yourself. Each node carries its own mass in kg and contact radius. The pink cross marks the center of mass.
- Beam connects two existing nodes. Frame is for load paths. Brace is lighter cross-bracing. Crush is deliberately softer. Arm locates a wheel hub. Spring adds asymmetric damping and progressive travel stops. Changing preset resets the beam properties.
- Build triangulated boxes, not just rectangles. Diagonal links resist racking. Aim for at least three independent link directions at each load-bearing point. Check identifies disconnected sections and low link counts. It cannot guarantee a rigid or stable design.
- Wheel converts a node into a rotating tire hub. Radius, width, mass, drive, steering and brake multiplier are per hub. Use two locating arms to separate lower mounts and a spring to an upper mount. Arms carry longitudinal and lateral loads. Leave room for suspension travel. Use + Axle to see one working arrangement.
- Panel joins three nodes with a colored triangle and adds any missing edge beams. Add two triangles to make a quad. Panels follow the frame. A torn edge removes the affected triangle. Panels carry no separate mass or surface collision.
- Erase removes a node and its attached links and faces, or just the selected element. Undo and redo in the lab are separate from scene history. Cancel discards the draft. Apply to player is one scene edit.

## Tune and diagnose

Stiffness uses N/m. Damping uses N·s/m. Yield strain is the fraction of elastic length change that begins permanent deformation. Break strain sets a failure threshold. For example, 0.06 means 6 percent. Break strain must exceed yield strain. The rest length multiplier sets preload. Start at 1. Large preload can break the frame at spawn. Increasing stiffness without adequate damping can cause oscillation. Always test a stationary vehicle before driving.

The structure runs at 120 simulation steps per second, each with six constraint substeps. Gravity acts on the individual masses. Each beam has a compliant length constraint, damping and a changing rest length. Wheel forces are applied at hubs and transmitted along the connected links. The largest connected component by mass supplies the camera reference. Separated nodes continue to move.

W/S drives forward or reverse. A/D steers. Space brakes. Left Shift locks the non-steering axle brakes. With Automatic disabled, Q/E shifts. C switches inspection view. B toggles the beam overlay. T toggles quarter speed. P pauses. Period advances one 1/120 s step while paused. R rebuilds the original vehicle. Escape ends an editor playtest.

In the overlay, select a beam by ID or track the highest peak-to-limit ratio. White identifies a selected live beam. A broken selected beam has a pink reference line, which carries no load. The readout shows the beam's endpoints, peak strain, failure time, original and current rest length, and hub loads in kN in node order. Peak hit is the highest node contact closing speed. Loose nodes are outside the heaviest component, not a count of separate objects.

## Included test assets

- Ridgeback Yard.json opens with Open in the main toolbar. Ridgeback Yard.html is the playable export.
- Ridgeback.rig.json is the triangulated, paneled example with four custom hubs.
- Bare chassis.rig.json is the two-axle build from the steps above.
- Breakaway.rig.json lowers only the front attachment thresholds. Use Frame Lab > Load rig > Apply to player, then repeat the wall test. The front should separate earlier.

## Scope

The new solver applies to the player built in Frame Lab. Legacy Workshop trucks retain the earlier hybrid physics, accessories, fuel, glass and trailer system. Imported GLB bodies do not automatically bind to a hand-built lattice. New rigs use triangle skins, rotating single-contact tires, simplified engine and slip models, and node contacts against terrain and scene obstacles. Beam midpoints and panel interiors can pass through narrow obstacles. Separated sections can contact the main frame. There is no general self-collision across the intact structure or independently simulated second soft vehicle. The four-wheel starter can be changed, and other hub counts are supported. Performance depends on hardware. Limits are 350 nodes, 3,200 beams and 2,400 panels per rig. This is an original game simulation, not a calibrated crash or engineering tool.
