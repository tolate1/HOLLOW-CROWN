# Unity migration roadmap (U0.x)
Baseline: main 60c9f890f2e4d291272aba3259d19032f025dd05, browser 0.32. Branch unity-migration; never force push. Existing source and tests remain intact.
1. U0.1: native deterministic generation, lossless v17 snapshot import, ledger, district layout/navigation and trade, native preview scene; parity CI, actual editor import/build gate.
2. U0.2: port daily simulation, resource production/consumption, currency, contracts, logistics, property, enterprises. Golden snapshots after 1/7/30 days; exact ledger conservation and migration.
3. U0.3: port individuals, families, professions, politics, diplomacy, justice, religion/magic, survival and military. All legacy actions covered; preserve unknown save data until schema migration is explicit.
4. U0.4: native Unity 2D/URP art, tilemaps, lighting, interiors, NPC motion and active work; compare screenshots with original and reference.
5. U0.5: combat, inventory, death, equipment, save/load; player builds and real input/audio/performance tests. Cross-check all outcomes with legacy behavior.
6. U0.6: full natural playthrough, 3 mobile sizes + desktop, device/audio and strict visual benchmark. Only replace main after acceptance; continue roadmap 0.33 onward on native platform when relevant systems are verified.
No AAA grade before actual captures. Minimum 8/10 per component, target 9–10. New Unity features require reproducible tests, no hidden loss of existing mechanics.

## U0.1 evidence
- Native C# parity CI run 46634745845: 432 passed, 71 seed generators, 8 lossless v17 snapshots, 74 trade cases, 8 layouts and routes.
- Added native Unity scene with reference demo, SpriteRenderer map/district, step navigation, trade, distinct file export/import, seeded geography preview. PlayMode smoke test configured; Unity runtime NOT verified.
- URP 17.3.0 dependency only; no configured render asset or lighting. Next: U0.2 daily economy port with explicit version/feature gates, then full v17 parity. Do not equate imported data with migrated gameplay.

## U0.2a — native base economy
Ported v2 daily grain/ore/bread/tools simulation, weather/seasons, road trade, tax and church/royal relief, five job offers and paid work, direct-road travel. Native v2 world creation and controls. Explicitly forbid applying old v2 tick to v17 imports. Expanded parity CI: 17 seeds, days 1/7/30/120, work and travel. CI run 46635590294 completed successfully: 696 checks (264 additional), 17 v2 seeds including 1/7/30/120-day snapshots, job offers/work, direct travel and rejection of v17 tick. Advanced v3–v17 simulation not yet migrated.

## Current gate
Main 0.32 CI 46633774264 succeeded. Unity branch C# core parity passed; actual editor compilation, PlayMode test, standalone player and visual/auditory/performance QA remain blocked by missing verified Unity runtime/license. U0.2b: v3 wood/stone, contracts, guilds, land/building, enterprises; preserve deterministic event order and finite ledgers. U0.2c: civic buildings and currency, then full logistics and society migration in dependency order. Native 0.33 state powers follow the parity gate.

## U0.3 compatibility path
Preserve original 0.32 rules as embedded managed interpreter while C# translation continues. Registered v17 mutators and query interface; action menu and native scene adapter, import/generate/export. Tactical encounters usable through command UI code; original Canvas real-time scene remains in browser. No full C# migration or editor verification claim. CI validates embedded .NET rules against original Node results.

### Original real-time bridge
Original movement, attack timing, collision layout, AI and funded outcomes are reused via a per-encounter managed sandbox. Native Unity input/renderer adapter and checkpoint smoke test added. This is not a full native C# combat rewrite or visual acceptance.

### Art preservation gate
Offline export uses the actual legacy renderer to create stage textures, directional/pose sprite atlas and original sound samples; no fabricated art or replacement mockup. Native sprite and audio adapters consume generated assets. Offline exporter and actual editor tests are separate gates; neither establishes AAA quality.

## Native build gate expansion
Previous compatibility CI 46638626077 passed 572 checks with all 69 mutations covered, exported 4 original backgrounds, 288 sprite frames and 9 sound samples. Native QA workflow now explicitly checks license settings, runs editor tests, builds Linux/Windows, launches actual Linux player and captures full frames at three desktop sizes. Local Windows runner provided. Visual AAA remains N/A until actual native evidence is collected.

## CI recovery after license setup
Run 46640105405 attempt 2: activation configuration gate passed; managed plugins compiled; editor action failed before launching Unity because automatic game-ci CLI release discovery returned GitHub API 403. Pin the pre-CLI test runner v4.3.2 and builder v4.8.2 for reproducibility. Actual activation and native compilation still unverified. Keep all test, build and capture gates enabled.

## CI recovery: disk capacity
Pinned GameCI actions bypassed the previous 403. Run 46644366805 license gate passed and managed plugins compiled; Docker image extraction failed with no space left on device before Unity launch. Reclaim disk on disposable hosted runners before editor/build jobs, keeping the licence gate and runtime tests intact. Native compilation still unverified.
