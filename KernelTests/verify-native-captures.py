#!/usr/bin/env python3
"""Fail native QA when physical screenshots disagree with the requested size."""
import argparse
import hashlib
import json
from pathlib import Path
import struct

FRAMES = ('01-world', '02-district', '03-arrival', '04-combat', '05-combat-motion', '06-returned')

def verify(folder, width, height, schema):
    report = json.loads((folder / 'runtime-report.json').read_text(encoding='utf-8'))
    errors = []
    if report.get('status') != 'passed' or report.get('graphical') is not True or report.get('schema') != schema:
        errors.append('runtime status, graphical mode or schema mismatch')
    if report.get('audioAssets') != 9 or not isinstance(report.get('audioEvents'), int) or report['audioEvents'] < 1:
        errors.append('audio asset/event coverage incomplete')
    frames = {}
    required = FRAMES + (('07-district-overview',) if report.get('cameraToggleVerified') else ()) + (tuple('08-light-'+str(i) for i in range(4)) if report.get('lightingPhasesVerified') else ())
    if report.get('residentAnimationVerified'):
        required += ('09-town-motion-start', '09-town-motion')
        if report.get('movingResidents',0)<1: errors.append('no scheduled resident motion')
    if report.get('residentPosesVerified'):
        if not 1<=report.get('marketStalls',0)<=6: errors.append('market stall count')
        expected = 60 if width == 1280 else 0
        if report.get('motionFrames') != expected: errors.append('motion frame count')
        if expected:
            required += tuple('town-motion/frame-'+str(i).zfill(3) for i in range(expected))
    if report.get('marketInteractionVerified'): required += ('10-market',)
    if report.get('residentInteractionVerified'): required += ('11-resident',)
    if 'commutingResidents' in report and report['commutingResidents']<1: errors.append('no phase commutes')
    if 'testedRooms' in report:
        rooms=report['testedRooms']
        if len(set(rooms))<3 or report.get('interiorArtAssets')!=26: errors.append('interior coverage incomplete')
        required += tuple('12-room-'+r for r in rooms)
        if 'roomSizes' in report and len(set(report['roomSizes']))<3: errors.append('room geometry diversity')
        if 'partitionedRooms' in report and report['partitionedRooms']<3: errors.append('partitioned rooms missing')
        if 'roomFixtures' in report and report['roomFixtures']<len(rooms): errors.append('room furniture missing')
    if report.get('roomLightingVerified'):
        if report.get('roomWorkers',0)<1: errors.append('market workers missing')
        required += ('13-room-market-day','13-room-market-night')
    if report.get('roomInteractionVerified'):
        if report.get('roomWorking',0)<1: errors.append('working poses missing')
        required += ('14-room-resident',)
    if 'characterCells' in report:
        if report['characterCells'] != 936 or report.get('animatedResidentSheets')!=18: errors.append('character sheet coverage')
        expected = 24 if width==1280 else 0
        if report.get('workVideoFrames')!=expected: errors.append('work frame count')
        required += tuple('work-motion/frame-'+str(i).zfill(3) for i in range(expected))
    if 'characterGalleryRoles' in report:
        if report['characterGalleryRoles']!=18: errors.append('character gallery coverage')
        required += ('15-character-gallery',)
    for name in required:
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
    scenario = [v for k,v in frames.items() if not k.startswith(('town-motion/','work-motion/'))]
    if len({v['sha256'] for v in scenario}) != len(scenario):
        errors.append('duplicate image bytes')
    motion = [v['sha256'] for k,v in frames.items() if k.startswith('town-motion/')]
    if motion and len(set(motion))<20: errors.append('motion sequence insufficient variation')
    work = [v['sha256'] for k,v in frames.items() if k.startswith('work-motion/')]
    if work and len(set(work))<8: errors.append('work sequence insufficient variation')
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
