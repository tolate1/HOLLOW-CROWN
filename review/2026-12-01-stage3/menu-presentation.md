# Stage 3e — menu presentation and command validity

Base eec54898617e453672b2d5d093823e4fd477e9be. Stage 3b main: native and browser/model CI passed. Stage 3c run 46686813317: simulation/native passed, Windows export running at start. Stage 3d run 46687945549 pending. New per-ref concurrency group is deliberately versioned to avoid replacing the existing pending Stage 3d run; all previously dispatched runs retain their own workflow settings. Main unchanged.

Scene hierarchy unchanged: Chronicle (Control/Game.cs) -> Session (Node), dynamic VBoxContainer -> header/navigation/MapCanvas and action panel (OptionButton + ScrollContainer/VBoxContainer), AudioStreamPlayer. OptionButton.ItemSelected -> MenuPresentation.Select -> RefreshActions. Button.Pressed -> guarded current descriptor -> Execute. MenuPresentation is a plain C# object, not a node. Existing scene and layout remain unchanged.

Typed read-only menu descriptors; private copies of arguments; atomic projection; selection retained by name across rebuilds; fallback when a group disappears; invalid/stale/disabled action rejection; action-panel generation also guards obsolete battle buttons. The old implementation captured mutable JSON and did not explicitly invalidate detached callbacks. This is defensive correctness, not a reproduced player-facing exploit. Native QA emits the selection signal and checks selection across refresh, not physical mouse interaction.

14 new deterministic assertions, one real-kernel projection assertion added to SessionArchitectureTests, and native smoke expanded. C# and Godot unavailable locally; no test execution or visual improvement claimed for this candidate. Stage 3 stays open until CI and controller boundary review.
