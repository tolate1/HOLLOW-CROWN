# HOLLOW CROWN — Unity migration U0.2a

Editor pin: **6000.3.0f1 / Unity 6.3 LTS**. Not asserted to be the newest patch.
1. In Unity Hub, install the pinned editor and select Add project from disk → repository's `Unity/` folder.
2. Open `Assets/Scenes/Migration.unity` in the Project window, then Play. The scene uses native SpriteRenderers and an orthographic camera. The URP dependency is declared, but the URP renderer asset/lighting pipeline is not configured yet.
3. The included reference demo is a real JS v17 save from seed `unity-demo-13`: 20 settlements, 317 residents, 18 gold. The map, actual district layout, route animation and local trade use the native core. New seeds now use native v2 economy (days, taxes, relief, production, five professions, road travel and trade). This is an explicit older schema, not a full v17 world. Imported v17 saves retain their data but cannot advance time yet.
4. Save/import JSON is separate from original browser localStorage. Export path is displayed after clicking export; no overwrite of browser saves. A v17 save exported from the original browser can be imported by file path. In original world.html, save first; then use browser developer console: `copy(localStorage.getItem('hc.world15.preview'))` and paste into a UTF-8 JSON file. Keep original backup. Import validates structural/ledger/scene constraints, not every unported v17 subsystem.
5. Native parity: from repo root run `node UnityMigrationTests/export-fixtures.cjs` and `dotnet run --project UnityMigrationTests/UnityMigrationTests.csproj --configuration Release`. First CI run 46634745845 passed 432 C# checks. U0.2a CI run 46635590294 passed 696 checks: 71 generation seeds, 8 v17 snapshots, 74 trades, 8 layouts/routes, 17 native v2 worlds compared at 1/7/30/120 days, job offers/work and travel.
6. Unity editor test: open Test Runner → PlayMode → DemoLoadsAndWalks. Actual Unity execution is unverified. A manually dispatchable GameCI workflow requires a valid Unity license setup; do not commit license files or credentials.

Not migrated: advanced daily simulation v3–v17, political/military/social behavior, interiors, active professions, combat, full inventory, all other actions. The original implementation remains on main. Native scene is a diagnostic prototype, not final art. No Unity player build, visual review, audio or device test yet.

## U0.3 compatibility prototype
Before opening Unity run `python UnityCompatibility/prepare.py` (Node.js 22, .NET SDK 8, Python 3). Alternatively use the CI `Unity-prepared-project` artifact when available. Unity calls the original v17 ruleset through the managed ChronicleSession; no browser or Node runtime is required in the running player. Existing native C# v1/v2 modules remain as migration targets. Context menus expose world systems and a technical JSON command panel. Original real-time Canvas renderer and all presentation assets are not ported. Editor, IL2CPP, gameplay usability and visual checks pending.

### Real-time battle compatibility
The original Canvas combat logic is now loaded in an isolated managed runtime without actual DOM or browser storage; Unity provides scene/input and invokes the original checkpoint transaction. Original scenery/actor art and audio extraction are a separate step. Native Unity compile and actual gameplay are not yet verified.

### Reusing original assets
The compatibility CI also exports four original stage backgrounds, a 288-frame directional character atlas (six hero weapon variants and three enemy types), and nine original procedural sound samples. These generated resources are packed into the prepared-project artifact. Local optional export: `npm install --prefix .unity-art-tools --no-save playwright@1.51.1`, `npx --prefix .unity-art-tools playwright install chromium`, `node UnityCompatibility/export-art.cjs`. Static backgrounds do not preserve per-building dynamic occlusion; frame interpolation, particles, GUI, and final Unity art still need visual review.

### Native build gate
The manually dispatched licensed editor workflow must pass Unity tests before building a Windows Standalone player. No Unity credentials or license data belong in the repository. The unlicensed CI jobs compile the .NET core and run the original rules but do not constitute an editor or player build. `Unity original battle smoke` drives actual original real-time movement, attacks, defeat and retreat in Node with no synthetic outcome writes.

## Native build and evidence
See [BUILD_SETUP.md](BUILD_SETUP.md). Automated license-presence gate, licensed real editor test, Linux/Windows builds, graphical standalone smoke with actual captures at three desktop sizes. Local Windows script uses an existing activated editor. No account credentials are stored in code. These native gates are not yet verified.

### Confirmed blocker
Native run 46639885768 failed the activation configuration gate; editor/build/player were skipped. Compatibility 46638626077 passed with assets, but a repeat art export hit Node 22 Undici readiness-probe assertion; replaced the probe with drained HEAD request, repeat CI pending. See qa_u03.json.
