# HOLLOW CROWN — Godot G0.1
Godot 4.5.1 .NET, C#/.NET 8, embedded deterministic JS simulation (no browser or Node runtime needed in the player). Retains v17/v18 saves and rules; direct C# port of remaining simulation is incremental. Existing browser version remains a regression reference, not the native client. Native graphics and UI are an initial technical slice. No AAA approval yet.

Build: node KernelTools/bundle.cjs; npm install --prefix .art-tools --no-save playwright@1.51.1; npx --prefix .art-tools playwright install chromium; node KernelTools/export-art.cjs; dotnet build Godot/HollowCrown.csproj; open Godot/project.godot with Godot .NET 4.5.1. CI runs real Godot, including captured screenshots, without licence credentials. Historical Git commits are retained; old engine workflows are retired. GitHub secrets can be removed by the repository owner.

## G0.2
Parallel simulation and native QA, editor/art/dependency caches, verified upstream archive SHA256, three desktop sizes, Windows export only after both gates. Original nine sound samples connected to real frame events; idle pose distinguished from movement; input edge-triggered for attack/dodge. Dual-save-schema battle tests added. These changes require real runtime verification.
