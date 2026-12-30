# Simulation runtime and performance

Open **Runtime** on the editor toolbar. Select options, then choose **Apply** for your current project or **New test range** to replace it with a flat driving course. Save your work first. The range can also be undone. Press **Play** and expand **Runtime · Live**. Drive with WASD. Benchmark and replay modes initially control the accelerator and steering for you. Stop Play before changing runtime settings. Clear options and apply to return to normal simulation.

## Vehicle simulation

- **C++ beam solver** uses four constraint passes. The web editor and WebView use the WebAssembly build of the same C++ kernel as the Windows x64 DLL. The rest of the driving loop remains in JavaScript. Rigs above 350 nodes or 3,200 beams and specialized leaf, air and independent spring cases use the existing solver. The live panel counts fallback batches.
- **Multithreaded physics** spawns two worker-owned groups of 24 roadside props with collisions, gravity and feedback to the vehicle. **GPU compute physics** uses floating-point WebGL2 targets for 1,024 gravel particles. These are secondary simulations. The main vehicle stays on the CPU.
- **Sleep idle vehicles** lets parked rigs rest and wakes them on approach or with Wake fleet. **Spatial partitioning** indexes static collision candidates. **Adaptive physics substeps** increases solver work with vehicle speed and deformation.
- **Independent simulation rates** sets fixed physics steps at 60, 120 or 240 Hz and caps drawing separately on the browser event loop. Actual throughput depends on the display and hardware.

## Loading and drawing

- **Background asset loading** decodes embedded box images asynchronously. **Texture streaming** takes priority on static scenery, using full resolution near the player, smaller previews farther away and releasing distant maps.
- **Disk world streaming** uses Endless terrain and IndexedDB for generated height tiles. Reload sectors exercises the read path. Storage restrictions can force procedural generation. **Floating render origin** shifts the scene and camera during rendering, preserving double precision simulation positions.
- **Occlusion culling** checks static scenery bounds against opaque axis-aligned boxes. **GPU instancing** combines matching static geometry and materials. **Automatic mesh batching** merges eligible remaining geometry. Collision objects stay separate. To measure each optimization alone, start a new range with just that option. Textured barriers are excluded from grouping.

## Diagnostics

**Memory profiler** tracks unique mesh buffers, peak bytes, texture and geometry counts and JS heap where available. These are partial resource measurements. **Physics bottleneck analyzer** ranks measured stages over 30 ticks. **Crash dump analyzer** keeps up to 120 samples and freezes on script errors or invalid vehicle state. Save dump exports JSON. Analyze dump reads local captures up to 8 MB and reports speed, broken beams and invalid nodes. A browser process crash can lose in-memory data.

## Reproducible tests

1. Enable **Automated benchmark scenes**, choose Sprint, Slalom or Pileup and create a new range. Apply alone runs the chosen input pattern in your existing scene. After half a second of warmup, the drive measures frame intervals and simulation time for 2.5 simulated seconds. Save results exports JSON.
2. For **Deterministic simulation testing**, use a fresh range and leave asynchronous props, random scripts and gamepads off. Replay inputs resets and compares per-tick hashes of positions, velocities and beam state rounded to five decimals. The first mismatch is reported. Export trace saves the hashes. A pass describes that run on that platform.
3. **Performance regression testing** runs the benchmark. Set baseline stores a local reference. Run again compares tick cost, p95 frame time and average frame time. A slowdown above the selected percentage in any metric flags a regression. Repeat under comparable load and keep the viewport, scene and settings consistent. Clear baseline to start over.

## Developer verification

Use Zig 0.13 and the Visual Studio x64 linker on Windows. Run `./runtime19.ps1 -Zig zig`, then `python tests/kernel19.py ./RelayPhysics.dll`. The DLL exposes positions(), links() and solve(nodeCount, beamCount, dt) with shared buffers for one caller at a time. See src/runtime19.mjs for the double layout. Build with `node build.mjs` and run `node tests/runtime19.cjs` with Playwright and Edge. Pass a number from 1 to 20 for one test or `combined` for the saved-project drive.
