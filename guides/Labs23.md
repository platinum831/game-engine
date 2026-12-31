# Simulation laboratories

Choose **Labs** in the toolbar, select an experiment, then choose **New test lane** and press **Play**. This replaces the current scene. Save your project first. **Apply** keeps the existing scene and uses its player soft-body rig. Use the test lane if your Player is a simple vehicle from the Vehicles menu. Drive with WASD, brake with Space, and reset with R.

Use **Jump to lab** to find controls and collapse sections by their headings. The chart shows the last ten simulated seconds of speed (green, full scale 108 km/h) and engine speed (amber, full scale 8,000 rpm). **Save report** exports JSON with settings, current results and the last 3,600 samples at approximately 10 Hz. Download before stopping or resetting. The project saves configuration, not the current run.

## Test procedures

1. **Engine failure**. Accelerate and drop a cylinder for pulsating torque loss. Oil leak reduces simulated oil pressure. Coolant loss raises temperature. Both can seize the engine. Snap shaft cuts torque. Repair resets the injected faults only.
2. **Brakes**. Get above 3 km/h. Release W and hold Space until stopped. Compare the next trial with Heat rotors at the same speed. Brake work heats the rotors, reducing torque. Releasing Space early cancels measurement.
3. **Electrical**. Switch the ignition wire, alternator and headlights. A short blows the 30 A fuse. Clear the short before replacing the fuse. Battery charge and bus voltage affect ignition. This models a single fused circuit.
4. **Material testing**. Pick a material and cross section. Live beam applies the largest signed frame load to a virtual coupon. Pull or Compress applies a rising load to fracture. The simplified stress/strain model uses preset material properties. It does not replace the vehicle's frame material.
5. **Welding**. Select a joint and choose Proof load. The ramp adds to measured beam load. Rupture breaks that beam in the vehicle solver. Capacity uses throat times seam length times 180 N/mm². Reset to restore failed joints.
6. **Structural**. Choose Bridge, Frame or Building for a new lane. Apply reuses existing Structures settings when present. Add 50 kN distributes extra load across movable nodes. Unload removes that load. Displacement and member force come from the structure solver.
7. **Aerodynamics**. Toggle crosswind. Follow the flow markers and watch dynamic pressure and drag. The force model uses relative airspeed, frontal area and drag coefficient.
8. **Fluid dynamics**. Accelerate and brake with a partially filled tank. Toggle baffles and compare liquid tilt and pressure at each end. Tank mass and slosh reaction affect the rig.
9. **Soil mechanics**. Choose soft terrain and lower the blade with Toggle blade. Excavation updates the heightfield. Net displaced volume and soil resistance affect drawbar load. Rigid ground cannot be cut.
10. **Weather**. Compare peak tire slip and water lift across Clear, Rain, Snow and Fog. Cycle switches every five simulated seconds.
11. **Durability**. Adjust the wear multiplier. The equivalent mileage, engine load, tire slip and brake use reduce output, grip and braking. Service restores these wear factors.
12. **Fuel economy**. Drive a baseline and toggle payload to collect the other leg. Compare L/100 km after both legs have distance. For comparable runs use similar speeds and grades. Consumption is estimated from engine power and idle flow.
13. **Crash dummy**. Drive into the end wall. Compare belted and unbelted runs after reset. The two-mass occupant model estimates longitudinal excursion, contacts and peak vehicle acceleration.
14. **Noise and vibration**. Inspect the engine mount's relative acceleration spectrum and RMS. The peak uses a windowed frequency transform. Mount isolation changes measured transmission. The relative engine noise index is a model based on speed and throttle, not calibrated sound pressure.
15. **Performance**. Hold throttle and start Run sweep. A five-second virtual dynamometer progressively absorbs engine torque. Download curve exports a CSV of engine speed, torque, power, absorbed power and temperature. Cancel sweep releases the dyno.

The tests share the same running vehicle. A disabled ignition or ruptured joint can change other readings. For controlled comparisons, select one lab at a time. These simplified models are for gameplay and tuning. They are unsuitable for engineering certification or injury prediction.

## Verification

Build with `node build.mjs`. Run `node tests/labs23.cjs` with Playwright and Microsoft Edge. Append 1–15 for one exercise or `combined` for the project and report round trip.
