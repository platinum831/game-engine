> Earlier workflow guide. Use the current editor in the repository root. Some controls have moved. See [Collision Range](Collision-Guide.md) for current vehicle behavior.

# Relay Workshop

## Start here

Open Relay-Collision-Range.html in Edge or Chrome. This portable editor runs locally. Click Studio in the top bar. Pick an object in the top menu, change settings, then choose Apply changes. Cancel discards the Studio draft. Save project downloads the editable JSON. Keep this file. Export HTML creates a standalone browser game.

For a tour, open Crossing.json in the editor or run Crossing.html. Hold W to collect the key and reach the portal. The second stage has a truck and trailer. Try H to unhitch and drive toward the test wall. A rust-colored building to the left is destructible. The red strip to the right punctures tires. The blue truck follows a traffic route.

Older Relay 3D JSON projects open here. Save under a new name to preserve the originals. The earlier 2D project format is separate.

## Studio reference

- Scenes. Add, duplicate, reorder, rename, import or remove levels. Each needs one Player. A Goal advances after all pickups have been collected. Play begins at the selected level. Export starts at the first. Inventory and score carry forward. A final Goal wins. Imported projects append their active level.
- World. Set the time, weather and day duration. Zero freezes the cycle. Changing rotates through clear, rain, fog and snow. Lake uses a moving wave surface with buoyancy and drag. It does not simulate rivers or a fluid volume. Keep the level near the ground for swimming. Local and Endless support editable widths of 64, 128, 256 and 512 meters. Changing width stretches the existing height data. Endless streams a moving region of procedural hills beyond the editable grid. Outer terrain is generated, not sculptable. Very distant travel can lose precision.
- Terrain. Delete overlapping floors. Sculpt, flatten or smooth the grid. Use Soil for mud, loam, rigid ground and packed dirt. J digs, K raises and Keep ground commits deformation in a playtest. R restarts. Wheel ruts are most detailed at 64 m.
- Materials. Adjust roughness, metalness, tint, opacity, emission and repeat. Paint directly in the square or import a PNG, JPEG or WebP. The paint canvas is 256 × 256. A texture applies across the object's UVs. GLB objects with multiple materials share the override. Pick an emitter for sparks, fire, smoke or water spray.
- Animation. Add two or more keyframes on a non-player object. Set time, XYZ position and Euler angles in degrees. Playback supports once, loop or ping pong. Transform tracks use linear interpolation. This editor does not animate skeletons. Avoid combining path movement and keyframes on the same axes.
- Logic. Set a movement type, speed and waypoints. Patrol and Traffic follow an X/Z loop and return to their starting point. Traffic brakes for obstacles on its route. Follow and Flee move relative to the player. These are basic agents without lane planning, navigation meshes or intersection right-of-way.
- Rules. Choose an event and an action. Timer repeats after the specified seconds. Interact uses E on contact. Use Has item with the exact item name. Give adds a named item. Use consumes it. Score adds points. Weather accepts Clear, Fog, Rain, Snow or Changing. Set Behavior to Pickup in the inspector to collect an item. Press I to select inventory and U to use. Fuel adds ten liters. Repair restores engine, driveline and tire pressure but cannot replace lost wheels. Buildings break into blocks when struck hard enough. Hold E against one to damage it on foot. Spikes puncture tires.
- Plugins. Define shared Lua functions. Scripts on individual objects can call those functions, countItem("Key"), giveItem("Key"), nextScene(), ground(x,z) and deform(x,z,radius,change). They can read level, fuel, gear, rpm, engine, driveline, fire, damage, impact and detached. Use dt and time for timing. The browser does not run native C# scripts.

## Vehicle workshop

Select a truck or create one in Studio > Vehicles. Set body style, tire radius, pressure, wheelbase, track, spring stiffness, steering limit, mass, grip and drive-force cap. Add bolt-on panels with local XYZ coordinates, width, height, depth, color and release threshold. Choose a cargo trailer for towing. H releases the joint or restores it when the rear hitch is within 0.9 m of the tongue.

- W / S drive forward and reverse. A / D steer. Space brakes. In Manual, Q and E shift down and up. Gear zero is neutral for forward driving. Reverse uses S. L toggles high and low range. Change FWD, RWD and 4WD in Studio.
- Ratios are comma-separated positive numbers. Enter torque as RPM:Nm pairs, such as 900:180,2800:330,4800:360,6500:245. Torque is interpolated. The last point sets the rev cutoff. Differential settings change torque sharing with wheel contact. Fuel is consumed while running.
- Import a self-contained, uncompressed GLB, select the object and use Studio > Vehicles > Convert GLB. This builds a four-wheel vehicle and binds the mesh to a deformable cage. Rotate its nose in 90-degree increments if necessary. Wheel meshes named wheel, tire or tyre are filtered when small enough. Static GLBs with separate panels work best. A single welded shell cannot automatically separate into doors. The fitting process normalizes the model to the truck envelope. High-poly meshes can slow play.
- In the inspector select Soft frame, Node contacts or Rigid. Node contacts adds moving collision shapes at frame nodes. B displays the beams. C changes the camera. T slows time. R restores the vehicle. Strong impacts can detach panels, wheels and axles, shatter windows, puncture tires, start a fire, reduce power and interrupt torque delivery.
- These are gameplay models. The active vehicle combines a yielding 220-node lattice with a rigid chassis and raycast suspension. Tire pressure changes grip and radius. Gear, differential, glass, fire, fuel, trailer and destruction models are approximations. Traffic and parked vehicles do not have the same deformable simulation.

## Controller support

Studio > Input supports keyboard, Gamepad and Wheel. Press a device button before reading it. Standard gamepads use left stick, triggers, A and B. The wheel profile uses editable steering, gas and brake axes. Separate pedals should report +1 released and −1 pressed. Devices must be exposed by the browser Gamepad API. There is no native force feedback. Testing used simulated wheel axes.

## Build for Windows

For Windows builds, export HTML and follow the [Windows builder instructions](../README.md#windows-games).

The separate example installer package includes the compiled FirstDrive.cs example. Its initial award changes the sample score and inventory. Browser exports run independently without C#.

No multiplayer, iOS or Android exporter is included.
