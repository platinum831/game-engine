
# Vehicle construction · Phase 3

## Vehicle scales
In Frame Lab choose Scales to measure total node mass, wheel hub mass and weight at standard game gravity. Switch between kilograms and pounds. Set comparison remembers a baseline in this session. Reopen after modifying the draft to see the difference.

## Center of gravity
Scales gives the mass-weighted center in rig coordinates and height above the lowest node surface. X is right, Y up and negative Z forward. The pink cross in Frame Lab shows the projected position.

## Static distribution
Scales recomputes per-hub, axle and left/right loads. Axles group hubs within 10 cm along Z. A level-ground force and moment balance estimates load sharing, unloading negative reactions. This is an estimate independent of spring rates, terrain and motion.

## Vehicle Workshop
Open Frame Lab → Vehicle Workshop. Orbit the preview by dragging. The numbers identify nodes, and the pink cross marks the center of gravity. Start from a preset or an empty draft. Changes share the Frame Lab undo stack. Return to Frame Lab to save a rig or apply it to the scene.

## Modular chassis
Choose the bare workspace in Overview, then Chassis. Each bay adds four longitudinal rails, cross braces and an end station. Choose a space frame, crumple zone or light truss. Width and height apply at the new station. On an existing vehicle verify the proposed four anchors before attaching. They must be distinct chassis nodes in the displayed order.

## Automatic symmetry
Choose the source half and Complete symmetry. The operation fills missing mirrored nodes, hubs, beams and triangles. It reuses nodes within 1 mm, retains existing tuning and skips powertrain masses. Repeat after adding more structures. Add transverse braces manually if needed.

## Engine mounts
In Mounts enter four chassis node IDs, local XYZ, mass, axial stiffness and failure strain. Installation adds a physical mass and four breakable beams. The display block follows the node with chassis orientation. The contact volume is a sphere. Drive torque cuts out when the component loses its links or separates from the main structure. Delete its node in Frame Lab to uninstall.

## Transmission mounts
Choose Transmission in Mounts. Install the gearbox on a second set of chassis anchors. Its mass, location, stiffness and failure strain are independent of the engine. A cyan block marks the transmission. Both powertrain masses affect the scales.

## Driveline
Set forward ratios as a comma-separated list, final drive, shift mode and relative hub torque. A 3, 3, 7, 7 split gives 30% to the first pair and 70% to the other. Zero disables that hub. After a crash the solver normalizes across connected driven wheels. This is torque routing, without flexible driveshaft simulation.

## Interchangeable parts
Choose Parts to swap mounted engines, gearboxes or wheel sets. Save a custom variant by naming the current component. Saved variants travel with the rig JSON. Reusing the same custom name replaces the saved variant. Swaps change node masses and corresponding powertrain or tire properties. Check clearance after changing tire sizes.

## Mesh-to-node binding
Use a self-contained static GLB with at most 60,000 vertices. Position it by longest dimension, yaw and local center offset. Enter node IDs or leave them blank for the structure. Bind mesh stores the model inside the draft. Apply the rig to see it in the 3D scene. Adjust the binding by reopening the workshop. Each vertex follows up to four nearby nodes with inverse squared distance weights and rotation compensation. The skin is visual. Contacts and tearing use the existing nodes, tubes and triangles. It will stretch across a broken seam rather than cut GLB topology. Use lower-poly meshes for multiple vehicles.
