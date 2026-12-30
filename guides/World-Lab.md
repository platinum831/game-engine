# World Lab driving guide

Choose **World Lab** beside **Soil**, enable layers and select **New truck range** or **New soft-body range**. Both replace the current scene and can be undone. **Apply to scene** keeps your vehicles and adds terrain if needed. A solid floor placed above the terrain will shield it from tire contacts. Set the origin within the terrain bounds, with space for 20 m of track toward negative Z.

Save the project to preserve the setup. Press **Play**, drive with **W A S D**, brake with **Space**, and expand **World · Live** for measurements and actions. Stop and restart for a fresh simulation. The original **Keep ground** command saves terrain elevation edits separately.

## Ground and climate

- **Deformable terrain** updates a 257 × 257 triangle grid and the vehicle contact surface. Hold **J** to cut and **K** to raise ground. Set the vertical layer with **Layer −** and **Layer +**. **Add rock** and **Carve** edit a 1.5 m square patch 3.5 m ahead, with 0.5 m collision cells and a limit of 720 cells. Build arches or carve a passage through stacked layers. Terrain is single-valued outside the separate volumetric rock layer.
- **Tunnels and caves** add a 20 m rock gallery with a wider chamber. Drive forward to enter. **Cut rock** removes the nearest reachable section, including its collision volume.
- **Conserve excavated soil** tracks cut, deposited and retained loose soil in cubic metres. Digging redistributes spoil around the cut. Only retained material can be used for additional fill. This ledger covers brush and tire displacement. Hydraulic equipment uses its own bucket accounting.
- **Windblown dunes** and **Snowbanks** deposit and move terrain material across the track. Snow reduces traction in the drift zone.
- **Frozen ground** stiffens the surface and reduces traction. **Thermal soil** responds gradually to the air temperature. Try **Warm front** or **Cold front** while digging. **Dynamic seasons** changes temperature and weather at the selected interval or via **Next season**.

## Storms and fire

- **Hurricane / tornado** produces a moving vortex. Use **Switch storm** to concentrate the wind and introduce lift. **Wind damage** adds breakable test panels and overload damage. Try 38 m/s and 70 m/s in separate runs.
- Enable **Wildfires**, **Smoke propagation** and **Fire suppression** together. Fire starts at the origin. Wind shifts the plume, smoke reduces visibility and nearby flames damage vehicles. Aim at the flames from about five metres and use **Toggle hose**. The tank holds 100 L.

## Water and spills

- Water layers use the existing lake or river, adding a lake when the scene has no water. The sea level control sets the starting water height. **Water pressure** uses depth at the lower hull, reducing grip and applying lift. High pressure damages the vehicle.
- **Destructible dam** holds water behind a barrier. Ram the centre sections, raise the head or choose **Breach dam**. Watch the downstream surge and the remaining head.
- **River formation** cuts a channel through the terrain, tracking eroded sediment. **Ocean waves** adds two travelling swells. **Underwater environment** adds submerged drag, bubbles and underwater camera fog. Try a sea level of 1.35 m and 950 kg of ballast on the soft-body range. Without ballast, a buoyant vehicle can lose tire contact. Ballast adds a downward force while immersed.
- **Floating debris** follows the water surface and exchanges impulses with the vehicle. **Fluid contamination** creates low-grip patches under leaking vehicles. Use **Spill 2 L** to reproduce a spill without a collision.

These are real-time gameplay approximations. The pressure, erosion, wind and fire models are intended for tuning game scenarios. Environmental forces focus on the currently driven vehicle.

