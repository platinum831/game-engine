# Phase 28 · Driving intelligence

Start with a new project. Click **Drivers 28**, leave AI drivers enabled, select **Race** or **City**, and choose **New driving course**. This replaces the scene with Junction Park, a player and two soft-body AI vehicles. Apply keeps your own scene instead. Save the project or publish it to keep the options.

Press Play. Use W/A/S/D and Space to drive, V to switch vehicles, and the **Traffic control · 28** panel to run scenarios. The panel reports speed, travel and current decisions. Changes made there last for the run. Stop and reopen Drivers 28 for project settings. The selected vehicle stays under manual control. Phase 28 takes driving priority over Phase 21 when both are enabled.

## Race

| Feature | Operation |
| --- | --- |
| AI racing drivers | Cars follow looping waypoint routes with corner-speed targets. They use the vehicle's normal throttle, brake and steering inputs. |
| Difficulty | Rookie, Club and Expert scale target speed and steering response. Use **Cycle difficulty** while driving. |
| Personalities | Balanced, Cautious and Bold vary pace, following interval and acceleration. Use **Change lead style**. |
| Overtaking | Approach a slower car on a straight. Drivers check nearby gaps before moving out and returning. |
| Defensive driving | Approach a driver from behind at higher speed. A single defensive move has a cooldown and ends when a rival draws alongside. |
| Recovery | **Recover AI** tries the initial position, then nearby clear positions. Automatic recovery responds to prolonged stalls or overturning. Recovery keeps vehicle damage. |
| Mechanical awareness | **Puncture AI tire** puts a driver into limp mode. A second flat or major drivetrain failure stops it. |

## City

The central junction is at the origin. **Race / city** switches modes during a run.

| Feature | Operation |
| --- | --- |
| Junction priority | Approaching cars are queued by arrival. Occupying traffic takes precedence. |
| Traffic lights | Choose Signals or press **Switch lights**. North/south and east/west traffic alternate with amber intervals. |
| Stop signs | Choose Stop or press **All-way stop**. AI cars pause before entering in priority order. |
| Lane changes | **Merge lane** requests a lateral shift or return. Traffic checks the available gap and can move around slower vehicles. |
| Speed limits | Choose 20, 35 or 50 km/h. AI targets are capped. Players receive an overspeed warning. |
| Emergency response | **Dispatch emergency** turns a rig into a priority vehicle with a flashing beacon. Nearby AI drivers give way. Press again to end the call. |
| Accidents | A significant impact can close a road. **Report crash** places a test incident on the center road. **Clear road** removes the closure. |
| Traffic density | **Traffic density** cycles Normal, Light and Adaptive. Adaptive reduces the moving fleet during closures or high player speed. It uses existing rigs, so add vehicles to increase capacity. |

## Navigation and convoy

- **Navigation mesh** shows the two-meter grid of connected drivable triangles. The course uses its street layout. Custom scenes sample local terrain and exclude steep cells and solid obstacles.
- **GPS north**, **GPS east** and **GPS west** draw the route and display direction and remaining distance. **End route** clears it.
- **Report crash** and **Clear road** update GPS routing. AI drivers can follow a diversion around a blocked approach.
- **Road hazard** places a test obstacle ahead of the first active AI. It requests steering clearance or a stop. Repeat to remove it.
- **Convoy** makes the player the leader. Each available AI follows the previous vehicle using a speed-dependent interval. Braking and yielding can override following.

## Custom projects and limits

Use a Player rig and additional soft-body rigs. A rig can supply a looping `waypoints` array of world-space `{x,z}` coordinates and an optional `style28` of Balanced, Cautious or Bold. Otherwise the built-in routes use Junction Park coordinates. The central junction, course lanes and GPS destinations are designed for this compact demonstration layout. The custom-scene mesh covers about 60 × 60 m around the initial driver. It does not infer a citywide traffic network from imported geometry. Hazard markers and closure signs are guidance objects. Physical impacts between vehicles use the existing soft-body solver.

## Browser tests

Run `node build.mjs` followed by `node tests/traffic28.cjs` with Playwright, Edge and windows/Runtime24.zip. Append a number from 1 to 20 for a single scenario. The passing, defensive and convoy cases load custom starting positions. The convoy case also packages a Windows game and drives its exported HTML. Set GAME28 to keep the ZIP.
