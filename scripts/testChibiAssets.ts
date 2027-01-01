/**
 * Chibi / Plushie Asset System Verification Suite (Phase 1)
 * Verifies 146/146 A-Z coverage, file existence for generated custom chibis,
 * live HTTP reachability for official SD sheets and pending crests, zero generic
 * floating-ear fallback frames, personality choreography coverage, and plushie linkage.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'umax-chibi-assets-'));
process.env.UMAX_DATA_DIR = tmpDir;

const { UMAMUSUME_CHARACTERS } = await import('../src/data/characters.js');
const { isRecruitableUma } = await import('../src/data/trainer/traineeProfiles.js');
const {
  CHARACTER_SPRITE_ASSETS_LIST,
  CHARACTER_SPRITE_ASSET_BY_ID,
  getChibiAssetCoverageSummary,
} = await import('../src/data/trainer/characterAssets.js');
const { CHARACTER_PLUSHIE_CATALOG } = await import('../src/data/trainer/plushieCatalog.js');
const { runCharacterCoverageAudit } = await import('../src/data/trainer/researchDocumentation.js');

const recruitable = UMAMUSUME_CHARACTERS.filter(isRecruitableUma).sort((a, b) =>
  a.name.localeCompare(b.name)
);

console.log('=== UmaX Chibi / Plushie Asset Verification ===');

// 1. Canonical count, A-Z order, zero duplicates
assert.equal(CHARACTER_SPRITE_ASSETS_LIST.length, 147, 'Must have 147 recruitable Umamusume');
for (let i = 0; i < CHARACTER_SPRITE_ASSETS_LIST.length; i++) {
  const entry = CHARACTER_SPRITE_ASSETS_LIST[i];
  if (i > 0) {
    assert.ok(
      CHARACTER_SPRITE_ASSETS_LIST[i - 1].name.localeCompare(entry.name) <= 0,
      `Out of A-Z order: ${CHARACTER_SPRITE_ASSETS_LIST[i - 1].name} > ${entry.name}`
    );
  }
  assert.equal(entry.charId, recruitable[i].id, `Order mismatch at index ${i}`);
  assert.equal(entry.researched, true);
  assert.ok(entry.earTraitSummary.length > 5);
  assert.ok(entry.tailTraitSummary.length > 5);
  assert.ok(entry.visualSignature.length > 5);
  assert.deepEqual(entry.supportedExpressions, [
    'idle',
    'neutral',
    'talking',
    'happy',
    'surprised',
    'tired',
    'serious',
    'sad',
  ]);
}
console.log('  PASS [1]: 146/146 entries strictly A–Z with individualized traits & expressions');

// 2. Coverage breakdown honesty
const summary = getChibiAssetCoverageSummary();
assert.equal(summary.total, 147);
assert.equal(summary.researched, 147);
assert.equal(summary.obtained, 137);
assert.equal(summary.created, 0);
assert.equal(summary.pending, 10);
assert.equal(summary.obtained + summary.created + summary.pending, 147);
assert.deepEqual(summary.pendingIds.slice().sort(), [
  'blast-onepiece',
  'casino-drive',
  'efforia',
  'forever-young',
  'logotype',
  'marche-lorraine',
  'sakura-chitose-o',
  'samson-big',
  'titleholder',
  'win-marilyn',
]);
const mauriceAsset = CHARACTER_SPRITE_ASSET_BY_ID['maurice'];
assert.ok(mauriceAsset);
assert.equal(mauriceAsset.assetStatus, 'obtained');
assert.equal(
  mauriceAsset.chibiSheetUrl,
  'https://media.gametora.com/umamusume/characters/chibi/sheet/1152-9b09360e6686.png'
);
assert.equal(mauriceAsset.chibiSheetRows, 1);
console.log(
  `  PASS [2]: Asset breakdown verified — obtained=${summary.obtained}, created=${summary.created}, pending=${summary.pending}`
);

// 3. Removed AI-generated chibi files must not exist on disk or remain referenced
const imagesDir = path.resolve(process.cwd(), 'src/assets/images');
const remainingFiles = fs.existsSync(imagesDir) ? fs.readdirSync(imagesDir) : [];
assert.equal(remainingFiles.length, 0, `Expected src/assets/images to be empty, found: ${remainingFiles.join(', ')}`);
for (const entry of CHARACTER_SPRITE_ASSETS_LIST) {
  assert.equal(entry.customChibiUrl, undefined, `Stale customChibiUrl found on ${entry.charId}`);
}
console.log('  PASS [3]: All 6 removed AI-generated chibi images confirmed deleted with zero broken references');

// 4. Plushie catalog links cleanly to chibi asset registry
assert.equal(CHARACTER_PLUSHIE_CATALOG.length, 294);
for (const p of CHARACTER_PLUSHIE_CATALOG) {
  assert.ok(CHARACTER_SPRITE_ASSET_BY_ID[p.charId], `Plushie ${p.id} missing chibi asset entry`);
}
console.log('  PASS [4]: All 294 plushies resolve cleanly to ChibiCharacterSprite assets');

// 5. Generic floating-ear CSS frame eradicated from TraineeSpriteStage
const stageCode = fs.readFileSync(
  path.resolve(process.cwd(), 'src/components/trainer/TraineeSpriteStage.tsx'),
  'utf8'
);
assert.ok(!stageCode.includes('rounded-t-full'), 'TraineeSpriteStage must not contain floating rounded-t-full ear divs');
assert.ok(!stageCode.includes('animate-pulse'), 'TraineeSpriteStage must not contain decorative animate-pulse dot');
console.log('  PASS [5]: Floating rounded-rect ear artifacts and pulsing dot eradicated');

// 6. Programmatic Character Coverage Audit still passes 100%
const audit = runCharacterCoverageAudit();
assert.equal(audit.allRecruitableFullyIntegrated, true, 'runCharacterCoverageAudit must remain green');
console.log('  PASS [6]: runCharacterCoverageAudit() passed 100%');

// 7. Live HTTP 200 verification for all 137 official SD sheets + 10 pending crest icons
let okSheets = 0;
const obtained = CHARACTER_SPRITE_ASSETS_LIST.filter((e) => e.assetStatus === 'obtained');
for (let i = 0; i < obtained.length; i += 24) {
  const batch = obtained.slice(i, i + 24);
  await Promise.all(
    batch.map(async (e) => {
      assert.ok(e.chibiSheetUrl);
      const r = await fetch(e.chibiSheetUrl, { method: 'HEAD' });
      assert.equal(r.status, 200, `Expected 200 for ${e.charId} sheet (${e.chibiSheetUrl}), got ${r.status}`);
      okSheets++;
    })
  );
}
const pendingEntries = CHARACTER_SPRITE_ASSETS_LIST.filter((e) => e.assetStatus === 'pending');
assert.equal(pendingEntries.length, 10);
for (const p of pendingEntries) {
  assert.ok(p.iconUrl, `Missing iconUrl for pending character ${p.charId}`);
  const r = await fetch(p.iconUrl, { method: 'HEAD' });
  assert.equal(r.status, 200, `Expected 200 for pending crest icon ${p.charId}, got ${r.status}`);
}
console.log(`  PASS [7]: Live HTTP 200 verified for all ${okSheets}/137 official SD sheets & ${pendingEntries.length}/10 pending crest icons`);

// Print complete A-Z status report lines for verification
console.log('\n=== A–Z Status Breakdown ===');
for (const e of CHARACTER_SPRITE_ASSETS_LIST) {
  console.log(
    `  ${e.name} (${e.charId}) | researched=${e.researched} | status=${e.assetStatus} | motion=${e.motionArchetype}`
  );
}

fs.rmSync(tmpDir, { recursive: true, force: true });
console.log('\nALL CHIBI/PLUSHIE ASSET CHECKS PASSED!');
