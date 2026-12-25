# Relay 3D · Game Engine

Build 3D games offline, sculpt terrain, script gameplay and test custom node-and-beam vehicles.

**[Download the project](https://github.com/platinum831/game-engine/archive/refs/heads/main.zip)** · [Interactive roadmap file](roadmap.html) · [Collision Range guide](guides/Collision-Guide.md)

## Start here

1. Extract the download. Open **Relay-Collision-Range.html** in Edge or Chrome with WebGL enabled. No install is needed for the editor.
2. Press **Play** to launch the pickup and coupe. Press **P** to resume, **V** to switch vehicles or **R** to reset.
3. Open a JSON project from [examples](examples) or import one of the [11 rigs](rigs) in Frame Lab. Save project downloads editable JSON. Export HTML creates a playable game.
4. For 2D projects open [classic/Relay.html](classic/Relay.html) and load Moon Run from the same directory.

## Interactive roadmap

Open **roadmap.html** from the extracted folder. GitHub's file view shows source. Filter by phase, status or collection, search notes, and change individual statuses. Export a JSON plan before moving browsers or files. Import replaces the local plan after confirmation. To change the shared baseline, edit the data block in roadmap.html and commit it.

The 225 entries include 150 feature goals, 15 editors, 18 test tools, 39 current capabilities and three deferred items. Some goals overlap with tools. Counts describe entries, not a percentage of engineering work completed. Partial means a related capability exists with limits, such as tire compression without a full tire carcass simulation.

| Phases | Focus |
| --- | --- |
| 1–3 | Editor stability, soft-body collision and vehicle construction |
| 4–6 | Suspension, tires, drivetrain, soil and water |
| 7–9 | Graphics, audio, machinery and destructible worlds |
| 10–11 | Gameplay, AI, mods and publishing |
| 12 | Multiplayer, iOS and Android exports deferred |

## Guides and limits

Read [Frame Lab](guides/Frame-Lab-Guide.md), [terrain deformation](guides/World-Deformation.md) and [earlier workflow guides](guides). The current editor supersedes earlier 3D builds. Multi-vehicle deformation requires Frame Lab rigs. High-speed impacts can clip, large rigs increase CPU cost and crash damage resets on replay. This simulation is intended for games.

## Build the editor

Use Node.js 20+ with esbuild 0.25.5 on PATH or set ESBUILD_BINARY_PATH to its executable. Run `node build.mjs` from the repository root. The build bundles [editor source](src/duel.js) into [the template](src/duel.html) and replaces Relay-Collision-Range.html. Vendored Three.js, cannon-es and fengari-web include their licenses in src.

To run collision and braking diagnostics, change into src and run `node duel/check.mjs`. This prints measurements for comparison.

## Windows games

On Windows x64 with .NET Framework 4.8 and WebView2 Runtime, run `./windows/build.ps1` in PowerShell. It downloads the WebView2 SDK from NuGet and compiles RelayBuilder.exe. Keep Kit beside the builder and follow [the builder guide](windows/README.txt) to package an exported HTML game. Distribute the resulting game folder or installer. Only compile trusted C# extensions. They run with the player's permissions.

Compiled Windows binaries and the retired inline EXE exporter are excluded.
