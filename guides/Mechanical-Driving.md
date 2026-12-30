# Mechanical systems in Play

Select a truck or a Frame Lab vehicle in the scene and open **Mechanical setup** in its inspector. Set the initial conditions and click **Apply mechanics**. Save the project to keep those settings. Use **Play**, expand **Mechanics** at lower right, and accelerate with W. Brake with Space. Each vehicle has its own simulation. Switching the active rig changes the readout.

**Reset** starts another run with the configured conditions. Driving damage, energy use, mileage and service during a run do not rewrite the saved project.

## Try these scenarios

- Set four cylinders and cylinder 1 rod health to zero. One cylinder loses compression and the remaining three contribute 75% of healthy combustion torque. A leaking gasket affects cylinders 1 and 2. Compare high temperatures, low oil supply and worn seals. A broken timing drive stops combustion across the engine.
- Crash the front into a barrier to puncture the radiator, or reverse into it to dent the tank. Watch coolant, temperature, capacity, fuel and rail pressure. Use initial damage settings to reproduce faults without a crash.
- Set the pump fuse to 4 A against a 6 A load. In Play, replace fuses and restart the engine. Replacement cannot reconnect an open circuit. Try a failed alternator or a flat battery and check starter behavior.
- Compare the ECU power bands and limiter. Automatic gearboxes apply hydraulic clutch pressure during shifts. Watch converter slip at launch and lockup in high gears. Manual configurations retain manual controls.
- Choose Stock to use the vehicle's original driven wheels. Compare rear drive (2H), four-wheel high (4H) and low (4L). Cycle ranges below 5 km/h. Portal ends add 100 mm of lift and 1.6 times hub reduction.
- Select Hybrid or EV, accelerate, then brake. Watch motor torque, traction battery energy and recovered watt-hours. Leave room in the battery for energy recovery.
- Set distance since service at or above the service interval. Stop and service the vehicle to restore consumables and schedule the next interval. Broken parts still require repair or a reset.

The independent **Relay-Mechanical.html** bench accepts imposed speed and RPM for repeatable experiments. Play uses the vehicle's actual motion and powertrain. This is a game model with simplified pressure, temperature, wear, electrical and energy calculations. Its numerical values are not vehicle engineering measurements.
