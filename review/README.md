# Review handoff — 0.15
Baseline commit b3ca56aab381fcd4eafcb4322d4e801c0154876e, baseline HTML blob d96d1919a8d114127d0d9c7a22d047c192b066f5. Candidate HTML blob 703409af7d20159a17b0004f822ccc23a4f9a5a0. All images and logs generated from these exact local files.

- `014_tier*` / `015_tier*`: identical camera, time and state for 4 tiers, 2 viewport sizes; full viewport screenshots and native canvas captures.
- `diff_*`: native canvas pixel difference (black = unchanged); intentional changes in roofs and courtyard paving, village unchanged. HUD is outside canvas; full screenshots provided separately.
- `asset_*`: transparent-background isolated renders from actual `building()` function; occupancy and distinct SHA-256 verified for 11 variants. Negative control without renderer produces zero opaque pixels. `component_lab.png`: actual lab. `reference_crop.png`: game-art portion of user-supplied reference, unrelated surrounding UI omitted.
- `review15.json`, `run.log`: actual deterministic QA results; `review15.py` reproduces them. `../qa_015.json` and `../qa15_*.log`: regression logs and counts. 133 check entries, some overlapping; 120 matched battle snapshots from earlier fixed fixture, not 120 independent scenarios.
- `../urban15_motion.webm`: 24 stepped frames compiled at 12 FPS; NOT an uncut real-time recording; no audio or motion-quality proof. Local real-origin access is blocked (see `runtime_local_blocker.txt`). `../runtime15.py` and proposed CI workflow are additional coverage; no results until run.

Issue #1: HC-014-01 evidence partially addressed; HC-014-02 open (roof/ground changes, no connected block layout); HC-014-03 partially addressed (paired images and renderer coverage, not comprehensive city occlusion/real loop); HC-014-04 open (local policy, physical device, audio). Developer static preliminary assessment around 6/10; Reviewer decides independently. Not AAA-approved, no merge requested.
