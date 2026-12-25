# Relay 3D • Collision Range

Open Relay-Collision-Range.html in Edge or Chrome. The initial scene pairs a pickup and coupe. Press Play. Both vehicles launch automatically, then the simulation pauses shortly after contact. P resumes and R resets both. The separate Head-on.html and Side impact.html files are playable exports. Open the matching JSON files inside Relay to edit their scenes.

## Crash two custom vehicles

1. Click Collision range. Choose a vehicle in each selector or use Import A and Import B. Each slot accepts a Frame Lab .rig.json or a Relay project with a Frame Lab player. Scene entries let you reuse the rigs already loaded.
2. Choose head-on, side impact, rear-end or parked target. Enter speeds in km/h. Target offset moves the second vehicle laterally, except in the timed side test. Start at zero offset. For a rear-end impact give the driver a higher speed. For a side impact use moderate speeds so both vehicles meet inside the barriers. Extreme speed ratios may miss.
3. Choose Build range. The old scene can be restored with Undo. Select either vehicle in the hierarchy and use Edit frame to change its beams, wheels or powertrain. Both rigs are independently editable.
4. Press Play. The left readout shows speed, broken beams and the largest permanent change in beam rest length for each vehicle. An arrow identifies the current driver. V switches control and the beam inspector. The track camera frames the first two vehicles. G selects the chase view. C gives a closer inspection angle.
5. For free driving, set both launch speeds to zero and uncheck Pause after impact. Select Coast, Brake or Accelerate under When not driving in each rig inspector. Use Add B to scene to add more vehicles to an existing Frame Lab scene. Move them apart before Play. More nodes and vehicles increase CPU cost.
6. Save project stores the setup. Export HTML makes a standalone browser game. Damage, tire state and movement reset on replay.

## Controls

W/S accelerate or reverse. A/D steer. Space brakes. Left Shift locks non-steering wheels. With Automatic switched off, Q/E changes gears. V switches vehicles. G switches between tracking and chase cameras. C toggles close inspection. Drag to orbit. Y shows tire data. B shows beam stress. T slows time. P pauses. Period advances a single step when paused. R repairs and resets the fleet. Esc exits editor play mode.

## Tire tuning

In Frame Lab, use Powertrain & tires to choose Street, Sport, All terrain or Commercial. Tune cold pressure, friction, ABS and traction control. Select each hub to set width, radius, toe-in and pressure. A hub value of 0 inherits the vehicle pressure. Save rig to reuse your setup. In the editor, Apply to player also updates a selected target rig without changing its driver assignment.

The tire display lists hub ID, vertical load in kN, slip ratio, slip angle, temperature in °C, hot pressure in psi and wear. Slip is positive while spinning forward and negative during forward braking. Temperature rises with sliding work. Tires cool toward ambient temperature. Pressure, vertical load, compound, surface, rain, snow and wear affect grip. Longitudinal and lateral forces share a traction limit. On terrain, five surface samples estimate the contact patch. The tread mesh compresses under load. The model is an approximation using one resultant contact force, not a full deformable tire carcass.

## Vehicle library

Ridgeback pickup • AWD, all-terrain tires
Pico hatchback • FWD, street tires
Kestrel coupe • RWD, sport tires
Northline wagon • AWD, street tires
Summit 4x4 • AWD, all-terrain tires
Courier van • RWD, commercial tires
Arrow buggy • RWD, all-terrain tires
Titan flatbed • six wheels, rear driven, commercial tires

The same presets appear in Frame Lab. Load preset replaces the current draft, so save unfinished work first. All eight are editable variations on a shared node-and-beam architecture.

## Simulation scope

Each Frame Lab vehicle advances on the same clock. Contacts apply opposing impulses to nodes, intact triangular panels and structural tubes. Local structural neighbors and close-fitting geometry at rest are excluded from self-contact to avoid pushing a vehicle apart. Self-collision can be toggled per rig. Mesh features with no nodes, structural tubes or panels have no contact surface. Very thin objects, high speeds and sparse frames can still clip. Large rigs can slow the simulation. This is a gameplay model, not a real-world crash predictor.

A Frame Lab player is required for the multi-rig solver. Earlier rigid trucks and raw GLB props do not become deformable vehicles automatically. There is one active driver at a time. The other vehicles run their own physics under the selected behavior.
