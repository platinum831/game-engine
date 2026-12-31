# Relay driving workspace

Open Relay-Collision-Range.html and use Learn to locate the tools. The workspace strip scrolls horizontally. Drag a dock edge to resize it or use Swap docks. Choose quad view and adjust the slider to change the orthographic split. Select a layout slot and Save layout to restore it on this device.

## Build a driving scene

Use Projects for templates and named saves. Filter the scene by role, expand parent branches and search the inspector by field name. W moves, E rotates, R scales and F frames the selection. Use Shortcuts to rebind letters. Switch between local and world axes and select a snap increment. Assets previews built-in shapes. Drag a GLB onto the scene to import a model or drop a project JSON to open it.

History jumps between project checkpoints. Frame Lab has the same History view for drafts. Ctrl+Z and Ctrl+Y undo and redo in the active workspace. Applying a draft creates one project checkpoint. Save snapshots locally and use Recovery to reopen an older autosave. Local saves depend on browser storage. Keep a JSON backup before moving the editor.

## Test a vehicle

Use a soft-body range vehicle. Play and drive with WASD or choose Simulate to coast. Pause freezes physics. Live tuning changes steering angle, brake strength and grip. Keep tune writes those settings back to the vehicle on Stop. Save project to carry them to another device. Unsaved tuning is temporary. The tool does not capture the vehicle pose or record a crash as a new starting state.

Errors shows recent exceptions and import or storage failures. Updates reads release.json from GitHub on request and downloads the current HTML editor separately. Windows packages are updated separately.

## Check the build

Run node tests/editor30.cjs with Playwright, Edge and the Windows runtime kit installed. Append a case number to run one scenario. Set LIVE30=1 for the published update check. The default test uses a simulated newer manifest.
