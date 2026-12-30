# Living world · Phase 21

Open **Living world** on the toolbar. Select a system, choose **New district**, then **Play**. This replaces your scene and supports Undo. **Apply** keeps your own scene. Save before experimenting. WASD drives, Space brakes, and R resets. Expand **District · live** for controls and metrics.

The Riverbend sample enables all systems. For a manual drive, clear **Autonomous vehicle testing** and Apply. For an isolated exercise, use Clear, select a system and create a district. Settings are saved with the scene. Agent positions, inventory and incidents reset on a new run.

## Vehicle AI

Use a Player rig plus at least one other soft-body rig on drivable terrain. The second rig is the primary traffic vehicle. AI uses the vehicle's steering, brakes, drivetrain and tire model. A selector evaluates hold, brake, accelerate and coast branches with sequence conditions. Enable **AI behavior trees** to display decisions and toggle traffic stops. **AI perception** tracks line of sight against solid scenery bounds, engine noise and recent position. These rules are built into the controller.

- **Emergency vehicles** dispatches the primary rig with flashing lights. Recall it from the district panel.
- **Police pursuits** follows a speeding or offending driver. Perception can cause the officer to search after losing sight. Stop near the officer to end the pursuit.
- **Dynamic traffic laws** cycles a signal and adjusts the limit with time and construction. Switch signal overrides the cycle. The limit is displayed in m/s.
- **AI parking** chooses an unoccupied bay and brakes inside. Leave bay releases the rig.
- **Vehicle path planning** searches a two-meter grid using solid bounds and terrain grade. **Off-road navigation** weighs changes in height and slows on grades. New district adds a hill for this exercise. The planner has a finite search budget. Tight bends, obstacles and vehicle turning radii can prevent completion.
- **AI difficulty** changes reaction delay, steering gain and target speed. Cycle skill compares presets during Play.

Multiple tasks share the first traffic vehicle. Incident response takes priority over police, dispatch, parking and navigation. Other traffic rigs drive ahead. Use separate runs to observe individual missions. The traffic controller assumes a clear starting lane. It does not interpret arbitrary road markings or infer a city map.

## People and commerce

- Two pedestrians use the crossing. Deer graze and flee nearby vehicles. A resident walks between home, work and the market. Set the start hour or skip eight hours during Play. Twelve simulated seconds advance the clock one hour.
- A crane lifts, swings and deposits supplies. Workers collect material and build a six-piece barrier. The crane pauses near vehicles or when storage fills. The work zone lowers the traffic limit.
- People, wildlife, worksite pieces and signals are animated scene elements with proximity reactions. They are separate from physical collision bodies. Use Solid objects for physical barriers.
- **Supply and demand** starts you near a blue depot. Load for $5, drive to the green pad 14 meters ahead, and sell within three meters. Restocking and scheduled consumption change the bid.

## Routes and checks

**Generated driving routes** selects a long accessible path among sampled destinations. Follow the turquoise markers in order or choose New route. **Scenario generator** uses the seed to create a timed courier, clean-run or speed challenge. New district also generates roadside cargo and a sky color. Drive between all three gates.

**Accident response** uses vehicle impacts or damage to dispatch traffic and mark an incident. Report incident starts a drill. **Damage awareness** monitors broken beams, deformation, shaft failures and hydrolock to reduce speed or stop.

**Autonomous vehicle testing** takes the player controls for a short straight-line acceleration, lane correction and braking trial. Avoid enabling other input automation at the same time. Test report exports a JSON trace. Abort test returns control. A pass requires 8–19 m of travel, under 1.5 m of drift, impact below 4 and final speed below 0.55 m/s.

Run `node build.mjs` and `node tests/living21.cjs` with Edge and Playwright. Append a number from 1 to 20 for a single exercise or `combined` for the project round trip.
