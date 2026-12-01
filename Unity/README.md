# HOLLOW CROWN — Unity migration U0.1

Editor pin: **6000.3.0f1 / Unity 6.3 LTS**. Not asserted to be the newest patch.
1. In Unity Hub, install the pinned editor and select Add project from disk → repository's `Unity/` folder.
2. Open `Assets/Scenes/Migration.unity` in the Project window, then Play. The scene uses native SpriteRenderers and an orthographic camera. The URP dependency is declared, but the URP renderer asset/lighting pipeline is not configured yet.
3. The included reference demo is a real JS v17 save from seed `unity-demo-13`: 20 settlements, 317 residents, 18 gold. The map, actual district layout, route animation and local trade use the native core. New seeds are v1 geographic previews, not full v17 simulations.
4. Save/import JSON is separate from original browser localStorage. Export path is displayed after clicking export; no overwrite of browser saves. A v17 save exported from the original browser can be imported by file path. In original world.html, save first; then use browser developer console: `copy(localStorage.getItem('hc.world15.preview'))` and paste into a UTF-8 JSON file. Keep original backup. Import validates structural/ledger/scene constraints, not every unported v17 subsystem.
5. Native parity: from repo root run `node UnityMigrationTests/export-fixtures.cjs` and `dotnet run --project UnityMigrationTests/UnityMigrationTests.csproj --configuration Release`. First CI run 46634745845 passed 432 C# checks: 71 seeds, 8 snapshots, 74 trades, 8 layouts and routes.
6. Unity editor test: open Test Runner → PlayMode → DemoLoadsAndWalks. Actual Unity execution is unverified. A manually dispatchable GameCI workflow requires a valid Unity license setup; do not commit license files or credentials.

Not migrated: daily simulation, political/military/social behavior, interiors, active professions, combat, full inventory, all other actions. The original implementation remains on main. Native scene is a diagnostic prototype, not final art. No Unity player build, visual review, audio or device test yet.
