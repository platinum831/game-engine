# Fabricating a vehicle in Relay

Open **Frame Lab → Fabricate** on a new Ridgeback or a saved rig. Drag the preview to orbit, scroll to zoom and right-drag to pan. Coordinates are metres. X runs across the vehicle, Y is up, and the nose faces negative Z. Each placement uses the centre of the part's bounds.

1. Choose a tool, set dimensions and position, and check the preview. The panel shows the proposed totals for the whole rig.
2. Choose **Fit to vehicle**. Use Frame Lab's undo to revert. Reopen Fabricate to resize the most recently mounted part, or start another.
3. Choose **Apply to player**, save your project and press **Play**. Drive with W and brake with Space. Use wire view to inspect the physical structure. Save the rig as JSON to transfer it with its part library.

## Tools

- **Solid** creates a box or an elliptical cylinder. **Sketch** takes a closed polygon. Click the grid for at least three points or enter space-separated X,Y pairs. A coordinate of 1 means half the specified width or height. Double-click ends a drawing so the next click starts a new one. **Extrude** uses the profile, depth and bevel size.
- **Tube frame** takes rail centre lines such as `-.7,0,0 -.55,.9,0 .55,.9,0 .7,0,0`. Separate rails with a vertical bar. Bend controls tangent setback in metres. Zero gives straight segments. **Folded sheet** creates a channel with two flanges. Its gauge controls stock mass.
- **Boolean** cuts a cylindrical bore through a box or welds the two solids into a union. Move the tool using tool X. **Bolt circle** cuts holes in a flange. Set the flange width (diameter) and depth in metres, bolt count, pitch circle diameter and hole diameter in mm. Use realistic flange dimensions such as 0.18 × 0.025 m. The visible holes use a simpler physical rim.
- **Wheel** changes the mounted tires, wheel mass, spoke count and finish. **Suspension** moves the hubs on the existing axles and sets spring rate, bump, droop and camber gain. Start with an independently sprung rig with at least one spring per hub.
- **Mesh** reads local OBJ, STL, FBX or STEP/STP geometry. Animation, textures and CAD constraints are discarded. Files up to 32 MB are fitted to the specified dimensions. Dense meshes are reduced to 180 vertices or fewer before welding. Inspect the result for lost small features. STEP uses [occt-import-js 0.0.23](https://github.com/kovacsv/occt-import-js) under LGPL 2.1. The first STEP import downloads the pinned reader only. For offline use, select [occt-import-js.wasm](https://cdn.jsdelivr.net/npm/occt-import-js@0.0.23/dist/occt-import-js.wasm) under **Offline STEP reader** first. The Windows download includes this file. No model upload is needed.

## Assembly and estimates

- Choose **Panels** for the triangulated contact surface or **Convex** for a generated outer hull. Flat parts retain panel contacts. Each structural part uses welded vertices, edge beams and nearest frame braces. The solver accepts up to 350 nodes, 3,200 beams and 2,400 panels per rig. Leave room for later parts.
- Load a PNG or JPEG blueprint, switch views and adjust transparency, size and offsets. The image stays with the applied rig. Explode temporarily separates wheels, mounts and fabricated parts for inspection. It does not move their simulation positions.
- Fit checks flag sampled tire overlaps, distant attachment points and invalid rig geometry. They do not test the entire suspension sweep. The strength display estimates axial yield and pinned Euler buckling under the entered load. It ignores joint stress concentrations and dynamic crash loads. Use it for game tuning only.
- Stock mass uses surface area and gauge, tube wall thickness or flange volume. Simulation nodes have a 0.5 kg minimum each. Material prices are illustrative USD per kg. Labor depends on beam count, beam length, drilling and hourly rate. Estimates apply to the previewed part.
- Save a named recipe under **Project parts**, then fit and apply to keep the collection. Load a recipe to adjust its placement and fit a second copy. Project parts are stored per rig.

