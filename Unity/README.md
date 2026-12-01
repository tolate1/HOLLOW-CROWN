# HOLLOW CROWN — Unity migration U0.1
Target editor: Unity 6000.3.0f1 (6.3 LTS); initial pinned version, not a claim that this is the latest patch. Unity Hub: Add project from disk → select `Unity/`. The Unity render pipeline package is declared, not yet configured or visually accepted. Native core is separate from the renderer.
- Browser 0.32 remains the reference implementation and main branch.
- Native C# port: exact seed generator v1, v17 snapshot import/export preserving unknown fields, money/resource audit, native local trade, district geometry and BFS movement. v1 is a read-only world generation preview, not a playable v17 replacement.
- `dotnet run --project UnityMigrationTests/UnityMigrationTests.csproj` after `node UnityMigrationTests/export-fixtures.cjs` compiles the same core files and compares against JS. Full v17 validation and other mutators are not ported yet.
- Do not overwrite original browser saves. Export files are separate.
- Editor/player compile, rendering, performance, actual Unity runtime and visual benchmarks remain unverified. Unity editor license and runtime setup are still required.
