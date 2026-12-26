# Junkyard Garage · Relay conversion

[Game phases](ROADMAP.md) · [Relay engine phases](../ROADMAP.md)

JG 01 is a small persistence test game. The original Unity project remains a reference. This folder owns the game state and integration code.

## Portable logic

Garage.cs uses plain C# with System and LINQ. The compatibility test builds it alongside the existing Relay Windows plugin sample and runs ownership, identity and validation tests without loading Unity.

| Unity reference | Relay conversion | Boundary |
| --- | --- | --- |
| ProjectCar.uid, catalog indexes and parts lists | Id constants and a single holder per part instance | Do not translate by list position |
| GameManager, MonoBehaviour.Update | Session.Transfer and WebView2 messages | Host owns state and validates requests |
| Transform.position and Quaternion | numeric player XYZ, yaw and pitch | Scene adapter applies coordinates in meters |
| JsonUtility and PlayerPrefs | versioned JSON in a dedicated per-user directory | Keep Unity career files separate |
| UnityEngine.Input and Physics | Relay input, movement and colliders | No direct Unity assembly references |
| Unity Resources, prefabs and shaders | placeholder geometry in JG 01 | Asset conversion belongs to JG 02 and later |

No Unity save migration or licensed vehicle assets are included.
