# Structures in Play

Select **Structures** beside World Lab. Choose **Building** or **Bridge**, then **New truck range** or **New rig range**. Press **Play**, accelerate with **W** and brake with **Space**. The rig range uses the Ridgeback soft-body vehicle. A range replaces the scene. Save your work first or use Undo after stopping.

**Apply** keeps the existing vehicles and landscape. One structure setup is saved per scene. **Remove** clears that setup. The editor shows a preview. Simulation damage and repairs last for the current run. Stop and replay to start from the saved configuration.

## Placement

The centre X and near end Z fields use metres. The structure extends along negative Z. The test vehicle starts seven metres in front. In an existing scene, leave room along that direction and avoid placing the structure inside another solid. The near end samples the terrain for its starting elevation. The bridge range includes an excavated channel. Applying a bridge to an existing scene preserves its terrain, so place it over an existing gap.

## Experiments

| Experiment | Setup and observations |
| --- | --- |
| Frame | Set the story count and joint mass. Watch the node count, impacts and member failures. Toggle bearing walls and compare the axial loads. |
| Foundation | Try 0.4 m footings with 5 kPa soil, then 1.1 m footings with stronger soil. Compare settlement. Terrain cuts can also lower supports. |
| Collapse | Use **Undercut base**. Watch unsupported nodes, roof drop and settled fragments. Increasing failure transfer raises the damage passed to adjacent members. |
| Concrete | Select reinforced concrete and use **Spall column**. The exposed steel member retains reduced stiffness until it fails. |
| Bridge | Set the span and toggle suspension cables. Cross the deck to see load and centre sag. Compare a 0.15 t rating with 8 t. Sustained overload opens a gap in the deck. |
| Steel | Select steel and use **Bend test**. A permanent change to a member’s unloaded length indicates yielding. |
| Fracture | Choose ductile, brittle or fatigue behavior. Set strain and impact limits. Brittle members use 55% of the strain threshold and skip steel yielding. Fatigue accumulates under repeated stress. |
| Earthquake | Set peak acceleration and frequency. **Earthquake** drives the supports for eight seconds and shakes vehicles. Try **Stress map** while the ground moves. |

## Inspection and tools

Use the numbered member selector in **Structures · Live**. A gold marker identifies the selected member. **Inspect** shows length, axial force, current and peak strain and damage. **Find worst** selects the highest recorded strain relative to its limit. **Stress map** shades members from blue to red by current strain utilization and fades the wall surfaces.

- **Breaker** severs one member. **Wrecking ball** applies a localized impact to nearby nodes.
- **Toggle torch** heats a selected member until it separates. Switching it off early allows cooling.
- **Weld** reconnects a broken member within 0.25 m of its original length at 80% strength. **Replace member** restores its original properties when the endpoints are within 25% of their original spacing.
- **Rebuild frame** resets structural positions, connections, foundation settlement and rubble. Move the vehicle clear before rebuilding.

## Simulation scope

Relay uses a real-time constraint solver with lumped joint masses. Cable links carry tension only. Bridge loading approximates a moving load over neighboring joints. Soft-body vehicles contact moving wall triangles and beams. Stock trucks use oriented boxes that follow the structure. Rubble is capped at 96 pieces. Structural values are game parameters and are unsuitable for engineering or safety decisions.

---

# Phase 2 · Frame Lab structures and collision tests

## Fatigue
Select a beam in Frame Lab. Fatigue cycles sets an approximate life at yield strain (default 80, zero disables). Each unloading or reversal after exceeding half the yield strain consumes a cubic share of life. Springs are exempt. At full fatigue the beam fails. Inspect a beam during Play for fatigue and failure cause. These are gameplay approximations, not calibrated engineering predictions.

## Reinforced sections
Extra section layers adds parallel load paths on the selected beam. Two extra layers triple the axial stiffness and load at a given strain. Damping scales with the square root of area. Adjust node masses yourself to account for reinforcement.

## Progressive collapse
Crush beams lose stiffness as they permanently shorten. Peak softening is reached at 45% permanent shortening. The default maximum loss is 65%. Zero disables this effect. Unloading does not restore lost stiffness during a run.

## Welds
Set weld area above zero to attach a failure threshold to a beam. The solver estimates signed axial force from the constraint multiplier each substep. A tensile force above area in mm² times strength in MPa ruptures the connection. Compression alone cannot pull a weld apart. This represents a tensile weld link.

## Bolts
Use a positive bolt diameter to activate a fastener group. The rounded count multiplies the nominal circular area and material strength. For a link oriented along a shear path, check Bolt in shear to compare the absolute link load with 58% of the tensile capacity. Otherwise only positive tension can pull bolts apart.

## Hydraulics
Give a beam positive travel. Hold I to extend or U to retract the active vehicle’s rams. Travel is capped at 80% of initial length. The actuator target moves at the specified rate and its constraint impulse is capped by the kN limit. A jam can overload it. Set the beam break strain accordingly.

## Component friction
Set friction per node. A face or tube interpolates its node coefficients at contact. Self and vehicle contacts use the geometric mean of both sides with a higher grip limit at low slip. Ground tires retain the separate tire model.

## Tear paths
Mark adjacent panel-edge beams with positive seam strain. At the tensile threshold a seam breaks, the adjacent panel triangles open and connected seam thresholds drop by 40%. Pieces separate when their last load path breaks. This splits authored seams only. Arbitrary imported meshes are not remeshed.

## Torsion
Set Twist rigidity on a shaft with a connected non-collinear arm at each end. Relay selects the widest perpendicular lever at each end, using distinct reference nodes. The signed angle between these arms resists twisting and takes a permanent set above Twist yield. Breaking either arm releases the twist constraint. An isolated two-node link cannot define a rotational frame.

## Swept collisions
Fast Frame Lab nodes sweep against radius-expanded box slabs in box space and against moving nodes using relative time of impact. The box sweep is conservative near corners. Moving panel and tube contacts use conservative advancement. Terrain sweeps check cell and triangle boundaries. Use box barriers for thin high-speed targets.

## Barrier
Choose Barrier in Collision range. Expand Test equipment settings to set wall width, height and angle. Target offset moves the wall across the lane. Use launch speed A. Pause after impact detects a non-terrain collider hit above 3 m/s.

## Drop test
Set release height from the lowest point of the rotated vehicle and roll angle in degrees. Play releases A from rest above a level pad. Try 90° for a side drop or 180° for a roof drop.

## Rollover
A one-sided six-meter ramp lifts the right side of the vehicle. Tune launch speed, lateral offset and rise. Whether it rolls depends on the track, center of mass and impact speed.

## Crash sled
Use speed A and pulse duration. Wheel hubs act as sled mounts. After a 0.25 s run-up, a half-sine pulse removes the commanded launch velocity from the mounts. Other nodes decelerate through their beams. Hubless rigs use the lowest layer instead.

## Wind tunnel
The tunnel restrains the rig and estimates axial drag by summing pressure over projected triangles at a chosen speed and yaw. Read force and dynamic pressure on the fleet HUD. It uses independent panels with a fixed drag coefficient and does not model occlusion or turbulent flow.

## Rigidity bench
Raise the vehicle clear of the floor, pin its rear section and apply opposing vertical forces to the front corners. The HUD reports instantaneous roll change and torque divided by absolute twist. Let the rig settle before comparing variants. Use a chassis with width and longitudinal separation.

## Live graphs
During Play press B. Select a beam to lock the two-second force and stress traces. Positive indicates tension. Stress is nominal axial force divided by the base area times the layer count. Zero area uses 120 mm². Traces reset when selection changes and auto-scale independently.

## Damage map
Press B and toggle Damage map. Cyan means undamaged. The color moves through yellow to red as permanent set, buckling or fatigue accumulates. Failed paths are drawn in red for diagnosis, including the gap between disconnected endpoints. This overlay does not restore failed links.

## Crash replay
During Play click Replay. It pauses live physics and shows a wireframe recording for the fleet. Drag the timeline, step single frames, play at quarter speed or switch projection. Return restores the previous pause state. The in-memory buffer retains up to six seconds at 120 Hz, reduced for large fleets. Reset clears it. This records simulation states, not video.

## Compare original
In Replay enable Compare original to see a pale reference for the selected driver, aligned to the recorded chassis orientation and center. The readout is the largest node displacement in that frame, including loose parts and suspension travel. It is not permanent strain.

## Physics Lab
Open Frame Lab → Physics Lab. Choose a beam and vary stiffness and signed axial strain. Read the elastic trial load and first failure threshold. The curve flags yield without simulating post-yield plastic flow. Apply stiffness updates the Frame Lab draft with undo support.

## Crash Lab
Open Crash Lab (formerly Collision range), choose the scenario and configure the equipment shown. Build range replaces the current scene with an undoable setup. Save project stores that setup. During Play choose Report to download JSON with launch speeds, impact readings, permanent strain, loose nodes and per-beam failure times and causes. Test reports are snapshots of the live run. Replay scrubbing does not rewind the live solver.

### Continuous contacts
The solver advances a fast node against the interpolated motion of a triangle or tube. It resolves normal overshoot using inverse masses. Terrain sweeps test the node underside along the grid rather than sweeping a tire volume. The moving-feature search has a 16-iteration budget. Grazing hits, degenerate triangles, animated scenery and extreme speeds may still clip. This is not a general mesh-to-mesh collision guarantee.
