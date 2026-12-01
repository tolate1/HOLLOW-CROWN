# HOLLOW CROWN — Godot G0.1
Godot 4.5.1 .NET, C#/.NET 8, embedded deterministic JS simulation (no browser or Node runtime needed in the player). Retains v17/v18 saves and rules; direct C# port of remaining simulation is incremental. Existing browser version remains a regression reference, not the native client. Native graphics and UI are an initial technical slice. No AAA approval yet.

Build: node KernelTools/bundle.cjs; npm install --prefix .art-tools --no-save playwright@1.51.1; npx --prefix .art-tools playwright install chromium; node KernelTools/export-art.cjs; dotnet build Godot/HollowCrown.csproj; open Godot/project.godot with Godot .NET 4.5.1. CI runs real Godot, including captured screenshots, without licence credentials. Historical Git commits are retained; old engine workflows are retired. GitHub secrets can be removed by the repository owner.

## G0.2
Parallel simulation and native QA, editor/art/dependency caches, verified upstream archive SHA256, three desktop sizes, Windows export only after both gates. Original nine sound samples connected to real frame events; idle pose distinguished from movement; input edge-triggered for attack/dodge. Dual-save-schema battle tests added. These changes require real runtime verification.

## G0.2a export validation
G0.1 run 46648493355: native Godot 4.5.1 Mono, OpenGL/llvmpipe, six 1280x800 screenshots, save/load, schema 18, real sparring victory in 46 ticks passed. Windows archive falsely appeared successful despite missing solution and .NET assemblies; do not distribute G0.1 Windows archive. Add solution, reject export error logs and missing assemblies, and test the packaged Windows EXE in headless mode. Linux native screenshots validate rendering separately. Linux audio backend fell back to dummy; audibility unverified. Visual audit: combat assets preserved but oversized/flat, district simplistic grid, UI generic and dense; AAA FAIL, no inferred score for untested effects/performance.

## 0.34a: return to living-world roadmap
Previous G0.2a CI 46649992488 passed native, simulation, Windows export, and packaged Windows headless launch. Next gameplay schema 19 uses same embedded kernel and adds regional administration; old v17/v18 saves migrate on load, older reference tests preserved. Native test now checks v19 after battle and reload. New CI pending.
