> Earlier workflow guide. Use the current editor in the repository root. Some controls have moved. See [Collision Range](Collision-Guide.md) for current vehicle behavior.

# Relay 3D Studio

Open Relay-Collision-Range.html in Edge or Chrome. Everything runs locally. Save project downloads a JSON file with the scene, scripts, terrain and imported GLBs. Use Open to resume editing. Changes are in memory until you save.

## Make a driving game

1. Click Ridge Run to load the example. Undo restores your previous scene. Play starts the game and Esc returns to editing.
2. W accelerates, S reverses, A and D steer and Space brakes. Drag to look around. R restarts. Collect the gold markers and drive through the finish ring.
3. Select Trail truck in the hierarchy to tune mass, drive force, suspension stiffness, tire grip and steering. The truck uses four suspension raycasts and a rigid chassis. Vehicle gravity is fixed at 9.81 m/s². A lower grip value makes sliding easier.
4. To start from scratch, click New and Terrain. Select and delete Courtyard if you want sculpted valleys instead of a solid floor. Use + Truck to switch control from the character to a truck at the orbit target. The old player stays as decoration. Place the truck about 1.2 units above the surface. Its front faces negative Z at zero rotation.
5. Add solid boxes for walls and ramps. Vehicles use oriented boxes for Box objects and approximate other solid objects with fixed bounding boxes at play start. Moving scenery does not move a vehicle collider. Walking players use axis-aligned collision boxes and the terrain surface.
6. Add Crystal or Ring objects, then set Behavior to Pickup or Goal in the inspector. A goal completes the level when all pickups are collected.

## Shape the ground

Terrain creates a single 64 × 64 unit ground with a 65 × 65 height grid. Drag to raise, lower, smooth or flatten toward zero elevation. Change radius and strength in the brush bar. Alt + drag orbits. Click Terrain again to return to selection. Undo reverses a brush stroke. Remove terrain deletes the whole heightfield. Objects stay where you placed them after sculpting.

## Write Lua

Choose an object and click Lua script. Check & apply checks syntax and saves the script to the scene. Save project to keep it on disk. Scripts run once per simulation step (1/120 second) before movement. Each script has its own persistent globals. A restart clears them. Runtime errors appear over the game. Each invocation has an instruction limit. Only open projects you trust.

Read dt, time, remaining, px, py, pz, touching, space and action (E key). Change score, message, win and restart. On non-player objects, change x, y, z and angle (yaw in degrees). Use Lua base functions and math. File, network, package and operating system libraries are unavailable.

Try this on a Decor box. Walk into it and press E once for 10 points.

    if touching and action and not used then
      used = true
      score = score + 10
      message = "Bonus found!"
    end

Try this on a floating pickup. Set Travel and Spin to zero first.

    startY = startY or y
    y = startY + math.sin(time * 3) * 0.35
    angle = time * 90

## Share a game

For Windows builds, export HTML and follow the [Windows builder instructions](../README.md#windows-games).

The editor supports one scene per project. Lua is for gameplay logic, with no native plug-ins or system access. The drivable truck has a fixed body and wheel arrangement. Imported GLBs are static scene models. Use uncompressed, self-contained GLBs.
