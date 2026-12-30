import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { offlineHTML } from './offline.mjs';
import { validateDirectoryNames } from './directory-names.mjs';
import { loadProfile } from './test-profile.mjs';

const require = createRequire(import.meta.url);
const CK = require('../calc-kit.js');
const DESCRIPTOR = require('../calc-descriptor.js');
const { messages, detectLanguage, matchLanguage } = require('../locales.js');
const {
  LAW_META,
  getBrusselsTodayIso,
  isLawReviewDue,
  DEFAULT_STATE,
  fmtEurCents,
  formatCentsForInput,
  parseEurCentsStrict,
  encodeScenarioHash,
  parseScenarioHash,
  parseScenarioHashStatus,
  evaluateRuntimeWithDrafts,
  computeBeMaximumfactuur
} = require('../app.js');

const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('R219 test scope is versioned, linked and confirmed', () => {
  const plan = loadProfile(process.cwd());
  assert.ok(!plan.reasons.includes('missing'), 'Restore tools/test-profile.json');
  assert.match(read('docs/HANDOFF.md'), /\]\(\.\.\/tools\/test-profile\.json\)/);
});

test('HTML invariants, zero inline style attrs, static traceRuleVal = —, and offline SHA-256 CSP bundle', () => {
  const page = read('index.html');
  assert.match(page, /<html\b[^>]*\blang="nl"[^>]*\bdata-region="BE"/);
  assert.match(page, /<code id="traceRuleVal"[^>]*>—<\/code>/);
  assert.doesNotMatch(page, /\sstyle="/i, 'index.html must have zero inline style="..." attributes for strict CSP');
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(read('style.css'), /@media screen and \(max-width: 860px\)/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);

  const builtOffline = offlineHTML();
  assert.equal(read('offline.html'), builtOffline, 'offline.html must match tools/offline.mjs output');
  assert.doesNotMatch(builtOffline, /data-text="(?:updates|browserUpdates|downloadHelp)"/);
  assert.match(builtOffline, /http-equiv="Content-Security-Policy"/);
  assert.match(builtOffline, /script-src 'sha256-/);
  assert.match(builtOffline, /style-src 'sha256-/);
  assert.doesNotMatch(builtOffline, /unsafe-inline/i);
  assert.doesNotMatch(builtOffline, /script-src 'self'/i);
});

test('Bilingual nl + fr dictionary completeness and safe fallback', () => {
  assert.deepEqual(Object.keys(messages).sort(), ['fr', 'nl']);
  const nlKeys = Object.keys(messages.nl).sort();
  const frKeys = Object.keys(messages.fr).sort();
  assert.deepEqual(frKeys, nlKeys);
  for (const [lang, dict] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const field of nlKeys) assert.ok(dict[field]?.trim(), `${lang}.${field}`);
    for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) {
      assert.ok(dict[field], `Missing ${lang}.${field} referenced in index.html`);
    }
    for (const [, field] of read('index.html').matchAll(/data-aria-label="([^"]+)"/g)) {
      assert.ok(dict[field], `Missing ${lang}.${field} referenced by data-aria-label in index.html`);
    }
  }
  assert.equal(matchLanguage('nl-BE'), 'nl');
  assert.equal(matchLanguage('fr-BE'), 'fr');
  assert.equal(detectLanguage(['en-US']), 'nl');
});

test('All 33 independent-hand-calculation Oracles match BOTH computeBeMaximumfactuur AND native descriptor engine', () => {
  const oracleDoc = JSON.parse(read('tools/oracles/index.json'));
  const nativeEngine = CK.createCalculatorEngine(DESCRIPTOR);
  assert.ok(oracleDoc.cases.length >= 30, 'Must have 30+ independent Oracles');
  for (const c of oracleDoc.cases) {
    assert.equal(c.origin, 'independent-hand-calculation', c.id);
    const res = computeBeMaximumfactuur(c.input, { evaluationDate: c.evaluationDate });
    assert.equal(res.ok, true, `${c.id} computeBeMaximumfactuur failed: ${res.reason}`);
    assert.equal(res.ruleSetId, c.ruleVersion, `${c.id}.ruleSetId`);

    const nat = nativeEngine.evaluate(c.input, { evaluationDate: c.evaluationDate });
    assert.equal(nat.actionsAllowed, true, `${c.id} native engine failed: ${nat.reason}`);
    for (const [k, exp] of Object.entries(c.expected)) {
      const actual = res[k];
      const natVal = nat.snapshot.outputs[k];
      if (typeof exp === 'boolean') {
        assert.equal(actual, exp, `${c.id}.${k}`);
        assert.equal(natVal, exp, `${c.id}.native.${k}`);
      } else {
        assert.equal(String(actual), String(exp), `${c.id}.${k}`);
        assert.equal(String(natVal), String(exp), `${c.id}.native.${k}`);
      }
    }
  }
});

test('Dual-layer cross-field contradiction rejection in BOTH calc.js AND native descriptor engine', () => {
  const nativeEngine = CK.createCalculatorEngine(DESCRIPTOR);
  const baseDefaults = Object.fromEntries(DESCRIPTOR.inputs.map(i => [i.id, i.default]));

  const contradictions = [
    { name: 'mixed BIM/non-BIM socialMafScope rejected', patch: { socialMafScope: 'mixed_excluded' }, errField: 'socialMafScope' },
    { name: 'childUnder19Copays without child', patch: { hasChildUnder19: '0', childUnder19CopaysEur: '100.00' }, errField: 'childUnder19CopaysEur' },
    { name: 'childChronicEligible without child', patch: { hasChildUnder19: '0', childChronicEligible: '1' }, errField: 'childChronicEligible' }
  ];

  for (const c of contradictions) {
    const r = computeBeMaximumfactuur(c.patch, { evaluationDate: '2026-06-15' });
    assert.equal(r.ok, false, `calc.js must reject: ${c.name}`);
    assert.equal(r.actionsAllowed, false);
    assert.equal(r.errorField, c.errField);

    const nat = nativeEngine.evaluate({ ...baseDefaults, ...c.patch }, { evaluationDate: '2026-06-15' });
    assert.equal(nat.actionsAllowed, false, `native engine must reject: ${c.name}`);
  }

  // Out-of-window 2027-01-01 retracts immediately
  const oow = computeBeMaximumfactuur({}, { evaluationDate: '2027-01-01' });
  assert.equal(oow.ok, false);
  assert.equal(oow.actionsAllowed, false);

  // Negative amount rejected before rounding
  assert.equal(computeBeMaximumfactuur({ householdNetTaxableIncomeEur: '-0.01' }, { evaluationDate: '2026-06-15' }).ok, false);

  // Conflicting Eur + Cents rejected
  assert.equal(computeBeMaximumfactuur({ householdNetTaxableIncomeEur: '38000.00', householdNetTaxableIncomeCents: 3800000 }, { evaluationDate: '2026-06-15' }).ok, false);

  // Unknown key, Symbol key, non-enumerable key rejected
  assert.equal(computeBeMaximumfactuur({ unknownField: 1 }, { evaluationDate: '2026-06-15' }).ok, false);
  assert.equal(computeBeMaximumfactuur({ [Symbol('x')]: 1 }, { evaluationDate: '2026-06-15' }).ok, false);
  const nonEnum = {};
  Object.defineProperty(nonEnum, 'hasChronicStatus', { value: '1', enumerable: false });
  assert.equal(computeBeMaximumfactuur(nonEnum, { evaluationDate: '2026-06-15' }).ok, false);
});

test('Scenario hash round-trip, invalid hash rejection, formatters & directory names', () => {
  const hash = encodeScenarioHash(DEFAULT_STATE);
  const parsed = parseScenarioHash(hash);
  assert.deepEqual(parsed, DEFAULT_STATE);
  assert.equal(parseScenarioHashStatus('#bad=1').status, 'invalid');
  assert.equal(parseScenarioHashStatus('#sm=mixed_excluded').status, 'invalid');
  assert.equal(parseScenarioHashStatus('#ch=0&c19=50.00').status, 'invalid');

  assert.equal(fmtEurCents(121900, 'nl'), '€\u00a01.219,00');
  assert.equal(fmtEurCents(121900, 'fr'), '1\u00a0219,00\u00a0€');
  assert.equal(formatCentsForInput(27060), '270.60');
  assert.equal(parseEurCentsStrict('13402.43').cents, 1340243);
  assert.equal(parseEurCentsStrict('13,402.43').ok, false);
  assert.equal(parseEurCentsStrict('-10.00').ok, false);

  assert.equal(typeof getBrusselsTodayIso(new Date('2026-06-15T12:00:00Z')), 'string');
  assert.equal(isLawReviewDue(new Date('2026-06-15T12:00:00Z')), false);
  assert.equal(isLawReviewDue(new Date('2027-01-01T12:00:00Z')), true);

  assert.equal(evaluateRuntimeWithDrafts(DEFAULT_STATE, { householdNetTaxableIncomeEur: 'abc' }, { evaluationDate: '2026-06-15' }).ok, false);
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
});

test('v1.1.0 runtime guardrails: rollback retry, opt-out removeItem fail, owned-session retry preserves keys, invalid hash hides private saved data, cross-year 0-write, corrupt Clear Saved render, share AbortError silent', async () => {
  function bootApp({ initialStorage = {}, initHash = '', nowIso = '2026-12-30T12:00:00Z', failGetOnKey = null, failSetOnKey = null, failRemove = false, failRemoveOnKey = null, shareFn = null } = {}) {
    const store = new Map(Object.entries(initialStorage));
    let currentNow = new Date(nowIso);
    let throwGetKey = failGetOnKey;
    let throwSetKey = failSetOnKey;
    let throwRemove = failRemove;
    let throwRemoveKey = failRemoveOnKey;
    let clipboardWrites = 0;

    const nodes = new Map();
    const makeEl = id => {
      if (nodes.has(id)) return nodes.get(id);
      const listeners = new Map();
      const attrs = new Map();
      const n = {
        id,
        value: '',
        textContent: '',
        hidden: false,
        disabled: false,
        dataset: {},
        style: {},
        classList: {
          _set: new Set(),
          add(c) { this._set.add(c); },
          remove(c) { this._set.delete(c); },
          toggle(c, f) { if (f === undefined ? !this._set.has(c) : f) this._set.add(c); else this._set.delete(c); }
        },
        getAttribute: k => attrs.get(k) ?? null,
        setAttribute: (k, v) => attrs.set(k, String(v)),
        addEventListener: (ev, fn) => {
          if (!listeners.has(ev)) listeners.set(ev, []);
          listeners.get(ev).push(fn);
        },
        click() {
          for (const fn of listeners.get('click') || []) fn({ target: n });
        },
        dispatchInput(val) {
          n.value = val;
          for (const fn of listeners.get('input') || []) fn({ target: n });
        }
      };
      nodes.set(id, n);
      return n;
    };

    const FakeDate = class extends Date {
      constructor(...args) {
        super(...(args.length ? args : [currentNow.getTime()]));
      }
      static now() { return currentNow.getTime(); }
    };

    const localStorage = {
      getItem: k => {
        if (throwGetKey && k === throwGetKey) throw new Error('StorageReadBlocked');
        return store.has(k) ? store.get(k) : null;
      },
      setItem: (k, v) => {
        if (throwSetKey && k === throwSetKey) throw new Error('QuotaExceededError');
        store.set(k, String(v));
      },
      removeItem: k => {
        if (throwRemove || (throwRemoveKey && k === throwRemoveKey)) throw new Error('StorageBlocked');
        store.delete(k);
      }
    };

    const ctx = {
      Date: FakeDate,
      Intl,
      URLSearchParams,
      Math,
      JSON,
      BigInt,
      Object,
      Array,
      Number,
      String,
      Boolean,
      Map,
      Set,
      Error,
      TypeError,
      setTimeout: () => 1,
      clearTimeout: () => {},
      crypto: { randomUUID: () => '11111111-2222-4333-8444-555555555555' },
      navigator: {
        languages: ['nl-BE'],
        language: 'nl-BE',
        clipboard: { writeText: async () => { clipboardWrites++; } },
        ...(shareFn ? { share: shareFn } : {})
      },
      location: { hash: initHash, origin: 'https://example.test', pathname: '/be-maximumfactuur/', search: '' },
      history: { state: null, replaceState: () => {} },
      localStorage,
      document: {
        documentElement: { lang: 'nl' },
        visibilityState: 'visible',
        getElementById: id => makeEl(id),
        querySelector: () => null,
        querySelectorAll: () => [],
        addEventListener: () => {}
      },
      window: {
        addEventListener: () => {},
        print: () => {}
      }
    };
    ctx.globalThis = ctx;

    for (const file of ['locales.js', 'calc-kit.js', 'calc-descriptor.js', 'calc.js', 'app.js']) {
      runInNewContext(read(file), ctx, { filename: file });
    }

    return {
      store,
      el: id => makeEl(id),
      getClipboardWrites: () => clipboardWrites,
      setNow: iso => { currentNow = new Date(iso); },
      setThrowGetKey: k => { throwGetKey = k; },
      setThrowSetKey: k => { throwSetKey = k; },
      setThrowRemove: v => { throwRemove = v; },
      setThrowRemoveKey: k => { throwRemoveKey = k; }
    };
  }

  // 1. Codex R1 P1-01: Initial opt-in QuotaExceededError on LANG_KEY + fail-fast removeItem(STORAGE_V2_KEY) fail
  // -> OPTIN_KEY & OPTIN_GEN_KEY MUST stay intact (ownership preserved), rollbackFail banner & toastClearFailed shown -> retry deletes all 3 keys!
  {
    const h = bootApp({ failSetOnKey: 'be-maximumfactuur.language', failRemoveOnKey: 'be-maximumfactuur.state.v2' });
    h.el('saveLocalBtn').click();
    assert.equal(h.store.size, 3);
    assert.ok(h.store.has('be-maximumfactuur.storageOptInGen'), 'Fail-fast rollback must preserve OPTIN_GEN_KEY when data key delete fails');
    assert.ok(h.store.has('be-maximumfactuur.state.v2'));
    assert.equal(h.el('storageBanner').hidden, false);
    assert.equal(h.el('storageBannerText').textContent, messages.nl.storageRollbackFailMsg);
    assert.equal(h.el('toastText').textContent, messages.nl.toastClearFailed);
    h.setThrowRemoveKey(null);
    h.el('recoverStorageBtn').click();
    assert.equal(h.store.size, 0);
    assert.equal(h.el('storageBanner').hidden, true);
    assert.equal(h.el('toastText').textContent, messages.nl.toastSavedClear);
  }

  // 2. Opt-out removeItem() fail -> shows toastClearFailed, retains ownership -> retry Clear Saved succeeds
  {
    const h = bootApp();
    h.el('saveLocalBtn').click();
    assert.equal(h.store.size, 4);
    h.setThrowRemove(true);
    h.el('saveLocalBtn').click();
    assert.equal(h.store.size, 4);
    assert.equal(h.el('toastText').textContent, messages.nl.toastClearFailed);
    h.setThrowRemove(false);
    h.el('clearSavedBtn').click();
    assert.equal(h.store.size, 0);
  }

  // 3. Retry save on already-owned session QuotaExceededError NEVER wipes previously saved keys
  {
    const h = bootApp();
    h.el('saveLocalBtn').click();
    assert.equal(h.store.size, 4);
    // Simulate subsequent save failure (pauses storageOptIn while keeping optInGen)
    h.setThrowSetKey('be-maximumfactuur.state.v2');
    h.el('presetTier1Btn').click();
    assert.equal(h.el('toastText').textContent, messages.nl.toastSaveFailed);
    // Retry turning saveLocalBtn ON while still hitting QuotaExceededError -> must NOT wipe the 4 saved keys!
    h.el('saveLocalBtn').click();
    assert.equal(h.store.size, 4, 'Retry QuotaExceededError on already-owned session must preserve saved keys');
    assert.equal(h.el('toastText').textContent, messages.nl.toastSaveFailed);
  }

  // 4. Invalid scenario hash on boot loads DEFAULT_STATE (never exposes saved private income)
  {
    const savedV2 = JSON.stringify({
      version: 2,
      householdNetTaxableIncomeCents: '1250000',
      socialMafScope: 'none',
      hasChronicStatus: '0',
      prior2024PersonalCopayCents: '0',
      prior2025PersonalCopayCents: '0',
      hasChildUnder19: '0',
      childChronicEligible: '0',
      childUnder19CopaysCents: '0',
      otherHouseholdCopaysCents: '42050',
      nonQualifyingSupplementsCents: '0'
    });
    const h = bootApp({
      initialStorage: {
        'be-maximumfactuur.storageOptIn': '1',
        'be-maximumfactuur.storageOptInGen': 'gen-priv-1',
        'be-maximumfactuur.state.v2': savedV2
      },
      initHash: '#bad=1'
    });
    assert.equal(h.el('income2024In').value, '38000.00', 'Invalid hash must load DEFAULT_STATE, not private saved income');
    assert.equal(h.el('heroTotalOut').textContent, '—');
  }

  // 5. Cross-year 2027-01-01 Brussels time -> saveLocalBtn turning ON writes 0 keys & retracts outputs
  {
    const h = bootApp({ nowIso: '2026-12-31T22:59:59Z' });
    assert.equal(h.el('heroTotalOut').textContent, '€\u00a01.219,00');
    h.setNow('2026-12-31T23:00:05Z'); // 2027-01-01 00:00:05 CET in Europe/Brussels
    h.el('saveLocalBtn').click();
    assert.equal(h.store.size, 0);
    assert.equal(h.el('heroTotalOut').textContent, '—');
  }

  // 6. Corrupt storage boot -> Clear Saved recovers and re-renders live outputs
  {
    const h = bootApp({
      initialStorage: {
        'be-maximumfactuur.storageOptIn': '1',
        'be-maximumfactuur.storageOptInGen': 'gen-corrupt-1',
        'be-maximumfactuur.state.v2': '{bad-json'
      }
    });
    assert.equal(h.el('heroTotalOut').textContent, '—');
    h.el('clearSavedBtn').click();
    assert.equal(h.store.size, 0);
    assert.equal(h.el('heroTotalOut').textContent, '€\u00a01.219,00');
  }

  // 7. navigator.share() AbortError returns silently with zero clipboard fallback
  {
    const abortErr = new Error('User cancelled');
    abortErr.name = 'AbortError';
    const h = bootApp({ shareFn: async () => { throw abortErr; } });
    h.el('shareBtn').click();
    await new Promise(r => setTimeout(r, 10));
    assert.equal(h.getClipboardWrites(), 0, 'AbortError must not trigger clipboard fallback');
    assert.equal(h.el('toastText').textContent, '', 'AbortError must not show toast');
  }

  // 8. Codex R1 P1-02: Direct opt-out (saveLocalBtn) while in storageCorruptError clears corrupt state & re-renders live outputs
  {
    const h = bootApp({
      initialStorage: {
        'be-maximumfactuur.storageOptIn': '1',
        'be-maximumfactuur.storageOptInGen': 'gen-corrupt-optout',
        'be-maximumfactuur.state.v2': '{bad-json'
      }
    });
    assert.equal(h.el('heroTotalOut').textContent, '—');
    assert.equal(h.el('storageBanner').hidden, false);
    h.el('saveLocalBtn').click();
    assert.equal(h.store.size, 0);
    assert.equal(h.el('storageBanner').hidden, true);
    assert.equal(h.el('heroTotalOut').textContent, '€\u00a01.219,00', 'Direct opt-out from corrupt state must restore live outputs');
  }

  // 9. Codex R1 P1-03a: recoverStorageBtn when getItem(OPTIN_GEN_KEY) throws keeps corrupt state & banner (never falsely restores outputs)
  {
    const h = bootApp({
      initialStorage: {
        'be-maximumfactuur.storageOptIn': '1',
        'be-maximumfactuur.storageOptInGen': 'gen-corrupt-readfail',
        'be-maximumfactuur.state.v2': '{bad-json'
      }
    });
    assert.equal(h.el('heroTotalOut').textContent, '—');
    h.setThrowGetKey('be-maximumfactuur.storageOptInGen');
    h.el('recoverStorageBtn').click();
    assert.equal(h.store.size, 3, 'Read failure must not delete or dismiss corrupt storage');
    assert.equal(h.el('storageBanner').hidden, false);
    assert.equal(h.el('heroTotalOut').textContent, '—', 'Read failure must keep outputs retracted');
    assert.equal(h.el('toastText').textContent, messages.nl.toastClearFailed);
  }

  // 10. Codex R1 P1-03b: Boot when OPTIN_KEY='1' but getItem(OPTIN_GEN_KEY) throws -> storageOptIn=false & corrupt banner
  {
    const h = bootApp({
      initialStorage: {
        'be-maximumfactuur.storageOptIn': '1',
        'be-maximumfactuur.storageOptInGen': 'gen-boot-readfail',
        'be-maximumfactuur.state.v2': '{}'
      },
      failGetOnKey: 'be-maximumfactuur.storageOptInGen'
    });
    assert.equal(h.el('saveLocalBtn').getAttribute('aria-pressed'), 'false', 'Boot gen read error must not show storage enabled');
    assert.equal(h.el('storageBanner').hidden, false);
    assert.equal(h.el('heroTotalOut').textContent, '—');
  }

  // 11. Codex R1 P2-01: UI decimal comma accepted unambiguously ('516,92'), while grouped thousands ('38,000') remain rejected
  {
    const h = bootApp();
    h.el('income2024In').dispatchInput('12500,50');
    assert.equal(h.el('heroTotalOut').textContent, '€\u00a0270,60', 'Belgian decimal comma 12500,50 must parse cleanly into Tier 1');
    h.el('income2024In').dispatchInput('38,000');
    assert.equal(h.el('heroTotalOut').textContent, '—', 'Grouped thousands 38,000 must still be rejected');
  }

  // 12. Codex R2 P1-01: Reloading after failed initial opt-in rollback MUST NOT auto-resume as saved;
  // OPTIN_KEY stays 'pending', reload shows aria-pressed='false' + rollbackFail banner, and Clear Saved deletes all leftover keys!
  {
    const h1 = bootApp({ failSetOnKey: 'be-maximumfactuur.language', failRemoveOnKey: 'be-maximumfactuur.state.v2' });
    h1.el('saveLocalBtn').click();
    assert.equal(h1.store.get('be-maximumfactuur.storageOptIn'), 'pending', 'Failed initial opt-in must leave OPTIN_KEY as pending, not 1');
    assert.equal(h1.store.size, 3);

    // Simulate full page reload with the leftover storage snapshot
    const snapshot = Object.fromEntries(h1.store.entries());
    const h2 = bootApp({ initialStorage: snapshot });
    assert.equal(h2.el('saveLocalBtn').getAttribute('aria-pressed'), 'false', 'Reload after failed rollback must NOT auto-resume as saved');
    assert.equal(h2.el('storageBanner').hidden, false, 'Reload after failed rollback must keep rollbackFail banner visible');
    assert.equal(h2.el('storageBannerText').textContent, messages.nl.storageRollbackFailMsg);
    h2.el('clearSavedBtn').click();
    assert.equal(h2.store.size, 0, 'Clear Saved after reload must delete all 3 leftover keys');
    assert.equal(h2.el('storageBanner').hidden, true);
    assert.equal(h2.el('toastText').textContent, messages.nl.toastSavedClear);
  }
});
