> Earlier workflow guide. Use the current editor in the repository root. Some controls have moved. See [Collision Range](Collision-Guide.md) for current vehicle behavior.

# Relay 3D • World deformation

Open Relay-Collision-Range.html in Edge or Chrome. Click Ridge Run, then Play. Hold W to drive, A/D to turn and Space to brake. Move the camera by dragging. The lower display shows the largest elevation change during this run.

Choose Soil to set rigid ground, packed dirt, loam or mud. Tire pressure from the suspension, sliding, braking, material and travel distance affect rut depth. Hard landings dent the ground. The depth cap applies to tire tracks and impacts per playtest. J digs and K raises ground ahead of the player. You can disable these keys in Soil. Rigid terrain ignores all runtime deformation.

Keep ground stops play and transfers the modified surface to the editable scene. Use Save project to store it as JSON. Undo reverses Keep ground. Stop, Esc or R discards temporary changes. Clear saved deformation removes the saved changes and keeps the underlying sculpted hills. Browser games reset on restart.

For a new scene, add Terrain and delete any overlapping floor such as Courtyard. Solid objects do not deform. Sculpting uses the original 65 × 65 grid. Deformation adds a 257 × 257 surface with samples every 25 cm. Static props stay where you placed them. Terrain supports hills and pits but no caves or overhangs.

## Lua example

Attach the following to the player. Press E to dig a crater three meters toward negative Z.

    if action and not pressed then
      deform(px, pz - 3, 1.8, -0.75)
    end
    pressed = action
    local h = ground(px, pz)
    if h then message = "Ground " .. math.floor(h * 100) .. " cm" end

deform(x, z, radius, heightChange) uses meters. Positive values raise the ground. Negative values dig. The radius is limited to 0.25–6 m, change to ±3 m per call, and total displacement to ±6 m. The engine accepts up to eight calls across all scripts per physics step. ground(x, z) returns nil beyond the terrain.

For Windows builds, export HTML and follow the [Windows builder instructions](../README.md#windows-games).
