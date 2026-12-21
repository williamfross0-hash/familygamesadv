# Rig50 Post-back3 improved isolated candidate (not deployed)

Baseline: exact rig49/living-set-motion.js; see patch-from-rig49.diff. Four required assets under living-actions/ground. The new image-generated original rear-quarter atlas source is preserved in rear-quarter-pedal-source.png. Game and thumb are 4×4 transparent 16-pose atlases, 1024×1024/448×448. Timing 1040/1712ms, travel 6500/10725ms. Backgrounds are unchanged fixed plates from rig48 and the original still poster is preserved by the renderer.

Old sprite’s rear-to-front tire contact projected slope about −.17 and old path slope −.69. New atlas projects approximately −.35, revised perspective route −.402 (heading discrepancy about 3°). Root calibrated to rear wheel contact 107/256,239/256 and destination behind fixed right flower-house façade. Growth is never reversed; the path moves forward in depth and shrinks monotonically. Complete actor canvas is exterior at start and fully occluded at end, not a fade or an interior reset. See route-review.jpg: 18 sampled composites including empty endpoints. The adjusted road line gives more near-left pavement clearance than the first trial.

Validation executed locally:
- node --check living-set-motion.js
- cd rig50-bike && node qa/mobile-back-unit.cjs
- python rig50-bike/qa/pack-and-review.py
- qa/runtime.log, qa/packing.log.

The tests simulate actual production dispatch, game/thumb sizing, 1000 flight route positions, 2002 bicycle path positions, angle, complete canvas beginning/end invisibility, frame clock, strict forward direction/depth, viewport/modal/document hidden/reduced motion pause/resume, 0-area visibility/resize, cleanup, and forbidden rank/suit reads. All passed.
16 unique decoded frames, alpha nonempty, margins at least 12 game/4 thumb, changing pedal/leg poses. Sprite-to-road alignment and staged composites examined, not a browser video. Local Chromium binary unavailable. Mechanically phase-locked wheel/spoke rotation and actual browser playback remain not verified; retain staging until live review. New cache suffix rig50-bike, if ever integrated bump main living-set-motion.js script cache key and apply separate patch carefully preserving other staged changes.
