# Relay 3D · Game Engine

Build 3D games offline, sculpt terrain, script gameplay and test custom node-and-beam vehicles.

**[Download the project](https://github.com/platinum831/game-engine/archive/refs/heads/main.zip)** · [Engine roadmap](ROADMAP.md) · [Junkyard Garage roadmap](junkyard-garage/ROADMAP.md) · [Collision Range guide](guides/Collision-Guide.md) · [Editor workspace](guides/Editor30.md) · [Physics 31](guides/Physics31.md) · [Body 32](guides/Body32.md) · [Motor 33](guides/Motor33.md)

## Start here

1. Extract the download. Open **Relay-Collision-Range.html** in Edge or Chrome with WebGL enabled. No install is needed for the editor.
2. Press **Play** to launch the pickup and coupe. Press **P** to resume, **V** to switch vehicles or **R** to reset.
3. Open a JSON project from [examples](examples) or import one of the [11 rigs](rigs) in Frame Lab. Save project downloads editable JSON. Export HTML creates a playable game.
4. For 2D projects open [classic/Relay.html](classic/Relay.html) and load Moon Run from the same directory.

## Development roadmap

[Browse the read-only roadmap on GitHub](ROADMAP.md). Expand any phase to see individual statuses. For live search and filters, open **roadmap.html** from the extracted project.

The 969 entries across 50 phases include 879 feature goals, 15 editors, 33 test tools, 39 current capabilities and three deferred items. Some goals overlap with tools. Counts describe entries, not a percentage of engineering work completed. Partial means a related capability exists with limits, such as tire compression without a full tire carcass simulation.

| Phases | Focus |
| --- | --- |
| 1â€“3 | Editor stability, soft-body collision and vehicle construction |
| 4â€“6 | Suspension, tires, drivetrain, soil and water |
| 7â€“9 | Graphics, audio, machinery and destructible worlds |
| 10â€“11 | Gameplay, AI, mods and publishing |
| 12 | Multiplayer, iOS and Android exports deferred |
| 13–15 | Advanced vehicle physics, mechanical systems and vehicle construction |
| 16–18 | World simulation, structural engineering, destruction and graphics |
| 19–21 | Performance, engine architecture, development tools and AI |
| 22–24 | Additional vehicle types, simulation laboratories and publishing |
| 25 | Next-generation vehicle physics |
| 26 | Advanced crash and mechanical simulation |
| 27 | Advanced vehicle realism |
| 28 | Advanced AI, traffic and driving intelligence |
| 29 | Professional scripting, modding and developer tools |
| 30 | Complete engine overhaul |
| 31 | Next-generation physics engine |
| 32 | Professional soft-body vehicle simulation |
| 33 | Advanced engine and drivetrain simulation |
| 34 | Professional vehicle construction |
| 35 | Tire and suspension overhaul |
| 36 | Graphics and rendering overhaul |
| 37 | Open-world development |
| 38 | Advanced vehicle audio and procedural engine sounds |
| 39 | Professional force feedback and simulator hardware |
| 40 | Advanced destruction and environmental physics |
| 41 | Character creation and ragdoll physics |
| 42 | Construction equipment and heavy machinery |
| 43 | Farming and agricultural simulation |
| 44 | Boats, aircraft and specialized vehicles |
| 45 | Professional animation and cinematic tools |
| 46 | Advanced scripting and native plugin architecture |
| 47 | Large-scale AI and autonomous traffic |
| 48 | Advanced game creation and gameplay frameworks |
| 49 | Professional game packaging and distribution |
| 50 | Engine optimization, stability and release preparation |

### Run a roadmap task

On Windows, open **Relay-Roadmap.cmd** in a trusted checkout with Node.js and the signed-in Codex CLI installed. Keep the launcher window open and its private link to yourself. Use one launcher per checkout.

Choose **Run feature** for one item or **Run section** for every unfinished item in that area of the phase, including filtered items. Confirm the scope to start a separate local Codex job. Available and deferred items have no action. The browser tab displays activity and refreshes the local status counts when the job ends. Hosted copies check GitHub every minute and when the tab becomes visible.

Each job can edit the checkout and requests testing and GitHub publication of verified changes. Access depends on local permissions and credentials. Check the final report for any steps that still need attention. The public HTML only copies a prompt to paste into Codex.

## Guides and limits

[Developer studio](guides/Studio29.md) explains scripts, mods, the driving test and live debugging.

[Driving intelligence](guides/Traffic28.md) explains the AI drivers, Junction Park, traffic rules and GPS controls.

[Vehicle realism](guides/Realism27.md) covers breakable parts, repairs, terrain, damage saves and towing.

[Crash and mechanical simulation](guides/Crash26.md) explains the Phase 26 driving setup and test loads.

[Vehicle dynamics](guides/Dynamics25.md) covers enabling Phase 25, applying test loads and configuring Windows wheel torque.

[Professional publishing](guides/Publish24.md) explains game packages, release channels, driving controls and display setup.

[Simulation laboratories](guides/Labs23.md) covers the proving ground, fault injection, live measurements and downloadable reports.

[Vehicle garage](guides/Vehicles22.md) covers vehicle types, operating controls, matching test courses and the custom vehicle SDK.

[Living world](guides/Living21.md) covers traffic AI, district simulation, delivery missions and autonomous tests.

[Developer tools](guides/Dev20.md) covers Lua, plugins, rendering graphs, animation, Git, project history, testing and game builds.

[Simulation runtime and performance](guides/Runtime-Performance.md) covers vehicle physics, streaming, profiling, replay checks and benchmarks.

[Driving graphics and capture](guides/Driving-Graphics.md) covers lighting, reflections, resolution, vehicle finishes, cockpit weather, cameras and video.

[Structural driving guide](guides/Structures.md) covers node-and-beam buildings, bridge loads, demolition, inspection and repairs.

[World Lab driving guide](guides/World-Lab.md) covers deformable ground, storms, wildfire, water and fluid spills.

[Vehicle fabrication guide](guides/Fabrication.md) covers the 3D part editor, mesh imports and testing new parts in Play.

[Mechanical driving guide](guides/Mechanical-Driving.md) covers truck and Frame Lab setup, live diagnostics, powertrain failures and service.

Read [Frame Lab](guides/Frame-Lab-Guide.md), [terrain deformation](guides/World-Deformation.md) and [earlier workflow guides](guides). The current editor supersedes earlier 3D builds. Multi-vehicle deformation requires Frame Lab rigs. High-speed impacts can clip, large rigs increase CPU cost and crash damage resets on replay. This simulation is intended for games.

## Build the editor

Use Node.js 20+ with esbuild 0.25.5 on PATH or set ESBUILD_BINARY_PATH to its executable. Run `node build.mjs` from the repository root. The build bundles [editor source](src/duel.js) into [the template](src/duel.html) and replaces Relay-Collision-Range.html. Vendored Three.js, cannon-es and fengari-web include their licenses in src.

To run collision and braking diagnostics, change into src and run `node duel/check.mjs`. This prints measurements for comparison.

## Vehicle Workshop

Open **Frame Lab → Vehicle Workshop** to build chassis bays, fit breakable powertrain mounts, swap parts, route torque and bind a static GLB. Use **Scales** in Frame Lab to check the draft mass, center of gravity and axle loads. See [Vehicle construction](guides/Vehicle-Workshop.md) and [Crash Lab and structures](guides/Structures.md). The Collision range button is now named Crash Lab.

## Windows editor

Run the Windows build below and launch **windows/Editor/RelayEditor.exe**. Keep the entire Editor folder together. This is a desktop WebView2 application with a separate local profile. Move projects between the browser and desktop versions via Save project and Open. See the [editor guide](guides/Editor.md) for the project library, recovery, batch editing, layouts and profiling.

## Windows games

On Windows x64 with .NET Framework 4.8 and WebView2 Runtime, run `./windows/build.ps1` in PowerShell. It downloads the WebView2 SDK from NuGet and compiles RelayBuilder.exe. Keep Kit beside the builder and follow [the builder guide](windows/README.txt) to package an exported HTML game. Distribute the resulting game folder or installer. Only compile trusted C# extensions. They run with the player's permissions.

Compiled Windows binaries and the retired inline EXE exporter are excluded.
