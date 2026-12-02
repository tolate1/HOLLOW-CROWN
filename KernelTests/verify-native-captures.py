#!/usr/bin/env python3
"""Fail native QA when physical screenshots disagree with the requested size."""
import argparse
import hashlib
import json
from pathlib import Path
import struct

FRAMES = ('01-world', '02-district', '03-arrival', '04-combat', '05-combat-motion', '06-returned', '07-interior', '08-village', '09-capital', '10-dusk', '11-night', '12-close-view', '13-residential')

def verify(folder, width, height, schema):
    report = json.loads((folder / 'runtime-report.json').read_text(encoding='utf-8'))
    errors = []
    if report.get('status') != 'passed' or report.get('graphical') is not True or report.get('schema') != schema:
        errors.append('runtime status, graphical mode or schema mismatch')
    if report.get('audioAssets') != 9 or not isinstance(report.get('audioEvents'), int) or report['audioEvents'] < 1:
        errors.append('audio asset/event coverage incomplete')
    for key in ('detailCameraVerified','compactStatusVerified','terrainCacheVerified','closePointerVerified','needsValueVerified','residentialRouteVerified'):
        if report.get(key) is not True: errors.append(key + ': missing')
    p = report.get('phaseLuma', {})
    if report.get('pointerApproachVerified') is not True:
        errors.append('pointer-to-entrance coverage missing')
    if not all(isinstance(p.get(k), (int,float)) for k in ('09-capital','10-dusk','11-night')) or not (p['09-capital'] > p['10-dusk'] > p['11-night'] and p['11-night'] < p['09-capital'] * .85):
        errors.append('lighting contrast regression')
    frames = {}
    for name in FRAMES:
        path = folder / (name + '.png')
        if not path.is_file():
            errors.append(name + ': missing'); continue
        data = path.read_bytes()
        if len(data) < 5000 or data[:8] != b'\x89PNG\r\n\x1a\n' or data[12:16] != b'IHDR':
            errors.append(name + ': invalid PNG'); continue
        w, h = struct.unpack('>II', data[16:24])
        frames[name] = {'width': w, 'height': h, 'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest()}
        if (w, h) != (width, height):
            errors.append(f'{name}: expected {width}x{height}, got {w}x{h}')
    if len({v['sha256'] for v in frames.values()}) != len(frames):
        errors.append('duplicate image bytes')
    result = {'status': 'failed' if errors else 'passed', 'requested': [width, height], 'schema': schema, 'frames': frames, 'errors': errors, 'audio': 'resources/events only; audibility unverified'}
    (folder / 'capture-validation.json').write_text(json.dumps(result, indent=2) + '\n', encoding='utf-8')
    print(json.dumps(result, ensure_ascii=False))
    return not errors

if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('folder', type=Path)
    p.add_argument('size')
    p.add_argument('--schema', type=int, required=True)
    a = p.parse_args()
    width, height = map(int, a.size.split('x'))
    raise SystemExit(0 if verify(a.folder, width, height, a.schema) else 1)
