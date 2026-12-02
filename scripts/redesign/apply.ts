// Usage: npx tsx scripts/redesign/apply.ts 4,5,6
// Puts only the given tuned levels (scripts/redesign/out/<id>.json) into src/data/levelPack.ts in the
// sheet's format and updates their notes in src/data/levelNotes.ts. Other levels and notes are left as they are
// (finalize.ts rewrites every level and note, so use this one for a partial redesign).
// Run scripts/space-boxes.ts on the same ids afterwards so the new levels get the usual gap between boxes.
import { readFileSync, writeFileSync } from 'node:fs';
import LEVEL_PACK_RAW from '../../src/data/levelPack';
import { LEVEL_NOTES } from '../../src/data/levelNotes';
import { CleanLevelData } from '../../src/types/level';
import { SPECS } from './specs';

const ROOT = new URL('../../', import.meta.url).pathname;
const OUT = new URL('./out/', import.meta.url).pathname;
const ids = (process.argv[2] ?? '').split(',').filter(Boolean).map(Number);
if (!ids.length) throw new Error('give the level ids, e.g. 4,5,6');

const pack = JSON.parse(JSON.stringify(LEVEL_PACK_RAW)) as CleanLevelData[];
const notes = JSON.parse(JSON.stringify(LEVEL_NOTES)) as typeof LEVEL_NOTES;
for (const id of ids) {
  const spec = SPECS.find((s) => s.id === id);
  if (!spec) throw new Error(`no spec for level ${id}`);
  const gen = JSON.parse(readFileSync(`${OUT}${id}.json`, 'utf8')) as CleanLevelData;
  const i = pack.findIndex((l) => l.levelId === id);
  const orig = pack[i];
  pack[i] = {
    version: '1.0',
    levelId: orig.levelId,
    levelType: orig.levelType,
    camera: orig.camera,
    slots: orig.slots,
    dragon: { speed: orig.dragon.speed, track: orig.dragon.track, sections: gen.dragon.sections },
    boxes: gen.boxes,
    tunnels: gen.tunnels ?? [],
    conveyors: gen.conveyors ?? [],
  } as unknown as CleanLevelData;
  notes[id] = { name: spec.name, challenge: spec.challenge, redesigned: true };
  console.log(`L${id} ${spec.name}: ${gen.boxes.length} boxes`);
}

const packFile = `${ROOT}src/data/levelPack.ts`;
const src = readFileSync(packFile, 'utf8');
writeFileSync(packFile, `${src.slice(0, src.indexOf('= [') + 2)}${JSON.stringify(pack)};\n\nexport default LEVEL_PACK_RAW;\n`);

const notesFile = `${ROOT}src/data/levelNotes.ts`;
const nsrc = readFileSync(notesFile, 'utf8');
writeFileSync(notesFile, `${nsrc.slice(0, nsrc.indexOf('= {') + 2)}${JSON.stringify(notes, null, 2)};\n`);
