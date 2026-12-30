# Driving graphics and capture

Choose **Driving FX** beside **Structures**. Enable effects, press **Apply**, then **Play**. Save the project to keep your settings. The **Render · Live** panel shows what ran and offers controls for the active effects. Start with a few effects, especially on devices using software WebGL. **Clear effects** followed by **Apply** switches off this panel and the Phase 18 passes.

## Lighting and performance

- **Global illumination** estimates a single diffuse bounce in screen space. **Screen-space reflections** march reflected rays against the visible depth buffer. Both can miss hidden or offscreen surfaces.
- **GPU ray tracing** tests reflected and shadow rays against up to 24 nearby object bounds. WebGL runs the shader on the available graphics adapter, with a software fallback. This does not use vendor-specific ray-tracing cores or trace every triangle.
- **Temporal anti-aliasing** uses eight jitter positions, motion reprojection, depth rejection and color clamping. Fast-moving objects may leave trails. **Dynamic resolution** scales from 50% to 100% of the initial pixel ratio according to measured frame time and the target FPS.
- **GPU particles** draws a procedurally animated dust plume behind moving vehicles. **Virtualized geometry** loads visible triangle clusters for eligible static meshes and releases them when they leave the view. The source geometry remains in memory. **Automatic LOD** generates two reduced meshes from clustered vertices. A larger pixel threshold reduces detail sooner.
- **Parallax occlusion** samples procedural relief on upward-facing surfaces. **Tessellated terrain** adds a 96 × 96 patch near the vehicle. Both are visual effects. They do not change the collision surface.

## Vehicles and weather

- Set body tint and roughness with **Automotive paint**. **Metallic flakes and clear coat** adds highlights and a separate glossy layer. Compatible body panels retain their deformation and wear shading.
- **Windshield refraction** uses an optical index of 1.52. Choose **Toggle cockpit** to return to the exterior. **Rain droplets** respond to rain, speed and **Washer spray**. **Windshield wipers** clear drops along two swept arcs. **Toggle wipers** parks or restarts the blades.
- **Dynamic wet roads** responds to the starting film, rain and drying. **Soak road** immediately increases wetness. **Tire smoke** uses slip, braking and speed. **Engine heat distortion** follows the rear of the vehicle and engine RPM.

## Camera and recording

1. Enable **Cinematic camera**. Expand **Camera keyframes** in the settings dialog. Edit the duration in seconds, vehicle-relative X, Y and Z offsets in metres, and field of view in degrees. Add or remove shots, up to 24. The sequence loops.
2. Use **Pause shot**, **Next shot** or **Driving camera** in Play. Driving camera returns control to the cockpit or chase view.
3. Enable **Photo and video**. Select **Photo mode** to freeze the simulation, orbit and zoom, then **Save PNG**. Choose **Resume driving** to continue.
4. Use **Record video** and **Stop video** to download a silent browser recording. Video uses WebM or MP4 according to browser support. The recording canvas keeps its starting dimensions. Both capture tools omit the HTML editor controls. Check browser download permissions if saving more than one file.

For the browser suite, run `node tests/graphics18.cjs` with Playwright and Edge installed. Set `RELAY_SOFTWARE=1` to exercise the software-rendering path.

