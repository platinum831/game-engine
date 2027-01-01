# Body 32 · Vehicle structures

Create a test range from Runtime or open a project with a soft-body driver. Select Body 32, choose features, then Apply to scene. Play to drive. The Body 32 readout follows the current driver. V changes vehicles. Use Front impact on the test range to load the nose, or drive into a barrier. The same settings are carried into the exported game.

## Building a structure

- Volume constraints use tetrahedra formed by panel triangles and a fourth node linked to all three corners. Inspect the cell count. A sparse rig may have none.
- Internal spine generation fits braces to groups of at least three nodes at similar Z coordinates. Ladder construction adds two rails, crossmembers and compliant mounts. Both generators change the authored rig once. Use Undo after applying or reopen your backup to remove the generated parts. Keep within the existing 350 node and 3,200 beam limits.
- The unibody option shares loads through panel edges. Use either construction for comparisons, or enable both for a reinforced hybrid. Torsion uses neighboring chassis sections.
- Spot welds approximate groups of 6 mm welds along structural panel seams. Progressive separation reduces stiffness and redistributes load to adjacent seams. Sheet area growth reduces thickness. Hinge constraints take a permanent angular set as adjacent triangles bend.
- Select steel, aluminum or composite for directional fracture behavior. Weak zone Z and radius select a longitudinal band in local metres. Rust uses exposure, height, wheel proximity and the corrosion age entered in years.

## Meshes and contacts

Bind a static GLB to the rig in Frame Lab. The surface binding tool anchors vertices to the closest eligible triangles and rotates their offsets with the deformed faces. The fracture option follows the strongest corner when a triangle tears. Unsupported anchors use the original weighted binding. This deforms existing triangles without cutting new topology into the imported mesh.

Panel contacts use the authored triangles and add interior tests against axis-aligned box obstacles. Component contacts sample three interior points along eligible structural members and exclude neighbors and overlaps present at rest. Detailed meshes increase CPU use.

## Damage and testing

Keep damage stores the current dents, scuffs, rest lengths and broken beams for this vehicle. Stop, then Save project to retain the result in a portable file. Changing topology can invalidate a snapshot. Stop the vehicle before straightening or repairing. Straighten 50% moves nodes halfway toward the original structure. Full repair resets structural damage and clears the saved Body 32 snapshot. It does not rebuild independent engine or transmission damage.

Toggle roof press lowers a simulated plate over the selected vehicle. Read displacement, peak load and work in the panel. The energy view maps the estimated peak elastic energy of each member from blue to red at 100 J. This uses nominal beam stiffness. It is separate from the total crash energy lost to heat, plasticity and fracture.

These are game simulation approximations. Material and weld parameters have not been validated against physical crash tests.

Run node tests/body32.cjs with Edge, Playwright and windows/Runtime24.zip available. Pass a number from 1 to 20 to isolate one feature or combined for the two-vehicle collision and exported game.
