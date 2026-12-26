# Relay 3D · Development roadmap

[← Project home](README.md) · [Download the searchable version](https://github.com/platinum831/game-engine/raw/refs/heads/main/roadmap.html?download=1)

Browse the 10 conversion stages and 12 engine phases below. Expand a phase to see its features, tools and status. The downloadable version also filters by status and collection. Both views are read-only.

🟢 Available **86** ・ 🟡 Partial **15** ・ 🔵 Planned **188** ・ ⚪ Later **3**

Partial means a narrower version exists. The 292 entries include overlapping goals and tools, so the counts measure entries rather than overall progress.

## Junkyard Garage conversion

Follow these 67 steps in order. Reuse existing Relay tools wherever possible. Status here measures integration in Junkyard Garage. Keep Unity as the reference until the first paid repair passes stage 4. Keep game rules and content in the game project.

<details open>
<summary><strong>JG 01 · Save and launch a small game</strong></summary>

**Pass when** — Reopen a Windows build and recover the same objects and player state.

| Feature | Area | Status |
| --- | --- | --- |
| 01. Define stable IDs for vehicles, parts, inventory and world objects | Junkyard Garage | 🔵 Planned |
| 02. Test C# compatibility with portable game logic and map Unity-specific APIs | Junkyard Garage | 🔵 Planned |
| 03. Build versioned game saves with recovery and loading | Junkyard Garage | 🔵 Planned |
| 04. Package a standalone Windows test game and verify clean launches | Junkyard Garage | 🔵 Planned |

</details>

<details>
<summary><strong>JG 02 · Import one garage</strong></summary>

**Pass when** — Walk through the garage, operate the door and pick up a tool.

| Feature | Area | Status |
| --- | --- | --- |
| 05. Export Unity scene transforms, scale and object IDs | Junkyard Garage | 🔵 Planned |
| 06. Convert Unity prefabs into reusable Relay components | Junkyard Garage | 🔵 Planned |
| 07. Map Unity components and report unsupported scripts and colliders | Junkyard Garage | 🔵 Planned |
| 08. Convert materials and textures and check imported GLB assets | Junkyard Garage | 🔵 Planned |
| 09. Validate building interiors, collisions, doors and interactive switches | Junkyard Garage | 🔵 Planned |
| 10. Add keyboard, mouse and controller remapping | Junkyard Garage | 🔵 Planned |
| 11. Connect first-person and third-person movement and cameras | Junkyard Garage | 🔵 Planned |
| 12. Integrate skeletal rigs and character animation | Junkyard Garage | 🔵 Planned |
| 13. Target objects with raycasts and grab, move and release them | Junkyard Garage | 🔵 Planned |
| 14. Build interaction prompts and driving HUD in the UI editor | Junkyard Garage | 🔵 Planned |
| 15. Mix spatial audio for tools, vehicles and interiors | Junkyard Garage | 🔵 Planned |

</details>

<details>
<summary><strong>JG 03 · Drive the Trail Jeep</strong></summary>

**Pass when** — Compare stopping distances and handling against recorded Unity runs.

| Feature | Area | Status |
| --- | --- | --- |
| 16. Generate vehicle rigs from imported meshes and validate wheel and part mounts | Junkyard Garage | 🔵 Planned |
| 17. Simulate drivetrain torque and differentials | Junkyard Garage | 🔵 Planned |
| 18. Validate suspension geometry and wheel alignment | Junkyard Garage | 🔵 Planned |
| 19. Simulate tire pressure, temperature and wear | Junkyard Garage | 🔵 Planned |
| 20. Run automated Unity and Relay driving and collision comparisons | Junkyard Garage | 🔵 Planned |

</details>

<details>
<summary><strong>JG 04 · Complete the first paid repair</strong></summary>

**Pass when** — Damage a Jeep, replace a wheel, collect payment and restart. Check the repair, remaining damage, cash and parts.

| Feature | Area | Status |
| --- | --- | --- |
| 21. Persist node-and-beam damage and broken attachments across reloads | Junkyard Garage | 🔵 Planned |
| 22. Detach and refit individual components at physical attachment points | Junkyard Garage | 🔵 Planned |
| 23. Model bolts, fastener states and socket sizes | Junkyard Garage | 🔵 Planned |
| 24. Handle a first-person ratchet, sockets and impact tools | Junkyard Garage | 🔵 Planned |
| 25. Track parts in storage, player inventory and installed assemblies | Junkyard Garage | 🔵 Planned |
| 26. Record currency, costs and shop income | Junkyard Garage | 🔵 Planned |
| 27. Create customer work orders with objectives and payout checks | Junkyard Garage | 🔵 Planned |
| 28. Verify the complete repair job after a cold restart | Junkyard Garage | 🔵 Planned |

</details>

<details>
<summary><strong>JG 05 · Expand the workshop</strong></summary>

**Pass when** — Raise the vehicle, remove the engine and refit a compatible replacement.

| Feature | Area | Status |
| --- | --- | --- |
| 29. Power lights and equipment through switches, outlets and cables | Junkyard Garage | 🔵 Planned |
| 30. Connect compressors, hoses and pneumatic tools | Junkyard Garage | 🔵 Planned |
| 31. Support floor jacks, jack stands and vehicle lifts | Junkyard Garage | 🔵 Planned |
| 32. Move loaded engine hoists and engine stands | Junkyard Garage | 🔵 Planned |
| 33. Simulate engine internals down to pistons and crankshaft | Junkyard Garage | 🔵 Planned |
| 34. Swap engines and transmissions with mount compatibility checks | Junkyard Garage | 🔵 Planned |
| 35. Track fuel, oil, coolant and leaks | Junkyard Garage | 🔵 Planned |
| 36. Connect electrical circuits, wiring and batteries | Junkyard Garage | 🔵 Planned |
| 37. Model rust, dirt and mechanical wear | Junkyard Garage | 🔵 Planned |
| 38. Diagnose faults and read engine trouble codes | Junkyard Garage | 🔵 Planned |

</details>

<details>
<summary><strong>JG 06 · Restore and customize bodywork</strong></summary>

**Pass when** — Repair a bent frame, replace a panel and verify the finish after saving.

| Feature | Area | Status |
| --- | --- | --- |
| 39. Measure structural damage and straighten soft-body frames | Junkyard Garage | 🔵 Planned |
| 40. Cut, grind and weld panels and structural joints | Junkyard Garage | 🔵 Planned |
| 41. Spray paint and blend adjacent panels | Junkyard Garage | 🔵 Planned |
| 42. Persist vehicle paint, body options and custom parts | Junkyard Garage | 🔵 Planned |

</details>

<details>
<summary><strong>JG 07 · Stream the world and simulate weather</strong></summary>

**Pass when** — Leave a muddy sector, return after a restart and verify ruts and traction.

| Feature | Area | Status |
| --- | --- | --- |
| 43. Stream scenes and world sectors while retaining object IDs | Junkyard Garage | 🔵 Planned |
| 44. Persist terrain deformation across unloaded sectors and saves | Junkyard Garage | 🔵 Planned |
| 45. Run day, night and seasonal weather cycles | Junkyard Garage | 🔵 Planned |
| 46. Simulate rivers, water flow and buoyancy | Junkyard Garage | 🔵 Planned |
| 47. Link soil moisture to dynamic mud and rainfall | Junkyard Garage | 🔵 Planned |
| 48. Tune wet and muddy traction and braking against dry-road tests | Junkyard Garage | 🔵 Planned |

</details>

<details>
<summary><strong>JG 08 · Recover vehicles and haul soil</strong></summary>

**Pass when** — Winch a stuck truck, load dirt, tow equipment and unload at another site.

| Feature | Area | Status |
| --- | --- | --- |
| 49. Simulate winches, ropes, anchor points and cable tension | Junkyard Garage | 🔵 Planned |
| 50. Couple trailers and verify towing stability | Junkyard Garage | 🔵 Planned |
| 51. Secure cargo and transport vehicles | Junkyard Garage | 🔵 Planned |
| 52. Drive hydraulic cylinders and articulated machinery | Junkyard Garage | 🔵 Planned |
| 53. Excavate terrain and conserve displaced soil | Junkyard Garage | 🔵 Planned |
| 54. Operate excavator and loader buckets to transfer soil | Junkyard Garage | 🔵 Planned |
| 55. Track dump truck payload and unload through a tipping bed | Junkyard Garage | 🔵 Planned |

</details>

<details>
<summary><strong>JG 09 · Build the full career</strong></summary>

**Pass when** — Buy a vehicle, finish a customer job and handle a warranty return.

| Feature | Area | Status |
| --- | --- | --- |
| 56. Generate junkyard vehicles and their condition | Junkyard Garage | 🔵 Planned |
| 57. Support dealerships, sales and auctions | Junkyard Garage | 🔵 Planned |
| 58. Order parts and schedule deliveries | Junkyard Garage | 🔵 Planned |
| 59. Connect diagnostics to repair estimates and customer approvals | Junkyard Garage | 🔵 Planned |
| 60. Process warranty claims against repair history | Junkyard Garage | 🔵 Planned |
| 61. Buy properties and upgrade garages | Junkyard Garage | 🔵 Planned |
| 62. Persist player progression and unlocks | Junkyard Garage | 🔵 Planned |
| 63. Build tutorial missions with the objective framework | Junkyard Garage | 🔵 Planned |
| 64. Add traffic and pedestrian AI around streamed buildings | Junkyard Garage | 🔵 Planned |

</details>

<details>
<summary><strong>JG 10 · Migrate and release</strong></summary>

**Pass when** — Import a copy of a Unity save and verify an update preserves progress.

| Feature | Area | Status |
| --- | --- | --- |
| 65. Convert Unity saves with backups and a report of unmapped content | Junkyard Garage | 🔵 Planned |
| 66. Validate the full fleet, workshop and career against Unity reference saves | Junkyard Garage | 🔵 Planned |
| 67. Test Windows game updates, rollback and save compatibility | Junkyard Garage | 🔵 Planned |

</details>

## Engine capabilities

<details open>
<summary><strong>01 · Editor &amp; stability</strong> — 18 entries</summary>

| Feature | Area | Status |
| --- | --- | --- |
| Standalone Windows editor | Core engine | 🟢 Available |
| Project manager and templates | Core engine | 🟢 Available |
| Automatic project saving | Core engine | 🟢 Available |
| Crash recovery | Core engine | 🟢 Available |
| Unlimited undo and redo | Core engine | 🟢 Available |
| Multiple viewport layouts | Core engine | 🟢 Available |
| Parent-child object hierarchies | Core engine | 🟢 Available |
| Reusable object prefabs | Core engine | 🟢 Available |
| Multi-object editing | Core engine | 🟢 Available |
| Real-time performance profiler | Core engine | 🟢 Available |
| Offline 3D scene editing | Available tools | 🟢 Available |
| Orbit, transform and snap | Available tools | 🟢 Available |
| Scene search and inspectors | Available tools | 🟢 Available |
| Duplicate objects and undo edits | Available tools | 🟢 Available |
| Playtest and reset | Available tools | 🟢 Available |
| JSON projects | Available tools | 🟢 Available |
| GLB import | Available tools | 🟢 Available |
| Classic 2D editor | Available tools | 🟢 Available |

</details>

<details>
<summary><strong>02 · Soft bodies &amp; collision</strong> — 31 entries</summary>

| Feature | Area | Status |
| --- | --- | --- |
| Rotational and torsional beam deformation | Soft bodies | 🟢 Available |
| Material fatigue from repeated impacts | Soft bodies | 🟢 Available |
| Metal tearing and splitting | Soft bodies | 🟢 Available |
| Progressive structural collapse | Soft bodies | 🟢 Available |
| Weld strength simulation | Soft bodies | 🟢 Available |
| Bolt and fastener failure | Soft bodies | 🟢 Available |
| Hydraulic beams | Soft bodies | 🟢 Available |
| Reinforced structural sections | Soft bodies | 🟢 Available |
| Component friction | Soft bodies | 🟢 Available |
| Continuous high-speed collision detection | Soft bodies | 🟢 Available |
| Physics Lab | Dedicated editors | 🟢 Available |
| Crash Lab | Dedicated editors | 🟢 Available |
| Wind tunnel | Test equipment | 🟢 Available |
| Chassis torsional rigidity tester | Test equipment | 🟢 Available |
| Adjustable crash barriers | Test equipment | 🟢 Available |
| Crash sled | Test equipment | 🟢 Available |
| Rollover platform | Test equipment | 🟢 Available |
| Drop-test platform | Test equipment | 🟢 Available |
| High-speed crash replay recorder | Test equipment | 🟢 Available |
| Live force and stress graphs | Test equipment | 🟢 Available |
| Damage heatmaps | Test equipment | 🟢 Available |
| Before-and-after deformation comparison | Test equipment | 🟢 Available |
| Custom node and beam structures | Collision Range | 🟢 Available |
| Permanent deformation and broken beams | Collision Range | 🟢 Available |
| Detachable parts | Collision Range | 🟢 Available |
| Self-collision toggle | Collision Range | 🟢 Available |
| Multi-vehicle impacts | Collision Range | 🟢 Available |
| Head-on, side, rear and parked tests | Collision Range | 🟢 Available |
| Switch active driver | Collision Range | 🟢 Available |
| Pause after impact | Collision Range | 🟢 Available |
| Live damage readout | Collision Range | 🟢 Available |

</details>

<details>
<summary><strong>03 · Vehicle construction</strong> — 18 entries</summary>

| Feature | Area | Status |
| --- | --- | --- |
| Dedicated vehicle workshop | Vehicle construction | 🟢 Available |
| Modular chassis construction | Vehicle construction | 🟢 Available |
| Custom engine mounts | Vehicle construction | 🟢 Available |
| Custom transmission mounts | Vehicle construction | 🟢 Available |
| Driveline editor | Vehicle construction | 🟢 Available |
| Interchangeable parts | Vehicle construction | 🟢 Available |
| Save vehicle configurations | Vehicle construction | 🟢 Available |
| Automatic chassis symmetry | Vehicle construction | 🟢 Available |
| Mesh-to-node binding editor | Vehicle construction | 🟢 Available |
| Automatic weight distribution analysis | Vehicle construction | 🟢 Available |
| Frame Lab | Dedicated editors | 🟢 Available |
| Vehicle Workshop | Dedicated editors | 🟢 Available |
| Vehicle scales | Test equipment | 🟢 Available |
| Center-of-gravity measurement | Test equipment | 🟢 Available |
| Eight editable preset vehicles | Rig tools | 🟢 Available |
| Rig JSON exchange | Rig tools | 🟢 Available |
| Custom wheel and beam placement | Rig tools | 🟢 Available |
| Launch speed and inactive driver controls | Rig tools | 🟢 Available |

</details>

<details>
<summary><strong>04 · Suspension &amp; tires</strong> — 27 entries</summary>

| Feature | Area | Status |
| --- | --- | --- |
| Solid axles | Suspension & steering | 🔵 Planned |
| Independent suspension | Suspension & steering | 🟡 Partial |
| Double wishbones | Suspension & steering | 🔵 Planned |
| MacPherson struts | Suspension & steering | 🔵 Planned |
| Four-link suspension | Suspension & steering | 🔵 Planned |
| Leaf springs | Suspension & steering | 🔵 Planned |
| Air suspension | Suspension & steering | 🔵 Planned |
| Adjustable anti-roll bars | Suspension & steering | 🔵 Planned |
| Caster, kingpin inclination and scrub radius | Suspension & steering | 🔵 Planned |
| Articulation and alignment tests | Suspension & steering | 🔵 Planned |
| Deformable tire carcasses | Tires | 🟡 Partial |
| Individual tread blocks | Tires | 🔵 Planned |
| Sidewall stiffness | Tires | 🔵 Planned |
| Tire debeading | Tires | 🔵 Planned |
| Progressive air leaks | Tires | 🔵 Planned |
| Blowouts | Tires | 🔵 Planned |
| Flat spotting | Tires | 🔵 Planned |
| Hydroplaning | Tires | 🔵 Planned |
| Mud buildup inside tread | Tires | 🔵 Planned |
| Custom tread designer | Tires | 🔵 Planned |
| Suspension Lab | Dedicated editors | 🔵 Planned |
| Tire Lab | Dedicated editors | 🔵 Planned |
| Four-post suspension shaker | Test equipment | 🔵 Planned |
| Articulation ramp | Test equipment | 🔵 Planned |
| Tire friction tester | Test equipment | 🔵 Planned |
| Combined tire slip, load and wear | Rig tools | 🟢 Available |
| ABS and traction control | Rig tools | 🟢 Available |

</details>

<details>
<summary><strong>05 · Powertrain</strong> — 14 entries</summary>

| Feature | Area | Status |
| --- | --- | --- |
| Custom engine builder | Engine & drivetrain | 🟡 Partial |
| Piston and cylinder configuration | Engine & drivetrain | 🔵 Planned |
| Turbocharger and supercharger simulation | Engine & drivetrain | 🔵 Planned |
| Turbo lag and boost control | Engine & drivetrain | 🔵 Planned |
| Engine overheating | Engine & drivetrain | 🔵 Planned |
| Oil pressure and starvation | Engine & drivetrain | 🔵 Planned |
| Clutch engagement and wear | Engine & drivetrain | 🔵 Planned |
| Driveshaft twisting and snapping | Engine & drivetrain | 🔵 Planned |
| Differential locking | Engine & drivetrain | 🟡 Partial |
| Dynamometer and tuning graphs | Engine & drivetrain | 🔵 Planned |
| Engine Lab | Dedicated editors | 🔵 Planned |
| Engine dynamometer | Test equipment | 🔵 Planned |
| Chassis dynamometer | Test equipment | 🔵 Planned |
| Powertrain tuning | Rig tools | 🟢 Available |

</details>

<details>
<summary><strong>06 · Terrain &amp; water</strong> — 24 entries</summary>

| Feature | Area | Status |
| --- | --- | --- |
| Dynamic mud depth | Terrain | 🟡 Partial |
| Soil displacement and piles | Terrain | 🟡 Partial |
| Sand deformation | Terrain | 🔵 Planned |
| Snow accumulation | Terrain | 🔵 Planned |
| Breakable ice | Terrain | 🔵 Planned |
| Rockslides | Terrain | 🔵 Planned |
| Landslides | Terrain | 🔵 Planned |
| Dynamic erosion | Terrain | 🔵 Planned |
| Weight-based compaction | Terrain | 🔵 Planned |
| Ground material layers | Terrain | 🔵 Planned |
| Flowing rivers | Water | 🔵 Planned |
| Dynamic displacement | Water | 🔵 Planned |
| Vehicle wakes | Water | 🔵 Planned |
| Splashes | Water | 🔵 Planned |
| Flooding and drainage | Water | 🔵 Planned |
| Vehicle water ingestion | Water | 🔵 Planned |
| Engine hydrolocking | Water | 🔵 Planned |
| Water in damaged vehicles | Water | 🔵 Planned |
| Sealed compartment buoyancy | Water | 🔵 Planned |
| Pumps and fluid transfer | Water | 🔵 Planned |
| Terrain sculpting | World tools | 🟢 Available |
| Wheel ruts and ground deformation | World tools | 🟢 Available |
| Keep terrain changes | World tools | 🟢 Available |
| Water buoyancy | World tools | 🟢 Available |

</details>

<details>
<summary><strong>07 · Graphics &amp; audio</strong> — 24 entries</summary>

| Feature | Area | Status |
| --- | --- | --- |
| Physically based material editor | Rendering | 🟡 Partial |
| Real-time reflections | Rendering | 🔵 Planned |
| Screen-space ambient occlusion | Rendering | 🔵 Planned |
| Volumetric lighting | Rendering | 🔵 Planned |
| Volumetric clouds | Rendering | 🔵 Planned |
| Bloom and motion blur | Rendering | 🔵 Planned |
| Dynamic headlights | Rendering | 🔵 Planned |
| Functional mirrors | Rendering | 🔵 Planned |
| Paint scratches, dents and dirt | Rendering | 🟡 Partial |
| Quality presets and automatic optimization | Rendering | 🔵 Planned |
| 3D positional sound | Audio | 🔵 Planned |
| RPM-based engine sounds | Audio | 🔵 Planned |
| Exhaust customization | Audio | 🔵 Planned |
| Transmission whine | Audio | 🔵 Planned |
| Slip-based tire squeal | Audio | 🔵 Planned |
| Suspension and chassis creaks | Audio | 🔵 Planned |
| Material-based impacts | Audio | 🔵 Planned |
| Environmental audio zones | Audio | 🔵 Planned |
| Interior and exterior filtering | Audio | 🔵 Planned |
| Mixer and sound effect editor | Audio | 🔵 Planned |
| Material Lab | Dedicated editors | 🟡 Partial |
| Audio Studio | Dedicated editors | 🔵 Planned |
| Weather and daylight | World tools | 🟢 Available |
| Lighting and particles | World tools | 🟢 Available |

</details>

<details>
<summary><strong>08 · Heavy equipment</strong> — 12 entries</summary>

| Feature | Area | Status |
| --- | --- | --- |
| Hydraulic cylinders | Heavy equipment | 🔵 Planned |
| Hydraulic pressure simulation | Heavy equipment | 🔵 Planned |
| Excavator and loader controls | Heavy equipment | 🔵 Planned |
| Buckets that move soil | Heavy equipment | 🔵 Planned |
| Winches and cables | Heavy equipment | 🔵 Planned |
| Chains and ropes | Heavy equipment | 🔵 Planned |
| Crane lifts | Heavy equipment | 🔵 Planned |
| Fifth-wheel couplings | Heavy equipment | 🔵 Planned |
| Dump beds | Heavy equipment | 🔵 Planned |
| Mechanical power take-off | Heavy equipment | 🔵 Planned |
| Hydraulic Lab | Dedicated editors | 🔵 Planned |
| Hydraulic pressure station | Test equipment | 🔵 Planned |

</details>

<details>
<summary><strong>09 · Worlds &amp; destruction</strong> — 22 entries</summary>

| Feature | Area | Status |
| --- | --- | --- |
| Road splines | World building | 🔵 Planned |
| Automatic intersections | World building | 🔵 Planned |
| Procedural cities | World building | 🔵 Planned |
| Forest and vegetation painting | World building | 🔵 Planned |
| Procedural buildings | World building | 🔵 Planned |
| Bridges and tunnels | World building | 🔵 Planned |
| Terrain texture painting | World building | 🔵 Planned |
| Heightmap import | World building | 🔵 Planned |
| Object scattering | World building | 🔵 Planned |
| World streaming and editable sectors | World building | 🟡 Partial |
| Brick-by-brick destruction | Destruction | 🔵 Planned |
| Concrete cracking | Destruction | 🔵 Planned |
| Wood splintering | Destruction | 🔵 Planned |
| Bendable guardrails | Destruction | 🔵 Planned |
| Breakable fences | Destruction | 🔵 Planned |
| Destructible trees | Destruction | 🔵 Planned |
| Glass fracture patterns | Destruction | 🔵 Planned |
| Explosive pressure waves | Destruction | 🔵 Planned |
| Fire spreading between materials | Destruction | 🔵 Planned |
| Persistent destruction after saving | Destruction | 🔵 Planned |
| World Editor | Dedicated editors | 🟢 Available |
| Breakable props | World tools | 🟢 Available |

</details>

<details>
<summary><strong>10 · Gameplay &amp; AI</strong> — 26 entries</summary>

| Feature | Area | Status |
| --- | --- | --- |
| Drag-and-drop UI designer | Gameplay | 🔵 Planned |
| Main menu creator | Gameplay | 🔵 Planned |
| Mission and objective editor | Gameplay | 🟡 Partial |
| Dialogue system | Gameplay | 🔵 Planned |
| Shops and economy | Gameplay | 🔵 Planned |
| Vehicle purchases and sales | Gameplay | 🔵 Planned |
| Repairs | Gameplay | 🔵 Planned |
| Character customization | Gameplay | 🔵 Planned |
| Save-game framework | Gameplay | 🔵 Planned |
| Achievements and progression | Gameplay | 🔵 Planned |
| Visual scripting graphs | AI & scripting | 🟡 Partial |
| Built-in C# editor | AI & scripting | 🔵 Planned |
| Script autocomplete | AI & scripting | 🔵 Planned |
| Live debugging and breakpoints | AI & scripting | 🔵 Planned |
| Navigation meshes | AI & scripting | 🔵 Planned |
| AI racing drivers | AI & scripting | 🔵 Planned |
| Intelligent traffic intersections | AI & scripting | 🔵 Planned |
| AI vehicle recovery | AI & scripting | 🔵 Planned |
| Animation Studio | Dedicated editors | 🟡 Partial |
| Logic Editor | Dedicated editors | 🟡 Partial |
| UI Designer | Dedicated editors | 🔵 Planned |
| Lua scripts | Game tools | 🟢 Available |
| Visual rules | Game tools | 🟢 Available |
| Keyframe animation | Game tools | 🟢 Available |
| Gamepad controls | Game tools | 🟢 Available |
| Inventory and waypoints | Game tools | 🟢 Available |

</details>

<details>
<summary><strong>11 · Modding &amp; publishing</strong> — 6 entries</summary>

| Feature | Area | Status |
| --- | --- | --- |
| Mod creation and loading | AI & scripting | 🔵 Planned |
| Plugin marketplace | AI & scripting | 🔵 Planned |
| Game Publisher | Dedicated editors | 🟡 Partial |
| Standalone HTML export | Game tools | 🟢 Available |
| Windows x64 builder source | Game tools | 🟢 Available |
| Compiled C# extensions | Game tools | 🟢 Available |

</details>

<details>
<summary><strong>12 · Future platforms &amp; networking</strong> — 3 entries</summary>

| Feature | Area | Status |
| --- | --- | --- |
| Multiplayer | Deferred | ⚪ Later |
| iOS export | Deferred | ⚪ Later |
| Android export | Deferred | ⚪ Later |

</details>
