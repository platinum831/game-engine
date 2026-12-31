# Driving with Phase 25

For a quick start, choose **Runtime → New test range**, then **Dynamics 25 → Enable Phase 25 → Apply**. Save the project or export a game to keep this setting. It applies to every node-and-beam rig in the scene. Older scenes keep their original solver until enabled.

Press Play, accelerate with W, steer with A/D and expand **Dynamics · 25** on the right. The readings follow the selected vehicle. V changes drivers. Restart the simulation to clear damage. The panel also appears in exported games. Its buttons are destructive test loads, so use a fresh run to compare each effect.

| Experiment | What to look for |
| --- | --- |
| Crush beam | Permanent set in mm and plastic work in joules. The solver accounts for strain rate and accumulated plastic deformation. |
| Twist frame | Front and rear cross-members receive opposite torques. Repeated twist cycles age longitudinal members. |
| Sidewall strike | Lateral load deflects the tire mesh and reduces available grip. Cord overload collapses the tire and removes pressure. |
| Curb strike | A suspension link overload causes fracture and toe change. |
| Shock driveline | Torque transients add shaft wear. A broken shaft transmits zero drive torque. |
| Rupture lines | Watch oil, coolant and temperature. Low oil or overheating seizes the engine. |
| Head-on crash | Set up two soft-body rigs in Collision Range, then enable Dynamics. Compare normal collision energy loss, peak impulse and permanent set with V. Each car receives half of each contact's energy loss for reporting. |
| Release panel | Connected triangles separate with inherited velocity. Broken edges also release faces during a crash. Debris bounces on the terrain and expires after 18 seconds. Loose structural nodes remain in the vehicle solver. |
| Toggle crosswind | A world-space 18 m/s crosswind changes side force, lift and drag. Pressure is applied to live triangles, so losing bodywork changes the loads. |
| Toggle wheel torque | Steering angle, steering rate and front tire impulses produce a filtered signal. A browser displays the signal even without a motor. |

These are real-time approximations. The parameters have not been calibrated against measured crash data. Loose panel graphics do not collide with other vehicles. Use rig faces for aerodynamic loads and visible panel separation.

## Windows wheel output

Use the included Runtime24.zip in Publish to build the Windows game. To compile it yourself, run windows/build.ps1 and windows/runtime24.ps1 with the Windows 10 SDK and .NET Framework 4.8 targeting pack installed. Connect a compatible [Windows racing wheel with a motor](https://learn.microsoft.com/en-us/uwp/api/windows.gaming.input.racingwheel.wheelmotor) before starting Game.exe with the `--wheel` argument. Set up steering and pedals in Publish. Use **Toggle wheel torque** to arm output per vehicle. The host picks the first motor-capable wheel. Output is capped at 18% with 80 ms effects and stops on focus loss. The panel indicates the requested signal, not measured torque. Physical direction and force still need hardware verification.

## Tests

Run `node build.mjs`, then `node tests/dynamics25.cjs` with Edge, Playwright and the rebuilt kit. Append 1 through 10 for an individual case. Test 7 saves and reloads a two-car crash. Test 10 captures WebView messages through a browser test double and drives the packaged HTML. The Windows startup test is separate.
