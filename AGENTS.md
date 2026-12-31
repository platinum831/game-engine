# Relay feature work

For every feature implementation or change, inspect ROADMAP.md and update affected status rows in the same work as the code. Match rows by area and feature, including related editor and test equipment entries. Use 🟡 Partial for meaningful working subsets and 🟢 Available only after testing the described capability. Leave untouched goals planned and preserve the owner's deferred multiplayer and mobile exports. Reassess statuses on regressions.

Run python roadmap.py and python roadmap.py --check from the repository root. Include ROADMAP.md and roadmap.html with the feature when publishing. Mention status changes and testing in the handoff. Never publish private notes or credentials. If the public roadmap changed upstream, merge those edits before regenerating. Keep the public HTML read-only.

## Phase scope

Relay or game engine phases refer to the 26 engine phases in the root ROADMAP.md. JG and Junkyard Garage phases refer to the 10 conversion phases under junkyard-garage/. Keep game work, counts, acceptance criteria and status updates there. Unity is a separate reference project. Never infer that a game task is complete solely from an engine capability.
