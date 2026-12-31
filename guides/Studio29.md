# Phase 29 · Developer studio

Choose **Runtime → New test range** in a new project. Open **Studio 29**, keep Driving tools enabled and choose **Apply to project**. Press Play and expand **Developer · 29**. Stop to change saved settings. For a player-facing release, turn off Driving tools before exporting. Doing so also disables the preview rules and studio mods.

## Scripts

The C# editor stores source in the project. Use a .cs file or edit the Drive template. Start typing an identifier and press Tab or click a suggestion. The highlighted view numbers lines and checks common errors such as unmatched delimiters, unfinished strings, missing semicolons on output assignments and unknown output names. Use Relay Builder to see compiler diagnostics.

**Export .cs** saves the source. For a compiled Windows plugin, export the game HTML and select that HTML and your trusted .cs file in RelayBuilder.exe. Native plugins run with the player's permissions. Only compile code you trust. The Studio ZIP and browser preview do not compile arbitrary C#.

The browser recognizes a single message assignment per line, optionally guarded by a numeric comparison against s.time, s.dt, s.x, s.y, s.z, s.score or s.damage. For example, use this inside Tick.

```csharp
if (s.time < 5) output.message = "Green flag";
```

Set one or more comma-separated breakpoints on preview messages or driving rules. Use Watch for live variables, Step for one simulation tick, Continue to move on and Rearm to repeat. **Live source → Reload preview** changes preview rules for the current run only. Unknown C# is outside the preview. Edit in Studio and apply to persist. The browser debugger operates on preview rules. For full C# hot reload, launch the exported Windows player with `Game.exe --dev-plugin "C:\MyGame\Drive.cs"` and confirm the trusted local file. Saving the file recompiles and replaces its single Plugin class. Syntax errors leave the previous instance active. The window title reports failures. Successful reload resets the plugin's fields and retains the running scene. This developer mode is independent of the scripts compiled into Game.exe. Avoid compiling the same file twice. Restart periodically during long editing sessions because .NET Framework keeps loaded assemblies until exit.

### Rig controls

Place these comment directives in the Studio source. They run in the simulation when the tools are enabled, independent of Windows plugin compilation.

```csharp
// @drive speed < 6 => Throttle 0.75
// @drive speed > 7 => Brake 1
// @drive time > 0 => Torque 1.2
// @drive time > 0 => Grip 1.1
// @drive speed > 5 => Downforce 500
```

Use m/s for speed and newtons for downforce. Brake activates the service brake. Torque and grip are multipliers. Message displays text. The visual graph connects numbered Message, Brake and Throttle actions to speed, time, damage or score thresholds. Add an action first, then a condition and select the target ID. Conditions are evaluated on every physics step.

## Mods

1. Give a tune a unique ID, select its torque multiplier, optionally add driving rules and click **Create mod**. Enter comma-separated dependency IDs if required. Active tuning mods stack, so remove duplicated source rules before applying if needed.
2. **Save JSON** exports a single mod. Load it through the mod file picker. Disable, enable or remove installed mods in the workshop.
3. Vehicle import takes a Relay rig or project JSON with a player rig. Use an unbound soft-body rig. The map picker accepts a Relay project with a soft-body player and imports its active scene. Map and vehicle overrides are applied at Play. Stop to return to the source scene.
4. **Check compatibility** validates API 1, unique IDs, dependencies and content constraints. Enable only one map and one vehicle at once. Dependencies load first. **Export enabled ZIP** bundles enabled entries in mods.json. Importing a ZIP checks the combined set before adding it.

### Plugin catalog

Search the built-in tuning plugins and click Install. **Load catalog** fetches the [official catalog](https://raw.githubusercontent.com/platinum831/game-engine/main/plugins/catalog.json) from GitHub. Install trail-grip, training-limiter, track-aero or towing-boost, then Apply. To propose a free plugin, export its JSON and contribute the manifest to plugins/catalog.json through a pull request. Use a unique ID and test the effect in a driving scene first. The marketplace can also load a trusted HTTPS JSON catalog that permits cross-origin reads. It accepts a list of up to 100 tuning manifests. Here is a minimal catalog.

```json
[{"format":"relay-mod","api":1,"kind":"tune","id":"forest-run","version":1,"requires":[],"enabled":true,"torque":1.08,"rules":[]}]
```

## Developer tools

- **Inspect rig** shows speed, RPM, gear, beam strain and failures, node count, wheel loads, tire slip and pressures.
- **Profile** collects up to 120 frames. Frame CSV contains total frame time, simulation update time and CPU render submission time in milliseconds. It does not measure GPU execution time.
- **Run drive test** resets the scene, accelerates to 3 m/s and applies the brakes. It passes when the rig slows below 0.45 m/s within ten simulated seconds. Download the JSON report to inspect samples.
- In the console, type **help**. Supported commands include status, inspect, profile, pause, step, resume, test, reset and clear. Up and down recall commands. The console accepts named commands only.

## Verification

Run `node build.mjs` then `node tests/studio29.cjs` with Edge, Playwright and windows/Runtime24.zip. Append 1–20 for a specific case. The marketplace test uses an intercepted catalog response. Case 20 drives the HTML inside the exported Windows ZIP. Set GAME29 to keep that package.
