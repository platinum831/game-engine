# Junkyard Garage · Relay conversion

[Relay engine roadmap](../ROADMAP.md) · [Download the searchable game roadmap](https://github.com/platinum831/game-engine/raw/refs/heads/main/junkyard-garage/roadmap.html?download=1)

🟢 Available **15** ・ 🟡 Partial **0** ・ 🔵 Planned **52** ・ ⚪ Later **0**

Follow these 67 steps in order. Reuse existing Relay tools wherever possible. Status here measures integration in Junkyard Garage. Keep Unity as the reference until the first paid repair passes stage 4. Keep game rules and content in the game project.

<details open>
<summary><strong>JG 01 · Save and launch a small game</strong></summary>

**Pass when** — Reopen a Windows build and recover the same objects and player state.

| Feature | Area | Status |
| --- | --- | --- |
| 01. Define stable IDs for vehicles, parts, inventory and world objects | Junkyard Garage | 🟢 Available |
| 02. Test C# compatibility with portable game logic and map Unity-specific APIs | Junkyard Garage | 🟢 Available |
| 03. Build versioned game saves with recovery and loading | Junkyard Garage | 🟢 Available |
| 04. Package a standalone Windows test game and verify clean launches | Junkyard Garage | 🟢 Available |

</details>

<details>
<summary><strong>JG 02 · Import one garage</strong></summary>

**Pass when** — Walk through the garage, operate the door and pick up a tool.

| Feature | Area | Status |
| --- | --- | --- |
| 05. Export Unity scene transforms, scale and object IDs | Junkyard Garage | 🟢 Available |
| 06. Convert Unity prefabs into reusable Relay components | Junkyard Garage | 🟢 Available |
| 07. Map Unity components and report unsupported scripts and colliders | Junkyard Garage | 🟢 Available |
| 08. Convert materials and textures and check imported GLB assets | Junkyard Garage | 🟢 Available |
| 09. Validate building interiors, collisions, doors and interactive switches | Junkyard Garage | 🟢 Available |
| 10. Add keyboard, mouse and controller remapping | Junkyard Garage | 🟢 Available |
| 11. Connect first-person and third-person movement and cameras | Junkyard Garage | 🟢 Available |
| 12. Integrate skeletal rigs and character animation | Junkyard Garage | 🟢 Available |
| 13. Target objects with raycasts and grab, move and release them | Junkyard Garage | 🟢 Available |
| 14. Build interaction prompts and driving HUD in the UI editor | Junkyard Garage | 🟢 Available |
| 15. Mix spatial audio for tools, vehicles and interiors | Junkyard Garage | 🟢 Available |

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
