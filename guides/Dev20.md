# Relay developer tools

Select **Developer** beside Runtime. To start with vehicles, choose **Runtime → New test range** first. That replaces your current scene. Save your work first. Select options in Developer, apply them, close the panel and press Play. Use WASD to drive.

## Scripting and editor extensions

- **Code** switches object scripts, searches, indents with Tab and compiles before applying. Apply changes before switching tabs. **API** lists the public Lua globals and functions. Try example places a tachometer script in the editor.
- **Plugin SDK** accepts a JSON manifest with sdk 1, a unique name, an object role and a Lua tick string. Download a starter, change tick, choose the JSON file and install. An enabled plugin gets a separate Lua state and executes before object scripts on the first matching object. Reinstall by name to update. These are Lua gameplay extensions. Native libraries and arbitrary browser scripts are outside this SDK.
- **Windows** creates movable, resizable telemetry panels. Select fields, preview, drag by the title, resize and save. Use distinct names for multiple dashboards. They use placeholders in preview and live vehicle data in Play.
- **Live Lua** appears during Play in the editor. Reload replaces the selected object's script and resets its Lua globals while the drive continues. Compilation errors leave the previous script running. Save the project after stopping.

## Rendering and motion

- **Shader graph** generates a fragment shader for emissive glow. **Material graph** controls roughness, metalness and hue on standard materials. Choose earlier node outputs from the A and B menus. Select the desired output pins before applying. Time uses seconds, Speed divides m/s by 30, RPM divides by 8,000. Invert computes 1 minus A. Sine ranges from zero to one. Both graphs target the player.
- **State machine** animates an attached rear wing. Edit the JSON state list, transition condition, rate and angle. The first state is the start state. **IK** solves a two-link roof boom in the vehicle plane. Targets outside its reach clamp to the nearest feasible bend.
- **Skeleton** creates a rigid articulated accessory. Choose a bone and edit its local offset, length, parent index and sorted time/angle keys. Update it before changing selection. Scrub to preview. Save rig attaches it. **Motion capture** loads BVH files up to 8 MB and 256 joints, including end sites. Set meters per unit first. Playback uses a separate vehicle-mounted skeleton with source frame timing. These tools do not retarget an arbitrary skinned character.

## Project workflow

- **Git** writes a Git fast-import stream. Run the commands shown after export in Git Bash from your repository. The generated commit uses a unique relay branch and writes project.json. Provide the full parent SHA to continue an existing tree. Without a parent, the snapshot has independent history. Review before merging. Load checked-out JSON with the file picker. The browser does not push to a remote.
- **History** stores named snapshots in IndexedDB. Save the project after the first snapshot to retain its identity across reloads. Download important versions before clearing browser storage. **Compare** uses property paths and array indices. Reordering objects can give large diffs.
- **Dependencies** groups embedded assets and lists owners. **Asset check** scans the current project or an unopened project for missing or unreadable models, bindings, skins and textures.
- **Migration** upgrades unversioned transforms and defaults, then maps legacy lua fields to script in schema 2. Unknown newer schemas are rejected. Save a new file after conversion.

## Builds and checks

**Build profiles** applies camera and graphics quality during game export. The release checkbox omits custom dashboards, profiling and benchmark controls. **Game tests** runs scripted keyboard input on simulation ticks and checks values at step boundaries. Disable benchmark and replay controllers first. The report includes each measured value, limit and result. **Loading screen** designs an exported game's launch panel with an optional embedded logo under 2 MB. Players press the chosen button after the scene is ready.

Run `node build.mjs` followed by `node tests/dev20.cjs` with Playwright, Edge and Git installed. Pass a feature number from 1 to 20 to test it individually.
