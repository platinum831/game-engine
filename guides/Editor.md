# Phase 1 · Editor and stability

Open Relay-Collision-Range.html in Edge or Chrome, or use the Windows editor described in the [README](../README.md). The desktop editor requires the x64 WebView2 Runtime. Its local browser profile lives under LocalAppData/Relay3D/EditorProfile.

## Projects and recovery

**Projects & templates** opens a library with four starting points. Save current as a copy creates a named local snapshot. Rename, reopen or delete it in the library. Editing a reopened snapshot creates autosaves and leaves the named snapshot intact.

Committed scene changes trigger a save after about one second of inactivity. Check the footer for the time or a storage warning. On restart, use **Restore** under Last autosave. Projects lists up to three rotating snapshots for each session. Delete older entries to reclaim space. A crash can lose edits made since the last completed write. Unapplied drafts in modal tools and transient play state are excluded.

Local data depends on the browser, profile and origin. Clearing site data or moving files can make it unavailable. **Save project** downloads portable JSON. Use it for backups and moving between browsers and Windows. Do not rely on autosaves as the only copy.

Scene and Frame Lab histories have no fixed step limit. Scene history lives in RAM for the session. Frame Lab maintains a separate draft history. Large projects and many steps can exhaust available memory.

## Scene editing

- Select a child and choose **Parent** in its inspector. World detaches it. Parenting preserves placement. Parent transforms propagate to descendants. Indentation and arrows identify children. Use uniform scales when rotating nested objects to avoid shear. Player and vehicle physics retain independent runtime transforms. Attached scenery follows its parent and does not act as a physical joint.
- Use hierarchy checkboxes to move objects by XYZ offsets, tint compatible materials, copy or delete a selection in one undo step. Filtering keeps checked objects selected.
- **Save prefab** stores a selected object and its descendants locally. In Projects choose **Place** to instantiate independent copies at the orbit center on X/Z, preserving heights. Copies use fresh internal parent links and player copies become scenery. Editing one instance does not change other copies.
- Use the viewport selector to add a top view or top, front and side views. Scroll over a preview to zoom or click to align the main perspective camera. Edit in the main view. Play uses a single camera.
- **Profiler** toggles frame rate, frame time, slowest frame in the sample, update time, CPU rendering time, draw calls, triangles, geometry and texture counts. Turn it on before Play to monitor gameplay. CPU timings exclude asynchronous GPU execution.

## Verification

With Playwright and Edge available, run `node tests/editor.cjs` at repository root. The browser tests use a temporary profile. After building the Windows version, launch `windows/Editor/RelayEditor.exe --smoke-test` and check for exit code 0. The smoke test verifies that the desktop host loaded the scene, WebGL canvas, library button and browser storage API.
