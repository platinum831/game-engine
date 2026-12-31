# Vehicle physics · Relay 31

Choose Runtime and create the test range, or open a scene with a node-and-beam driver. Open Physics 31, check the options you want and choose Apply physics. Save the project to preserve them. Play opens live diagnostics at the lower left. Use W to accelerate and Space to brake. Scroll the diagnostics for actions. The same options travel with exported games. Existing projects keep their previous physics until you enable an extension.

## Solver

- C++ predicts node positions and solves supported beam batches through WebAssembly. The Windows DLL exposes the same kernel. Special spring configurations and oversized batches use the JavaScript beam path. Check the fallback count in the native inspector.
- Two workers estimate time to impact from bounding spheres and sampled velocities. Adaptive steps respond to risk, speed, strain and node size. These estimates never replace actual contact detection.
- Deterministic ticks use fixed substeps and suppress asynchronous prop impulses. Replay from reset compares quantized positions, velocities, wheel rotation, rest lengths and fractures per tick for up to 960 input samples. Use the same scene, browser, driver and options. Changes made through other tools, scripts, external devices or live tuning can cause divergence. Reset before recording another run.
- Finite state recovery restores unstable node batches. GPU calculations use WebGL 2 float targets to measure kinetic energy and simulate debris. Energy readback is checked against the CPU. The GPU does not solve chassis constraints.
- Grazing contacts test approaching node pairs and short box sweeps. Vehicle surfaces use a sorted face index. Fleet sweep and prune narrows vehicle pairs while preserving scene order.
- Passive tire impulses account for translation, wheel rotation and dissipated heat. The passive beam solver compares kinetic and linear elastic energy before and after projection. A bounded search reduces excess relative motion, preserves center-of-mass momentum and logs damping and released fracture energy. This discrete budget excludes fixtures, hydraulic actuation, external work, terrain and nonlinear spring energy beyond the linear approximation.
- Corner transfer combines acceleration and center height with measured contact load for tire sensitivity. Shift cargo relocates the configured payload between chassis ends. Set calibration mass to the total loaded mass if both options are enabled.
- High frequency requests 240 control ticks and at least 1,440 integration steps per simulated second. This is a target in simulation time. Sleep skips idle vehicles and anticipates nearby moving bodies. The budget stops additional catch-up ticks after the chosen frame budget and reports discarded backlog over 250 ms.
- The independent worker drives a second, cyan C++ comparison chassis on a simplified ground plane. It runs at 240 Hz independently of drawing. A separate worker solves the primary fleet’s supported C++ constraint batches. The renderer can draw during those solves. The main thread retains control, contact handling and JavaScript fallback spring types. Snapshot transfer can cost more than solving small vehicles locally. Check Worker fleet batches to verify offload.

## Measurement

Run three tests from the live panel on a clear course. Acceleration, steering and braking each take 90 ticks. Reports give displacement, peak speed and the 95th percentile of tick duration. Compare identical scenes and timestep settings.

For calibration enter scale mass in kg, braking entry speed in km/h and level-road stopping distance in metres. The example values are illustrative. The model estimates effective grip from speed squared divided by twice gravity and distance. Brake to a stop to see distance residual. This is a first estimate, not validation against a measured vehicle.

Enable Native solver inspector for batch counts, fallback counts and peak beam force. Dump solver saves local JSON containing node state, inverse masses, constraints, multipliers and a checksum.

## Verification

Build with runtime19.ps1 and node build.mjs. Run tests/kernel19.py against RelayPhysics.dll. Run node tests/physics31.cjs with Playwright, Edge and windows/Runtime24.zip present. An optional argument selects a case from 1 to 20 or combined for the full-option export test.
