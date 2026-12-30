'use strict';

// Single-source-of-truth adapter delegating all Belgium 2026 Maximumfactuur (MAF) /
// Maximum à facturer (MàF) exact BigInt integer-cent calculations to calculator-kit v1.1.0
// + calc-descriptor.js (ZIV-wet Art. 37sexies–37vicies, INAMI Circ. V.I. 2025/380 – 3998/73).
const BeMaximumfactuurCalc = (() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const DESCRIPTOR = isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!CK || !DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);
const BE_2026 = DESCRIPTOR.params.be2026;

const LAW_META = Object.freeze({
  region: 'BE',
  jurisdiction: DESCRIPTOR.LAW_META.jurisdiction,
  taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  effectiveTo: DESCRIPTOR.LAW_META.effectiveTo,
  reviewDue: DESCRIPTOR.LAW_META.reviewDue,
  timeZone: DESCRIPTOR.LAW_META.timeZone,
  authority: DESCRIPTOR.LAW_META.authority,
  officialUrl: DESCRIPTOR.LAW_META.officialUrl
});

function getBrusselsTodayIso(now = new Date()) {
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
    throw new TypeError('getBrusselsTodayIso requires a valid Date');
  }
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: LAW_META.timeZone || 'Europe/Brussels',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(now).map(p => [p.type, p.value])
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function isLawReviewDue(now = new Date()) {
  const iso = getBrusselsTodayIso(now);
  return Number(iso.replaceAll('-', '')) >= Number(LAW_META.reviewDue.replaceAll('-', ''));
}

const TIER_CAPS_2026_CENTS = Object.freeze([
  Number(BE_2026.tier1CapCents),
  Number(BE_2026.tier2CapCents),
  Number(BE_2026.tier3CapCents),
  Number(BE_2026.tier4CapCents),
  Number(BE_2026.tier5CapCents),
  Number(BE_2026.tier6CapCents)
]);
const SOCIAL_MAF_CAP_CENTS = Number(BE_2026.socialMafCapCents); // 54855 (€548.55)
const CHILD_UNDER19_CAP_CENTS = Number(BE_2026.childUnder19CapCents); // 79235 (€792.35)
const CHRONIC_REDUCTION_CENTS = Number(BE_2026.chronicReductionCents); // 12190 (€121.90)
const PRIOR_2024_THRESHOLD_CENTS = Number(BE_2026.prior2024ThresholdCents); // 51692 (€516.92)
const PRIOR_2025_THRESHOLD_CENTS = Number(BE_2026.prior2025ThresholdCents); // 52727 (€527.27)
const MAX_INCOME_CENTS = Number(BE_2026.maxIncomeCents); // 200000000 (€2,000,000.00)

const VALID_SOCIAL_SCOPES = Object.freeze(['none', 'all_members', 'mixed_excluded']);
const VALID_BOOL_FLAGS = Object.freeze(['0', '1']);

const DEFAULT_STATE = Object.freeze({
  householdNetTaxableIncomeCents: 3800000,
  socialMafScope: 'none',
  hasChronicStatus: '0',
  prior2024PersonalCopayCents: 0,
  prior2025PersonalCopayCents: 0,
  hasChildUnder19: '0',
  childChronicEligible: '0',
  childUnder19CopaysCents: 0,
  otherHouseholdCopaysCents: 95000,
  nonQualifyingSupplementsCents: 0
});

const SCENARIO_PRESETS = Object.freeze({
  standardTier4: Object.freeze({ ...DEFAULT_STATE }),
  lowestIncomeTier1: Object.freeze({
    ...DEFAULT_STATE,
    householdNetTaxableIncomeCents: 1250000,
    prior2024PersonalCopayCents: 20000,
    prior2025PersonalCopayCents: 30000,
    otherHouseholdCopaysCents: 42050
  }),
  socialMafChronic: Object.freeze({
    ...DEFAULT_STATE,
    householdNetTaxableIncomeCents: 3800000,
    socialMafScope: 'all_members',
    hasChronicStatus: '1',
    otherHouseholdCopaysCents: 60000,
    nonQualifyingSupplementsCents: 25000
  }),
  highIncomeChildUnder19: Object.freeze({
    ...DEFAULT_STATE,
    householdNetTaxableIncomeCents: 7800000,
    hasChildUnder19: '1',
    childUnder19CopaysCents: 105000,
    otherHouseholdCopaysCents: 40000
  })
});

const RUNTIME_STATE_ALLOWED_KEYS = Object.freeze(Object.keys(DEFAULT_STATE));
const RUNTIME_STATE_KEY_SET = new Set(RUNTIME_STATE_ALLOWED_KEYS);

const MONEY_FIELDS = Object.freeze([
  { eurKey: 'householdNetTaxableIncomeEur', centsKey: 'householdNetTaxableIncomeCents', max: 200000000 },
  { eurKey: 'prior2024PersonalCopayEur', centsKey: 'prior2024PersonalCopayCents', max: 10000000 },
  { eurKey: 'prior2025PersonalCopayEur', centsKey: 'prior2025PersonalCopayCents', max: 10000000 },
  { eurKey: 'childUnder19CopaysEur', centsKey: 'childUnder19CopaysCents', max: 10000000 },
  { eurKey: 'otherHouseholdCopaysEur', centsKey: 'otherHouseholdCopaysCents', max: 10000000 },
  { eurKey: 'nonQualifyingSupplementsEur', centsKey: 'nonQualifyingSupplementsCents', max: 10000000 }
]);

const RUNTIME_DRAFT_ALLOWED_KEYS = Object.freeze(MONEY_FIELDS.map(f => f.eurKey));
const RUNTIME_DRAFT_KEY_SET = new Set(RUNTIME_DRAFT_ALLOWED_KEYS);

const COMPUTE_INPUT_KEY_SET = new Set([
  ...RUNTIME_STATE_ALLOWED_KEYS,
  ...MONEY_FIELDS.map(f => f.eurKey),
  'evaluationDate'
]);

function formatCentsForInput(cents) {
  const n = typeof cents === 'bigint' ? Number(cents) : Number(cents);
  if (!Number.isSafeInteger(n) || n < 0) return '0.00';
  const whole = Math.floor(n / 100);
  const frac = String(n % 100).padStart(2, '0');
  return `${whole}.${frac}`;
}

function fmtEurCents(cents, lang = 'nl') {
  const bi = typeof cents === 'bigint' ? cents : BigInt(Math.round(Number(cents || 0)));
  const neg = bi < 0n;
  const abs = neg ? -bi : bi;
  const whole = (abs / 100n).toString();
  const frac = (abs % 100n).toString().padStart(2, '0');
  const sep = lang === 'fr' ? '\u00a0' : '.';
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  const sign = neg ? '−' : '';
  return lang === 'fr' ? `${sign}${grouped},${frac}\u00a0€` : `${sign}€\u00a0${grouped},${frac}`;
}

function fmtEur(cents, lang = 'nl') {
  return fmtEurCents(cents, lang);
}

function parseEurCentsStrict(raw, maxCents = MAX_INCOME_CENTS) {
  if (typeof raw !== 'string') return { ok: false, cents: null, reason: 'not-string' };
  const trimmed = raw.trim();
  if (!trimmed) return { ok: false, cents: null, reason: 'empty' };
  if (trimmed.startsWith('-')) return { ok: false, cents: null, reason: 'negative-not-allowed' };
  if (!/^\d+(?:\.\d{1,2})?$/.test(trimmed)) {
    return { ok: false, cents: null, reason: 'invalid-format' };
  }
  const parsed = CK.parseStrictInputNumber(trimmed, {
    digits: 2,
    decimal: '.',
    group: ',',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: 0n,
    max: BigInt(maxCents)
  });
  if (parsed.status !== 'ok') return { ok: false, cents: null, reason: parsed.reason || 'out-of-range' };
  return { ok: true, cents: Number(parsed.value), reason: null };
}

function checkPlainKeysOnly(obj, allowedSet) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    return { ok: false, errorField: null, reason: 'invalid-input-object' };
  }
  if (Object.getOwnPropertySymbols(obj).length > 0) {
    return { ok: false, errorField: null, reason: 'symbol-key-not-allowed' };
  }
  for (const k of Object.getOwnPropertyNames(obj)) {
    const desc = Object.getOwnPropertyDescriptor(obj, k);
    if (!desc || !desc.enumerable) {
      return { ok: false, errorField: k, reason: 'non-enumerable-key' };
    }
    if (!allowedSet.has(k)) {
      return { ok: false, errorField: k, reason: 'unknown-field' };
    }
    if (obj[k] === undefined) {
      return { ok: false, errorField: k, reason: 'undefined-field' };
    }
  }
  return { ok: true, errorField: null, reason: null };
}

function rejectResult(reason, errorField = null) {
  return {
    ok: false,
    actionsAllowed: false,
    reason,
    errorField,
    ruleSetId: null
  };
}

function validateCrossField(s) {
  if (s.socialMafScope === 'mixed_excluded') {
    return rejectResult('mixed-social-maf-unsupported', 'socialMafScope');
  }
  if (s.childUnder19CopaysCents > 0 && s.hasChildUnder19 !== '1') {
    return rejectResult('child-copay-requires-child', 'childUnder19CopaysEur');
  }
  if (s.childChronicEligible === '1' && s.hasChildUnder19 !== '1') {
    return rejectResult('child-chronic-requires-child', 'childChronicEligible');
  }
  return null;
}

function computeBeMaximumfactuur(rawInput = {}, options = {}) {
  const keyCheck = checkPlainKeysOnly(rawInput, COMPUTE_INPUT_KEY_SET);
  if (!keyCheck.ok) return rejectResult(keyCheck.reason, keyCheck.errorField);

  if (options && typeof options !== 'object') {
    return rejectResult('invalid-options', null);
  }
  if (Object.prototype.hasOwnProperty.call(rawInput, 'evaluationDate') && options && options.evaluationDate !== undefined) {
    if (rawInput.evaluationDate !== options.evaluationDate) {
      return rejectResult('conflicting-evaluation-date', 'evaluationDate');
    }
  }
  const evalDate = options?.evaluationDate ?? rawInput.evaluationDate ?? getBrusselsTodayIso();
  if (typeof evalDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(evalDate)) {
    return rejectResult('invalid-evaluation-date', 'evaluationDate');
  }

  const s = { ...DEFAULT_STATE };

  for (const [k, valid] of [
    ['socialMafScope', VALID_SOCIAL_SCOPES],
    ['hasChronicStatus', VALID_BOOL_FLAGS],
    ['hasChildUnder19', VALID_BOOL_FLAGS],
    ['childChronicEligible', VALID_BOOL_FLAGS]
  ]) {
    if (Object.prototype.hasOwnProperty.call(rawInput, k)) {
      const v = rawInput[k];
      if (typeof v !== 'string' || !valid.includes(v)) {
        return rejectResult('invalid-enum', k);
      }
      s[k] = v;
    }
  }

  for (const { eurKey, centsKey, max } of MONEY_FIELDS) {
    const hasEur = Object.prototype.hasOwnProperty.call(rawInput, eurKey);
    const hasCents = Object.prototype.hasOwnProperty.call(rawInput, centsKey);
    if (hasEur && hasCents) {
      return rejectResult('conflicting-eur-and-cents', eurKey);
    }
    if (hasEur) {
      const p = parseEurCentsStrict(rawInput[eurKey], max);
      if (!p.ok) return rejectResult(p.reason, eurKey);
      s[centsKey] = p.cents;
    } else if (hasCents) {
      const v = rawInput[centsKey];
      if (typeof v !== 'number' || !Number.isSafeInteger(v) || v < 0 || v > max) {
        return rejectResult('invalid-cents', centsKey);
      }
      s[centsKey] = v;
    }
  }

  const crossErr = validateCrossField(s);
  if (crossErr) return crossErr;

  const kitInputs = {
    householdNetTaxableIncomeEur: formatCentsForInput(s.householdNetTaxableIncomeCents),
    socialMafScope: s.socialMafScope,
    hasChronicStatus: s.hasChronicStatus,
    prior2024PersonalCopayEur: formatCentsForInput(s.prior2024PersonalCopayCents),
    prior2025PersonalCopayEur: formatCentsForInput(s.prior2025PersonalCopayCents),
    hasChildUnder19: s.hasChildUnder19,
    childChronicEligible: s.childChronicEligible,
    childUnder19CopaysEur: formatCentsForInput(s.childUnder19CopaysCents),
    otherHouseholdCopaysEur: formatCentsForInput(s.otherHouseholdCopaysCents),
    nonQualifyingSupplementsEur: formatCentsForInput(s.nonQualifyingSupplementsCents)
  };

  const res = kitEngine.evaluate(kitInputs, { evaluationDate: evalDate });
  if (!res.actionsAllowed || !res.snapshot) {
    return rejectResult(res.reason || 'engine-retracted', res.errorField || null);
  }

  const out = res.snapshot.outputs;
  const toNum = v => (typeof v === 'bigint' ? Number(v) : v);

  const isSocialMafActive = Boolean(out.isSocialMafActive);
  const isTier1OverrideActive = Boolean(out.isTier1OverrideActive);
  const activeHouseholdRegime = isTier1OverrideActive
    ? 'inkomens-maf-tier1-overrides-social'
    : (isSocialMafActive ? 'sociale-maf' : 'inkomens-maf');

  return {
    ok: true,
    actionsAllowed: true,
    reason: null,
    errorField: null,
    ruleSetId: res.snapshot.ruleSetId,
    evaluationDate: evalDate,
    state: s,
    activeHouseholdRegime,
    incomeTier: toNum(out.incomeTier),
    incomeMafCapCents: toNum(out.incomeMafCapCents),
    householdBaseCapCents: toNum(out.householdBaseCapCents),
    isSocialMafActive,
    isTier1OverrideActive,
    priorTwoYearChronicMet: Boolean(out.priorTwoYearChronicMet),
    householdChronicEligible: Boolean(out.householdChronicEligible),
    householdChronicReductionCents: toNum(out.householdChronicReductionCents),
    householdFinalCapCents: toNum(out.householdFinalCapCents),
    childIndividualCapCents: toNum(out.childIndividualCapCents),
    childExcessCents: toNum(out.childExcessCents),
    childCapReached: Boolean(out.childCapReached),
    householdCounterAfterChildCapCents: toNum(out.householdCounterAfterChildCapCents),
    householdExcessCents: toNum(out.householdExcessCents),
    householdCapReached: Boolean(out.householdCapReached),
    remainingToHouseholdCapCents: toNum(out.remainingToHouseholdCapCents),
    totalQualifyingCopaysCents: toNum(out.totalQualifyingCopaysCents),
    totalMafRefundCents: toNum(out.totalMafRefundCents),
    anyCapReached: Boolean(out.anyCapReached),
    netQualifyingOutOfPocketCents: toNum(out.netQualifyingOutOfPocketCents),
    nonQualifyingSupplementsCents: toNum(out.nonQualifyingSupplementsCents),
    totalOutOfPocketInclSupplementsCents: toNum(out.totalOutOfPocketInclSupplementsCents)
  };
}

function evaluateRuntimeWithDrafts(stateObj, draftsObj = {}, options = {}) {
  const stCheck = checkPlainKeysOnly(stateObj, RUNTIME_STATE_KEY_SET);
  if (!stCheck.ok) return rejectResult(stCheck.reason, stCheck.errorField);
  const drCheck = checkPlainKeysOnly(draftsObj, RUNTIME_DRAFT_KEY_SET);
  if (!drCheck.ok) return rejectResult(drCheck.reason, drCheck.errorField);

  if (Object.keys(draftsObj).length > 0) {
    const firstKey = Object.keys(draftsObj)[0];
    return rejectResult('invalid-draft', firstKey);
  }
  const evalDate = options?.evaluationDate ?? getBrusselsTodayIso();
  return computeBeMaximumfactuur(stateObj, { evaluationDate: evalDate });
}

function normalizeStateRuntime(candidate) {
  const r = computeBeMaximumfactuur(candidate, { evaluationDate: '2026-06-15' });
  return r.ok ? { ...r.state } : { ...DEFAULT_STATE };
}

function encodeScenarioHash(s) {
  const p = new URLSearchParams();
  p.set('inc', formatCentsForInput(s.householdNetTaxableIncomeCents));
  p.set('sm', s.socialMafScope);
  p.set('cs', s.hasChronicStatus);
  p.set('p24', formatCentsForInput(s.prior2024PersonalCopayCents));
  p.set('p25', formatCentsForInput(s.prior2025PersonalCopayCents));
  p.set('ch', s.hasChildUnder19);
  p.set('cc', s.childChronicEligible);
  p.set('c19', formatCentsForInput(s.childUnder19CopaysCents));
  p.set('oth', formatCentsForInput(s.otherHouseholdCopaysCents));
  p.set('sup', formatCentsForInput(s.nonQualifyingSupplementsCents));
  return '#' + p.toString();
}

const HASH_KEY_MAP = Object.freeze({
  inc: 'householdNetTaxableIncomeEur',
  sm: 'socialMafScope',
  cs: 'hasChronicStatus',
  p24: 'prior2024PersonalCopayEur',
  p25: 'prior2025PersonalCopayEur',
  ch: 'hasChildUnder19',
  cc: 'childChronicEligible',
  c19: 'childUnder19CopaysEur',
  oth: 'otherHouseholdCopaysEur',
  sup: 'nonQualifyingSupplementsEur'
});

function parseScenarioHashStatus(hashStr) {
  if (!hashStr || hashStr === '#') return { status: 'empty', state: null, reason: null };
  const raw = hashStr.startsWith('#') ? hashStr.slice(1) : hashStr;
  if (!raw.trim()) return { status: 'empty', state: null, reason: null };
  const params = new URLSearchParams(raw);
  const input = {};
  const seen = new Set();
  for (const [k, v] of params.entries()) {
    if (!Object.prototype.hasOwnProperty.call(HASH_KEY_MAP, k) || seen.has(k)) {
      return { status: 'invalid', state: null, reason: 'unknown-or-duplicate-hash-param' };
    }
    seen.add(k);
    input[HASH_KEY_MAP[k]] = v;
  }
  const check = computeBeMaximumfactuur(input, { evaluationDate: '2026-06-15' });
  if (!check.ok) {
    return { status: 'invalid', state: null, reason: check.reason || 'invalid-hash' };
  }
  return { status: 'valid', state: check.state, reason: null };
}

function parseScenarioHash(hashStr) {
  const r = parseScenarioHashStatus(hashStr);
  return r.status === 'valid' ? r.state : null;
}

const api = Object.freeze({
  LAW_META,
  getBrusselsTodayIso,
  isLawReviewDue,
  TIER_CAPS_2026_CENTS,
  SOCIAL_MAF_CAP_CENTS,
  CHILD_UNDER19_CAP_CENTS,
  CHRONIC_REDUCTION_CENTS,
  PRIOR_2024_THRESHOLD_CENTS,
  PRIOR_2025_THRESHOLD_CENTS,
  MAX_INCOME_CENTS,
  VALID_SOCIAL_SCOPES,
  VALID_BOOL_FLAGS,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  fmtEur,
  fmtEurCents,
  formatCentsForInput,
  parseEurCentsStrict,
  normalizeStateRuntime,
  encodeScenarioHash,
  parseScenarioHash,
  parseScenarioHashStatus,
  computeBeMaximumfactuur,
  evaluateRuntimeWithDrafts
});

if (isNodeCjs) {
  module.exports = api;
}
return api;
})();
