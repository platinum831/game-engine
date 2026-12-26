# Junkyard Garage · Relay conversion

[Game phases](ROADMAP.md) · [Relay engine phases](../ROADMAP.md)

JG 01 is a small persistence test game. The original Unity project remains a reference. This folder owns the game state and integration code.

## Portable logic

Garage.cs uses plain C# with System and LINQ. The compatibility test builds it alongside the existing Relay Windows plugin sample and runs ownership, identity and validation tests without loading Unity.

| Unity reference | Relay conversion | Boundary |
| --- | --- | --- |
| ProjectCar.uid, catalog indexes and parts lists | Id constants and a single holder per part instance | Do not translate by list position |
| GameManager, MonoBehaviour.Update | Session.Transfer and WebView2 messages | Host owns state and validates requests |
| Transform.position and Quaternion | numeric player XYZ, yaw and pitch | Scene adapter applies coordinates in meters |
| JsonUtility and PlayerPrefs | versioned JSON in a dedicated per-user directory | Keep Unity career files separate |
| UnityEngine.Input and Physics | Relay input, movement and colliders | No direct Unity assembly references |
| Unity Resources, prefabs and shaders | placeholder geometry in JG 01 | Asset conversion belongs to JG 02 and later |

No Unity save migration or licensed vehicle assets are included.

## Play the Windows test

Extract the entire ZIP and run JunkyardGarage.exe on Windows x64 with WebView2 Runtime. Walk with WASD or arrow keys. Drag to turn and press Space to jump. Walk up to the yellow alternator on the bench and press E to collect it. At the red truck press E to install it. E can also remove it or return it to the bench. Press F5 to save before quitting. Movement autosaves every 1.5 seconds.

The player pose and unique part location are stored in %LOCALAPPDATA%\JunkyardGarage-Relay\JG01\session.json. If that file is damaged, the previous valid session.json.bak is used. The game refuses newer formats and leaves unreadable saves in place.

## Build and verify

Use Windows x64, .NET Framework 4.8, Node.js 20+, esbuild 0.25.5 and WebView2 Runtime. Run the parent project's windows/build.ps1 once to populate windows/Kit, then run ./build.ps1 -Verify from this folder. The script compiles portable checks, builds the Relay game in out and verifies two launches on an isolated temporary profile. The second launch must restore the position, inventory ownership and hidden pickup, with the original bench and truck present.

The test uses simple generated placeholder shapes. Later JG phases cover importing the garage, driving, repairs and progression.

### Bay 01 asset conversion

Use Node 24. Run `node map.mjs` here for the unsupported component report and `node convert.test.mjs` for regression tests. Optional ignored `assets.local.json` maps exported IDs to overrides, for example `{"jg.bay01/FoundryBay.0":{"model":"D:/Local/bay.glb"}}`. An entry can also specify a PNG or JPEG file in `texture`, plus smoothness, metallic, opacity and repeat. Use absolute paths. Relay centers models and normalizes their longest dimension to one unit before applying object scale. Only package assets you can redistribute.
