> Earlier workflow guide. Use the current editor in the repository root. Some controls have moved. See [Collision Range](Collision-Guide.md) for current vehicle behavior.

# Relay 3D • Impact

Open Relay-Collision-Range.html in Edge or Chrome. The editor opens on Impact Yard. Press Play and hold W until the truck hits the striped wall. Release W, then press C and drag to examine the damage. The separate Impact Yard.html starts in driving mode.

- WASD drives and Space brakes. R repairs and respawns the truck, restores the terrain and removes debris. Esc ends a playtest in the editor.
- C alternates between the inspection and chase views. B shows the frame. Cyan beams change toward orange as the truck bends. T toggles quarter speed.
- The display shows the last qualifying normal impact speed, the largest current displacement of a frame node and the number of detached components. Values describe the game simulation only.

## Try three impacts

1. Drive straight from the default spawn for a head-on crash.
2. Stop the playtest. Select Trail truck and set Position X to 3.48. Drive straight for an offset hit.
3. Set X to 0 and Z to -8.5. Drive straight for a low-speed bump.

## Add damage to a game

Choose + Truck or open a saved Relay 3D project with a player truck. In the truck inspector, choose Soft frame under Crash physics. Use Solid objects for crash barriers. Hazard objects still reset the player. Raise Frame strength to resist deformation. Raise Part attachment strength to retain more parts, or disable Breakaway parts. Select Rigid to switch off crash deformation.

Save project stores your original vehicle and tuning. Damage lasts for the current run. Export HTML creates a standalone browser game. The Windows executable exporter remains unavailable in this edition.

Lua scripts can read damage (0 to 1), impact (last qualifying impact in meters per second) and detached (parts lost). For example, attach this to the truck.

    if detached > 0 then
      message = "Parts lost " .. detached
    end

## Model limits

A 220-node lattice with yielding distance constraints drives the truck panels. Separate rigid bodies simulate the motion of detached components. The vehicle uses a rigid-body chassis with adjustable collision boxes, raycast wheels and deformable wheel mounts. Damage can reduce drive power and pull the steering to one side. Only the controlled built-in truck has this rig. Imported GLBs and parked vehicles have no deformable frame. This game model is not calibrated for real-world crash analysis.
