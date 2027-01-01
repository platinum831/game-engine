# Motor 33 · Engine and drivetrain

Open a soft-body vehicle scene or start the two-car test range in Runtime. Choose Motor 33, enable the models you want, adjust their settings and select Apply to scene. Play and accelerate with W. The live readout follows the current driver. Settings travel with project JSON and standalone exports. Reset restarts runtime wear and consumable levels. Existing projects keep the earlier powertrain until options are enabled.

## Engine geometry

Bore and stroke override the rig dimensions in millimetres. Set cylinder count in the rig's engine editor. Compression is calculated from swept volume and the clearance volume per cylinder. Connecting rod length controls the slider-crank travel and side loading. Individual pistons track travel and cycle phase. For firing order, use each cylinder number exactly once, separated by dashes. A vehicle with a different cylinder count uses sequential firing.

Cam lift and duration affect breathing. Intake advance varies with engine speed. Exhaust retard affects overlap. The readout reports angles in crankshaft degrees.

## Fuel, air and controls

The injection model uses gasoline density, injector size, pressure and duty limit. The carburetor overrides the injectors when both are enabled. It includes an idle circuit, main jet and accelerator pump. Fuel use replaces the default consumption calculation. Other damage-related fuel losses can still occur.

Turbo efficiency is interpolated from illustrative pressure and flow curves. Supercharger boost follows pulley speed and includes belt drag. Both can operate together. ECU tables have six entries per map. Enter the low-load values for 0, 3500 and 7000 rpm, then the three full-load values at those speeds. The simulation interpolates fuel trim and spark advance between cells.

Arm nitrous from the driving readout. It flows only above the configured speed with more than 80% throttle and no braking. Oil pressure fault simulates bearing starvation. Sustained starvation seizes the engine. Overheating and excessive effective compression can also damage the gasket and pistons.

## Transmission

Gear fatigue tracks individual teeth per gear. Chip active tooth creates an intermittent fault. The hydraulic converter replaces the friction clutch and models multiplication, fluid heating and lockup. Build a differential adjusts the front torque share and separate front and rear coupling rates. Zero coupling leaves an axle open. Only driven wheels receive torque.

## Dyno and tests

Run dyno samples a separate copy of the engine across the rev range at full throttle. Export CSV saves rpm, Nm and kW. The sweep estimates crank output before drivetrain losses. It does not measure wheel power or certify real engine performance. The maps and failure thresholds are simulation approximations.

Run node tests/motor33.cjs with Edge, Playwright and windows/Runtime24.zip. Pass 1 through 20 to isolate a scenario or combined to exercise a saved project and exported game.
