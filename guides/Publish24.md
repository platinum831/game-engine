# Publish a driving game

Open Relay, load a driving project and click **Publish** beside the simulation labs. To reproduce the tests, choose the driving range in the performance tools first. Save settings before using the regular game export. Package buttons use the current form directly. Open the exported game to try launcher, update and display settings.

## Choose a target

| Target | What to do |
| --- | --- |
| Windows x64 | Extract the editor ZIP and select its Runtime24.zip in Publish. Choose Windows ZIP. Extract the game folder and run Game.exe with the WebView2 Runtime installed. F11 toggles full screen. |
| Linux | Extract and run ./Play on a desktop with xdg-open and a WebGL browser. Restore the executable bit if your extractor strips it. |
| macOS | Extract Relay.app on a Mac. Its launcher opens the included game in the default browser. Sign and notarize the app before public distribution. |
| Steam Deck | Extract the Deck ZIP in Desktop Mode. Use Play with a browser that exposes the controller. The preset targets 1280 × 800. |

To rebuild Runtime24.zip from source on Windows, run windows/build.ps1 to prepare the SDK files and then windows/runtime24.ps1. Use only a kit from a trusted source. The Windows host renders the same web game as the browser export.

## Steam and Workshop

Enter your app and depot IDs and supply the Windows kit. Inspect the generated [SteamPipe](https://partner.steamgames.com/doc/sdk/uploading) scripts before uploading. Place your licensed steam_api64.dll alongside Game.exe in content and configure the Steam launch argument `--steam` for [Steamworks](https://partner.steamgames.com/doc/sdk/api) initialization, callbacks and shutdown. Relay does not store account credentials or upload builds.

**Workshop item** creates item.vdf and a scene in content. Check the metadata and submit it using your [Workshop](https://partner.steamgames.com/doc/features/workshop/implementation) publishing workflow. Enable Workshop import to let a driver select an installed scene.json at startup. Subscription management is manual.

## Release a course update

1. Use a unique trusted HTTPS feed URL per game. Permit cross-origin reads for your game. Export the game and keep a **Release JSON** of that exact project and build number.
2. Change the course, increase the build number and generate a new full release. Publish it at the configured URL. The game checks on startup and can cache the last valid update in browser storage.
3. For a smaller update, select the previous release file and choose **Create delta**. Host the resulting patch at the same URL. The game checks the base version and both SHA-256 hashes. Keep a full release available for drivers who missed a version or use a different project profile.

Updates replace project data. Redistribute the game for runtime or publishing settings changes. Protect the feed like a software release channel. Only use trusted projects, content packs and bundles.

Use **Create pack** to distribute an optional driving scene. Install packs in Publish before exporting to offer them in the game. **Bundle** stores shared embedded resources once. **Build bundle** reconstructs a game from that ZIP.

## Configure the driver experience

- Set a launcher title, accent and start button. Drivers can select quality and full screen. Edit translation dictionaries by language and exact source text for the launcher and driving HUD. Check HUD size, contrast, captions and reduced motion in the exported game.
- Connect devices, press a button and choose **Inspect devices**. Use the reported zero-based indices. Set steering, dead zone, throttle and brake mappings. Check pedal inversion at rest. Avoid sharing a button between the brake and a gear.
- For a soft-body rig, map reverse followed by gears 1 through 6. No selection opens the clutch. X disengages it manually. Assign a separate axis for progressive rear braking. Dual rumble communicates engine speed, slip, braking and impacts on supported devices. It does not command wheel torque.
- Enable side windows in a browser export. Allow popups, open **Left display** and **Right display**, move them to the corresponding screens and return focus to the main view. Adjust the angle in Publish. The Windows player blocks popups.
- **Stereo preview** splits the main view into two eyes. **Enter VR** requests an immersive WebXR session with a compatible browser and headset. Serve the game over HTTPS. Use the regular controls for driving.

## Verification

Run `node build.mjs` and `node tests/publish24.cjs` with Edge, Playwright and the Windows kit ready. Append a feature number from 1 to 20 for one test. Browser coverage includes exported driving games, intercepted update feeds, simulated Gamepad devices, stereo preview and two live side windows. The Windows player also has a `--test` startup check.

Before shipping, test each target OS, Steam account integration, Deck hardware, physical driving peripherals, display geometry and headset sessions on your intended setup. Browser checks alone cannot certify those targets.
