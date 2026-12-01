# HOLLOW CROWN — Open-world RPG direction (0.35)

## Product pillars
- Persistent medieval pixel-art world: start powerless, explore settlements, acquire equipment and grow into a threat to kingdoms. Free travel, not a sequence of clear-all arenas.
- Every settlement has a reason to exist: homes, residents, trades, resources, patrols, politics; player actions have consequences. The original lush architectural reference remains the art target.
- RPG progression through discovery, weapons, armor, skills, economy and reputation/infamy. Combat is one system among many; no mandatory clear-all to travel.

## Implementation roadmap, in dependency order
1. **P0 world foundation:** versioned save schema, bidirectional region graph, persistent local state, unarmed start, world interaction. 0.35 implements the first slice across four existing maps, not a seamless world.
2. **P0 streaming and scale:** stable world coordinates/chunks, seeded terrain, authored settlement placement, road graph, region transitions, local persistence, bounded simulation and minimap. Target hundreds of distinct places, not copied arenas; validate route and performance before multiplying content.
3. **P0 exploration:** enter/exit houses, room layouts, doors, furniture, contextual interact, containers and loot tables, save state. First cache is outside, not an interior.
4. **P0 inhabitants:** neutral civilians, merchants, guards, daily schedules, factions, witnessed crimes and escalating pursuit; civilian behavior must not be generic hostile AI.
5. **P1 RPG:** equipment slots including armor, weapon classes and durability if justified by playtests, statistics, skills, inventory, economy and shops. No arbitrary upgrades that substitute for discovery.
6. **P1 world response:** local alarm, reinforcements, reputation/infamy by faction, regional consequences, persistent destruction/occupation where supported.
7. **P1 content:** villages, roads, wilderness, ruins, towns, fortresses, capital regions; hand-authored landmarks and procedural supporting terrain. Distinct quests/events and freedom to ignore them.
8. **P1 polish:** animation, combat response, lighting, art consistency, UI, audio, accessibility, actual mobile/WebKit performance. 8/10 per-component evidence gate; no self-certified visual score without captures.

## Acceptance gates
New save starts empty; find an item via exploration; travel freely without kill count; backtracking preserves local changes; save/reload preserves state. Later gates: enter actual interiors, neutral NPC daily behavior, witnessed crime response, independent streaming performance, long unassisted playthrough. Keep legacy campaign available until migration is tested. Main/PR approval unchanged.


Master sequence and quality gates: [MASTER_ROADMAP.md](MASTER_ROADMAP.md).
