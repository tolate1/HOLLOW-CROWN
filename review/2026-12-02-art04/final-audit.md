# Art 04 / 04.1 — evidence and residual issues
Implementation 2a3b0b15737dc16605d36276b37032153e08998d; corrective art 023776c17d345be9b3c49c2b7048aa50fea9b36a.
- Art 04: model and browser jobs passed (46857230616); native and simulation passed (46857230163); economy all three passed (46857230371). Windows export job still running at last inspection.
- Art 04.1: native Godot job 143379246441 passed, 21 PNGs validated at 1280x800 / 1440x900 / 1920x1080. Runtime: 46 combat ticks, 118 route frames, menu, arrival and mode checks passed. Audio assets/events only, no listening audit. Repeat model/browser and simulation jobs still running at last inspection.
- Actual screenshots: https://github.com/tolate1/HOLLOW-CROWN/actions/runs/46857934824/artifacts/15592306720
- 1440x900 district SHA256 54aae5f8d0e192b6ad5bd95fb1d1c2ae718e076ac3f82172c8bb53787186c2ff
- 1440x900 interior SHA256 a9b4599aa476e07ca5788c52f1408ab6fd87f31d90997078c9dd936af8a8b911
- Local audit used actual generated bundle artifact 15592365833 and previous Art03 native capture artifact 15588945334 (qa-save.json). See bundle-layout-audit.cjs and layout-audit.json; 247246 checks, 78 towns, 1336 buildings, 312 schedules; loaded previous save and walked 81 steps to newly passable cell, save roundtrip passed.
- 30-day adaptive economy: 12 alive, 11/11 initially unarmed acquired staff, 171 shifts, 84928 assertions. These are policy tests, not human playtest.
Visual comparison of actual district PNGs: composition 2->3, silhouettes 3->4, street surfaces 2->3, civilians 2->3, materials 3->3, UI 2->2. AAA FAIL. Remaining rigid macro grid, overscaled clustered citizens, repetitive flat materials, UI. No claim of organic settlement generation. Next task must implement distinct versioned macro layouts for new saves, preserve legacy coordinates, replace fixed work targets, and verify actual gameplay and captures. No changes to battle assets.
