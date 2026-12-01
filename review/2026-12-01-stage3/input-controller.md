# Stage 3c — combat input boundary

Base main: e559025a54f472917d5918190bf72114818c3e59. Isolated branch stage3/input-controller because no current stage 3b CI evidence was returned by the connector. Main unchanged. Do not merge until both base and candidate are verified.

Actual hierarchy unchanged: Chronicle (Control / Game.cs) → Session (Node / SessionNode.cs), dynamic UI tree and AudioStreamPlayer. Button.Pressed routes attack/dodge to CombatInputBuffer; _Process samples physical keys, drains fixed simulation steps into BattleCommand. No new Godot node or signal. Existing Session signals remain unchanged.

Extracted CombatInputBuffer and CombatInputFrame into pure C#: direction arbitration, edge detection, UI pulses, fixed 25ms step, 100ms maximum backlog, reset at battle start. No changes to weapon damage, visual assets, menus, kernel or save schema. Invalid nonfinite/negative delta is rejected. Pulses are consumed before command dispatch; unlike the old loop, a rejected command cannot replay a queued attack on the following frame.

14 planned deterministic assertions in CombatInputTests; included in existing compatibility executable. Not executed locally: .NET and Godot absent. Native workflow enabled for this branch; actual keyboard integration, screenshot diff, full CI, Windows launch, audio and performance remain unverified. QA fixture still drives kernel directly and does not prove physical keyboard input.

Last verified visual baseline in existing reports: 2.6/10; no new visual score. Stage 3 remains OPEN. Next: verify CI, fix failures, compare full frames, then separate navigation/UI state and route playback.
