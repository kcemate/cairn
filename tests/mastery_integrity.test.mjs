// Structural & curriculum integrity tests for Ground Truth Sunlit Studio
// (First Principles P1/P2, Second-Order P1/P2, Systems Thinking P1/P2)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const publicDir = path.join(rootDir, 'public');

const html = fs.readFileSync(path.join(publicDir, 'index.html'), 'utf8');
const appJs = fs.readFileSync(path.join(publicDir, 'app.js'), 'utf8');
const swJs = fs.readFileSync(path.join(publicDir, 'sw.js'), 'utf8');
const islandsJs = fs.readFileSync(path.join(publicDir, 'assets/react-bits-islands.js'), 'utf8');
const wranglerToml = fs.readFileSync(path.join(rootDir, 'wrangler.toml'), 'utf8');

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`PASS: ${name}`);
}

test('every document.getElementById in public/app.js exists in public/index.html', () => {
  const idMatches = [...appJs.matchAll(/document\.getElementById\(['"]([^'"]+)['"]\)/g)];
  assert.ok(idMatches.length > 100, 'Expected >100 DOM ID lookups in app.js');
  const htmlIds = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  const missing = [];
  for (const m of idMatches) {
    if (!htmlIds.has(m[1])) missing.push(m[1]);
  }
  assert.deepEqual(missing, [], `Missing DOM IDs in index.html: ${missing.join(', ')}`);
});

test('all assets listed in sw.js and hero fallbacks exist on disk', () => {
  const coreMatch = swJs.match(/const CORE_ASSETS = \[([\s\S]*?)\];/);
  const artMatch = swJs.match(/const ARTWORK_ASSETS = \[([\s\S]*?)\];/);
  assert.ok(coreMatch && artMatch, 'CORE_ASSETS and ARTWORK_ASSETS arrays missing in sw.js');
  const paths = [
    ...[...coreMatch[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]),
    ...[...artMatch[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]),
  ];
  assert.ok(paths.includes('./icon-maskable-512.png'), 'icon-maskable-512.png missing from sw.js');
  assert.ok(paths.includes('./cairn-mark.svg'), 'cairn-mark.svg missing from sw.js');
  assert.ok(paths.includes('./privacy.html'), 'privacy.html missing from sw.js');
  assert.ok(paths.includes('./terms.html'), 'terms.html missing from sw.js');
  assert.ok(!paths.includes('./'), 'sw.js should not duplicate ./ alongside ./index.html');
  assert.ok(
    !paths.some((p) => p.includes('firebase-sync.js')),
    'CRN-06: firebase-sync.js must be lazily loaded on opt-in, not eagerly precached in sw.js'
  );
  assert.match(swJs, /cache:\s*["']reload["']/, 'sw.js install should fetch with cache: reload');
  assert.match(
    appJs,
    /serviceWorker\.register\(['"]\/sw\.js['"]\)/,
    'public/app.js must register /sw.js'
  );

  for (const raw of paths) {
    if (raw === './') continue;
    const clean = raw.split('?')[0].replace(/^\.\//, '');
    const abs = path.join(publicDir, clean);
    assert.ok(fs.existsSync(abs), `Asset listed in sw.js does not exist: ${clean}`);
  }

  // Verify all hero fallback JPEGs referenced in index.html exist on disk
  const fallbackImgs = [...html.matchAll(/\.\/assets\/sunlit-[a-z0-9-]+\.jpg/g)].map((m) => m[0]);
  assert.ok(fallbackImgs.includes('./assets/sunlit-so2-hero.jpg'), 'sunlit-so2-hero.jpg missing from index.html');
  assert.ok(fallbackImgs.includes('./assets/sunlit-sys2-hero.jpg'), 'sunlit-sys2-hero.jpg missing from index.html');
  assert.ok(fallbackImgs.includes('./assets/sunlit-gt-hero.jpg'), 'sunlit-gt-hero.jpg missing from index.html');
  assert.ok(fallbackImgs.includes('./assets/sunlit-gt2-hero.jpg'), 'sunlit-gt2-hero.jpg missing from index.html');
  for (const imgPath of new Set(fallbackImgs)) {
    const clean = imgPath.replace(/^\.\//, '');
    assert.ok(fs.existsSync(path.join(publicDir, clean)), `Hero fallback missing on disk: ${clean}`);
  }

  // Verify cache-bust version matches across index.html, sw.js, privacy.html, terms.html, and lazy sync loader
  const versionedFiles = [
    'react-bits-islands.css',
    'styles.css',
    'app.js',
    'react-bits-islands.js'
  ];
  const expectedVer = html.match(/react-bits-islands\.js\?v=(\d+)/)?.[1];
  assert.ok(expectedVer, 'Cache-busting query string missing in index.html');
  assert.doesNotMatch(
    html,
    /assets\/firebase-sync\.js/,
    'CRN-06: index.html must not eagerly include firebase-sync.js script tag'
  );
  const lazySyncVer = appJs.match(/SYNC_SCRIPT_SRC\s*=\s*['"]\.\/assets\/firebase-sync\.js\?v=(\d+)['"]/)?.[1];
  assert.equal(lazySyncVer, expectedVer, 'app.js SYNC_SCRIPT_SRC version mismatch');

  for (const file of versionedFiles) {
    const re = new RegExp(`${file.replace('.', '\\.')}\\?v=(\\d+)`);
    const htmlVer = html.match(re)?.[1];
    const swVer = swJs.match(re)?.[1];
    assert.equal(htmlVer, expectedVer, `index.html version mismatch for ${file}`);
    assert.equal(swVer, expectedVer, `sw.js version mismatch for ${file}`);
  }
});

test('real date-based streaks, 100-item workbench cap, opt-in sync, legal docs, and clean licensing are wired', () => {
  assert.match(appJs, /const WORKBENCH_MAX_ITEMS = 100;/, 'Workbench cap should be lifted to 100');
  assert.doesNotMatch(
    appJs,
    /\.slice\(0,\s*8\)/,
    'Legacy 8-item workbench cap should be removed from app.js'
  );
  assert.match(appJs, /activityDates/, 'activityDates missing in app.js');
  assert.match(appJs, /computeStreakStats/, 'computeStreakStats missing in app.js');
  assert.match(appJs, /recordActivityToday/, 'recordActivityToday missing in app.js');
  assert.match(appJs, /window\.GroundTruthSync/, 'GroundTruthSync hook missing in app.js');
  assert.match(appJs, /ensureSyncBridge\(/, 'Lazy sync bridge loader missing in app.js');
  assert.match(appJs, /deleteAccountAndCloudData\(/, 'Account deletion handler missing in app.js');
  assert.match(appJs, /startSync\(/, 'startSync call missing in app.js');
  assert.match(appJs, /saveWorkbenchEntry\(/, 'saveWorkbenchEntry call missing in app.js');
  assert.match(appJs, /deleteWorkbenchEntry\(/, 'deleteWorkbenchEntry call missing in app.js');

  // Verify zero internal cloud/tech-stack jargon appears in visible UI text in index.html, privacy.html, terms.html
  for (const pageName of ['index.html', 'privacy.html', 'terms.html']) {
    const pageHtml = fs.readFileSync(path.join(publicDir, pageName), 'utf8');
    const bodyStart = pageHtml.indexOf('<body');
    const scriptEnd = pageHtml.lastIndexOf('<script');
    const bodyOnly = pageHtml.slice(bodyStart, scriptEnd > bodyStart ? scriptEnd : undefined);
    const visibleText = bodyOnly.replace(/<[^>]+>/g, ' ');
    assert.doesNotMatch(
      visibleText,
      /\b(Firebase|Firestore|Cloud Run|GCP)\b/i,
      `Visible UI copy in ${pageName} must not expose underlying cloud stack names`
    );
  }

  // CRN-04 & CRN-17: verify Commons Clause directory removed and license notices present
  assert.ok(
    !fs.existsSync(path.join(rootDir, 'react-bits-kit/src/components/reactbits')),
    'Commons Clause reactbits directory must remain removed'
  );
  const notices = fs.readFileSync(path.join(publicDir, 'third-party-licenses.txt'), 'utf8');
  assert.match(notices, /Apache-2\.0/);
  assert.match(notices, /Three\.js/);
  assert.match(notices, /ISC/);

  // CRN-16: verify .gcloudignore blocks sensitive directories and files
  const gcloudIgnore = fs.readFileSync(path.join(rootDir, '.gcloudignore'), 'utf8');
  for (const pat of ['node_modules/', '.agents/', '.ruff_cache/', '.dev.vars', 'scripts/']) {
    assert.ok(gcloudIgnore.includes(pat), `.gcloudignore missing ${pat}`);
  }
});

test('compiled react-bits-islands.js registers all Part 2 and Game Theory clay scenes', () => {
  assert.match(islandsJs, /first-principles-part-2/);
  assert.match(islandsJs, /second-order-part-2/);
  assert.match(islandsJs, /systems-thinking-part-2/);
  assert.match(islandsJs, /game-theory-part-2/);
  assert.match(islandsJs, /data-fallback-so2/);
  assert.match(islandsJs, /data-fallback-sys2/);
  assert.match(islandsJs, /data-fallback-gt/);
  assert.match(islandsJs, /data-fallback-gt2/);
});

test('all 8 curricula and 119 field guide rules are structurally valid', () => {
  // Safely extract top-level data constants by evaluating only the data prefix up to getStoneIconSvg
  const splitIdx = appJs.indexOf('function getStoneIconSvg');
  assert.ok(splitIdx > 0, 'Could not locate getStoneIconSvg boundary');
  const dataPrefix = appJs
    .slice(appJs.indexOf('const FP_SESSIONS'), splitIdx)
    .concat(
      '\nreturn { FP_SESSIONS, FP2_SESSIONS, SO_SESSIONS, SO2_SESSIONS, SYS_SESSIONS, SYS2_SESSIONS, GT_SESSIONS, GT2_SESSIONS, ' +
        'FP_FIELD_GUIDE_RULES, FP2_FIELD_GUIDE_RULES, SO_FIELD_GUIDE_RULES, SO2_FIELD_GUIDE_RULES, ' +
        'SYS_FIELD_GUIDE_RULES, SYS2_FIELD_GUIDE_RULES, GT_FIELD_GUIDE_RULES, GT2_FIELD_GUIDE_RULES, ' +
        'APPLY_SO2_STARTERS, APPLY_SYS2_STARTERS, APPLY_GT_STARTERS, APPLY_GT2_STARTERS };'
    );
  const data = new Function(dataPrefix)();

  const sessionSets = [
    ['FP_SESSIONS', data.FP_SESSIONS, 'first-principles', 'blocks'],
    ['FP2_SESSIONS', data.FP2_SESSIONS, 'first-principles-part-2', 'blocks'],
    ['SO_SESSIONS', data.SO_SESSIONS, 'second-order', 'rows'],
    ['SO2_SESSIONS', data.SO2_SESSIONS, 'second-order-part-2', 'rows'],
    ['SYS_SESSIONS', data.SYS_SESSIONS, 'systems-thinking', 'layers'],
    ['SYS2_SESSIONS', data.SYS2_SESSIONS, 'systems-thinking-part-2', 'layers'],
    ['GT_SESSIONS', data.GT_SESSIONS, 'game-theory', 'layers'],
    ['GT2_SESSIONS', data.GT2_SESSIONS, 'game-theory-part-2', 'layers']
  ];

  const seenIds = new Set();
  for (const [label, list, expectedModule, stepField] of sessionSets) {
    assert.equal(list.length, 5, `${label} must have 5 stones`);
    for (const [i, s] of list.entries()) {
      assert.equal(s.module, expectedModule, `${s.id} has wrong module`);
      assert.equal(s.step, i + 1, `${s.id} step mismatch`);
      assert.ok(!seenIds.has(s.id), `Duplicate session id: ${s.id}`);
      seenIds.add(s.id);
      assert.ok(s.title && s.scenario && s.hook && s.story && s.takeaway, `${s.id} missing core copy`);
      assert.ok(s.domain === 'Work' || s.domain === 'Personal', `${s.id} invalid domain`);

      if (stepField === 'blocks') {
        assert.equal(s.blocks.length, 5, `${s.id} must have 5 clay blocks`);
        const facts = s.blocks.filter((b) => b.kind === 'fact');
        const habits = s.blocks.filter((b) => b.kind === 'habit');
        assert.ok(facts.length >= 2 && habits.length >= 2, `${s.id} needs both facts and habits`);
      } else {
        assert.equal(s[stepField].length, 3, `${s.id} must have 3 ${stepField}`);
        for (const row of s[stepField]) {
          assert.equal(row.choices.length, 3, `${s.id} row must have 3 choices`);
          assert.equal(
            row.choices.filter((c) => c.correct).length,
            1,
            `${s.id} row must have exactly 1 correct choice`
          );
        }
      }

      assert.equal(s.moves.length, 3, `${s.id} must have 3 moves`);
      assert.equal(
        s.moves.filter((m) => m.correct).length,
        1,
        `${s.id} must have exactly 1 winning move`
      );
    }
  }

  // Verify Part 2 Mastery tools exist on every SO2 and SYS2 stone
  assert.deepEqual(
    data.SO2_SESSIONS.map((s) => s.tool),
    ['incentive', 'goodhart', 'door', 'stakeholder', 'compound']
  );
  assert.deepEqual(
    data.SYS2_SESSIONS.map((s) => s.tool),
    ['keystone', 'delay-sim', 'archetype', 'commons', 'meadows']
  );
  assert.deepEqual(
    data.GT_SESSIONS.map((s) => s.tool),
    ['pie', 'matrix', 'horizon', 'tft', 'stag']
  );
  assert.deepEqual(
    data.GT2_SESSIONS.map((s) => s.tool),
    ['signal', 'commit', 'auction', 'turnstile', 'mirror']
  );

  // Verify all 8 Field Guides total 119 rules and have valid category mappings
  const stageMapMatch = appJs.match(/const GUIDE_STAGE_BY_CAT = \{([\s\S]*?)\};/);
  assert.ok(stageMapMatch, 'GUIDE_STAGE_BY_CAT missing');
  const mappedCats = new Set([...stageMapMatch[1].matchAll(/([a-z]+):/g)].map((m) => m[1]));

  const ruleDecks = [
    ['FP', data.FP_FIELD_GUIDE_RULES, 17],
    ['FP2', data.FP2_FIELD_GUIDE_RULES, 14],
    ['SO', data.SO_FIELD_GUIDE_RULES, 15],
    ['SO2', data.SO2_FIELD_GUIDE_RULES, 14],
    ['SYS', data.SYS_FIELD_GUIDE_RULES, 17],
    ['SYS2', data.SYS2_FIELD_GUIDE_RULES, 14],
    ['GT', data.GT_FIELD_GUIDE_RULES, 14],
    ['GT2', data.GT2_FIELD_GUIDE_RULES, 14]
  ];
  let totalRules = 0;
  for (const [label, rules, expectedLen] of ruleDecks) {
    assert.equal(rules.length, expectedLen, `${label} field guide expected ${expectedLen} rules`);
    totalRules += rules.length;
    const nums = new Set();
    for (const r of rules) {
      assert.ok(!nums.has(r.num), `${label} duplicate rule num ${r.num}`);
      nums.add(r.num);
      assert.ok(mappedCats.has(r.cat), `${label} rule ${r.num} cat '${r.cat}' missing from GUIDE_STAGE_BY_CAT`);
      assert.ok(r.title && r.example && r.rule, `${label} rule ${r.num} missing content`);
    }
  }
  assert.equal(totalRules, 119, 'Expected 119 total field guide rules across all 8 paths');

  // Verify Mastery & Game Theory workbench starters exist for both work & personal
  assert.ok(data.APPLY_SO2_STARTERS.work.length >= 2 && data.APPLY_SO2_STARTERS.personal.length >= 1);
  assert.ok(data.APPLY_SYS2_STARTERS.work.length >= 2 && data.APPLY_SYS2_STARTERS.personal.length >= 1);
  assert.ok(data.APPLY_GT_STARTERS.work.length >= 2 && data.APPLY_GT_STARTERS.personal.length >= 1);
  assert.ok(data.APPLY_GT2_STARTERS.work.length >= 2 && data.APPLY_GT2_STARTERS.personal.length >= 1);
});

test('wrangler.toml preserves placeholder KV namespace ID', () => {
  assert.match(wranglerToml, /id\s*=\s*"YOUR_KV_NAMESPACE_ID"/);
});

console.log(`\nAll ${passed} mastery integrity tests passed.`);
