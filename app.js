'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const calcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof BeMaximumfactuurCalc !== 'undefined' ? BeMaximumfactuurCalc : null);
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);

if (!calcMod || !CK) {
  throw new Error('BeMaximumfactuurCalc (calc.js) and CalculatorKit (calc-kit.js) must be loaded before app.js');
}

const {
  LAW_META,
  getBrusselsTodayIso,
  isLawReviewDue,
  VALID_SOCIAL_SCOPES,
  VALID_BOOL_FLAGS,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  fmtEurCents,
  formatCentsForInput,
  parseEurCentsStrict,
  encodeScenarioHash,
  parseScenarioHashStatus,
  computeBeMaximumfactuur,
  evaluateRuntimeWithDrafts
} = calcMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);

  const OPTIN_KEY = 'be-maximumfactuur.storageOptIn';
  const OPTIN_GEN_KEY = 'be-maximumfactuur.storageOptInGen';
  const STORAGE_V2_KEY = 'be-maximumfactuur.state.v2';
  const STORAGE_V1_KEY = 'be-maximumfactuur.state.v1';
  const STORAGE_MIRROR_KEY = 'be-maximumfactuur.state.v2.mirror';
  const LANG_KEY = 'be-maximumfactuur.language';

  const DERIVED_OUTPUT_IDS = Object.freeze([
    'heroTotalOut', 'heroSubOut',
    'barCapVal', 'barCopayVal', 'barRefundVal', 'barRemainVal',
    'capOut', 'capSub',
    'copayOut', 'copaySub',
    'refundOut', 'refundSub',
    'remainOut', 'remainSub',
    'rowTierOut', 'rowBaseCapOut', 'rowChronicOut', 'rowChildOut', 'rowSuppOut',
    'traceRuleVal'
  ]);

  const stateSchema = CK.createStrictStateSchema({
    householdNetTaxableIncomeCents: { type: 'int', min: 0, max: 200000000, default: DEFAULT_STATE.householdNetTaxableIncomeCents, v2String: true },
    socialMafScope: { type: 'enum', options: [...VALID_SOCIAL_SCOPES], default: DEFAULT_STATE.socialMafScope },
    hasChronicStatus: { type: 'enum', options: [...VALID_BOOL_FLAGS], default: DEFAULT_STATE.hasChronicStatus },
    prior2024PersonalCopayCents: { type: 'int', min: 0, max: 10000000, default: DEFAULT_STATE.prior2024PersonalCopayCents, v2String: true },
    prior2025PersonalCopayCents: { type: 'int', min: 0, max: 10000000, default: DEFAULT_STATE.prior2025PersonalCopayCents, v2String: true },
    hasChildUnder19: { type: 'enum', options: [...VALID_BOOL_FLAGS], default: DEFAULT_STATE.hasChildUnder19 },
    childChronicEligible: { type: 'enum', options: [...VALID_BOOL_FLAGS], default: DEFAULT_STATE.childChronicEligible },
    childUnder19CopaysCents: { type: 'int', min: 0, max: 10000000, default: DEFAULT_STATE.childUnder19CopaysCents, v2String: true },
    otherHouseholdCopaysCents: { type: 'int', min: 0, max: 10000000, default: DEFAULT_STATE.otherHouseholdCopaysCents, v2String: true },
    nonQualifyingSupplementsCents: { type: 'int', min: 0, max: 10000000, default: DEFAULT_STATE.nonQualifyingSupplementsCents, v2String: true }
  });

  let currentLang = typeof detectLanguage === 'function'
    ? detectLanguage(typeof navigator !== 'undefined' ? (navigator.languages || [navigator.language]) : ['nl'])
    : 'nl';
  let storageOptIn = false;
  let optInGen = null;
  let storageCorruptError = false;
  let corruptSeenGen = null;
  let storageBannerMode = 'none';
  let shareIncludeScenario = false;
  let state = { ...DEFAULT_STATE };
  let drafts = {};
  let editingDomId = null;
  let activeHashError = null;
  let lastValidResult = null;
  let toastUndoSnapshot = null;
  let toastTimer = null;

  function t(key) {
    const dict = (typeof messages !== 'undefined' && (messages[currentLang] || messages.nl)) || {};
    return dict[key] ?? key;
  }

  function applyLocaleTexts() {
    document.documentElement.lang = currentLang;
    for (const node of document.querySelectorAll('[data-text]')) {
      const k = node.getAttribute('data-text');
      if (k) node.textContent = t(k);
    }
    for (const node of document.querySelectorAll('[data-aria-label]')) {
      const k = node.getAttribute('data-aria-label');
      if (k) node.setAttribute('aria-label', t(k));
    }
    if (storageBannerMode !== 'none') updateStorageBanner(storageBannerMode);
  }

  // Guardrail #3: safeGetStorageItem(key) returning { ok, value }
  function safeGetStorageItem(key) {
    try {
      return { ok: true, value: localStorage.getItem(key) };
    } catch {
      return { ok: false, value: null };
    }
  }

  function newGenToken() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      const b = new Uint8Array(16);
      crypto.getRandomValues(b);
      b[6] = (b[6] & 0x0f) | 0x40;
      b[8] = (b[8] & 0x3f) | 0x80;
      const hex = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
      return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    }
    return '00000000-0000-4000-8000-000000000000';
  }

  function updateStorageBanner(mode) {
    storageBannerMode = mode;
    const banner = el('storageBanner');
    const txt = el('storageBannerText');
    const btn = el('recoverStorageBtn');
    if (!banner) return;
    if (mode === 'none') {
      banner.hidden = true;
      return;
    }
    if (mode === 'corrupt') {
      if (txt) txt.textContent = t('storageRecoveryMsg');
      if (btn) btn.textContent = t('storageRecoverBtn');
      banner.hidden = false;
    } else if (mode === 'rollbackFail') {
      if (txt) txt.textContent = t('storageRollbackFailMsg');
      if (btn) btn.textContent = t('storageRecoverBtn');
      banner.hidden = false;
    } else if (mode === 'conflict') {
      if (txt) txt.textContent = t('storageConflictMsg');
      if (btn) btn.textContent = t('storageDismissBtn');
      banner.hidden = false;
    }
  }

  // Guardrail #4 & Codex R1 P1-01: Fail-fast clearAllAppStorage — delete data keys FIRST;
  // if ANY data key fails removeItem(), return false immediately WITHOUT deleting OPTIN_KEY / OPTIN_GEN_KEY
  // so ownership remains provable for retry via Clear Saved. NEVER deletes .state.v2.lock.
  function clearAllAppStorage() {
    for (const k of [STORAGE_V2_KEY, STORAGE_V1_KEY, STORAGE_MIRROR_KEY, LANG_KEY]) {
      try {
        localStorage.removeItem(k);
      } catch {
        return false;
      }
    }
    let ok = true;
    for (const k of [OPTIN_KEY, OPTIN_GEN_KEY]) {
      try {
        localStorage.removeItem(k);
      } catch {
        ok = false;
      }
    }
    return ok;
  }

  function createGatedAdapter(ctrlGen) {
    return {
      writeV2(v2Obj) {
        if (!ctrlGen) return { ok: false, reason: 'no-gen' };
        const liveOptRes = safeGetStorageItem(OPTIN_KEY);
        const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
        if (!liveOptRes.ok || !liveGenRes.ok) {
          return { ok: false, reason: 'storage-read-error' };
        }
        if (liveOptRes.value !== '1' || liveGenRes.value !== ctrlGen) {
          return { ok: false, reason: 'stale-gen' };
        }
        try {
          localStorage.setItem(STORAGE_V2_KEY, JSON.stringify(v2Obj));
          return { ok: true, reason: null };
        } catch (err) {
          return { ok: false, reason: 'quota-error', err };
        }
      }
    };
  }

  let historyStack = null;

  function syncUndoButtons() {
    if (!historyStack) return;
    if (el('undoStepBtn')) el('undoStepBtn').disabled = !historyStack.canUndo();
    if (el('redoStepBtn')) el('redoStepBtn').disabled = !historyStack.canRedo();
  }

  function clearAllHistory(cleanState = state) {
    toastUndoSnapshot = null;
    if (el('undoBtn')) el('undoBtn').hidden = true;
    if (historyStack) historyStack.clear({ state: { ...cleanState }, drafts: {} });
    syncUndoButtons();
  }

  function handleCrossTabRevoke() {
    storageOptIn = false;
    optInGen = null;
    if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
    clearAllHistory(state);
    updateStorageBanner('conflict');
  }

  // Guardrail #6: Subsequent save QuotaExceededError keeps optInGen intact, pauses storageOptIn, shows visible toastSaveFailed
  function saveStateIfOptIn() {
    if (!storageOptIn || !optInGen || !lastValidResult || !lastValidResult.ok || activeHashError || storageCorruptError || Object.keys(drafts).length > 0) return true;
    const adapter = createGatedAdapter(optInGen);
    const res = adapter.writeV2(stateSchema.runtimeToV2(state));
    if (!res.ok && res.reason === 'stale-gen') {
      handleCrossTabRevoke();
      return false;
    }
    if (!res.ok) {
      storageOptIn = false;
      if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
      showToast(t('toastSaveFailed'));
      return false;
    }
    return true;
  }

  function loadInitialStorageAndHash() {
    const optRes = safeGetStorageItem(OPTIN_KEY);
    if (!optRes.ok) {
      storageCorruptError = true;
      corruptSeenGen = null;
      updateStorageBanner('corrupt');
    } else if (optRes.value === 'pending') {
      // Codex R2 P1-01: Uncommitted 2-phase opt-in / failed rollback persisted across reload —
      // NEVER auto-resume as saved; retain optInGen for retry clearing and show rollbackFail banner!
      const genRes = safeGetStorageItem(OPTIN_GEN_KEY);
      storageOptIn = false;
      optInGen = genRes.ok ? genRes.value : null;
      updateStorageBanner('rollbackFail');
    } else if (optRes.value === '1') {
      // Guardrail #7 & Codex R1 P1-03: Capture corruptSeenGen BEFORE JSON.parse() on boot;
      // if genRes throws or is missing, NEVER show storage enabled (storageOptIn = false + corrupt banner).
      const genRes = safeGetStorageItem(OPTIN_GEN_KEY);
      if (!genRes.ok || !genRes.value) {
        storageOptIn = false;
        optInGen = null;
        storageCorruptError = true;
        corruptSeenGen = null;
        updateStorageBanner('corrupt');
      } else {
        const bootGen = genRes.value;
        storageOptIn = true;
        optInGen = bootGen;

        const langRes = safeGetStorageItem(LANG_KEY);
        if (langRes.ok && (langRes.value === 'nl' || langRes.value === 'fr')) {
          currentLang = langRes.value;
        }

        const rawRes = safeGetStorageItem(STORAGE_V2_KEY);
        if (!rawRes.ok) {
          storageCorruptError = true;
          corruptSeenGen = bootGen;
          updateStorageBanner('corrupt');
        } else if (rawRes.value !== null) {
          try {
            const parsed = JSON.parse(rawRes.value);
            if (stateSchema.isValidV2(parsed)) {
              const candidate = { ...stateSchema.v2ToRuntime(parsed) };
              if (computeBeMaximumfactuur(candidate, { evaluationDate: '2026-06-15' }).ok) {
                state = candidate;
              } else {
                storageCorruptError = true;
                corruptSeenGen = bootGen;
                updateStorageBanner('corrupt');
              }
            } else {
              storageCorruptError = true;
              corruptSeenGen = bootGen;
              updateStorageBanner('corrupt');
            }
          } catch {
            storageCorruptError = true;
            corruptSeenGen = bootGen;
            updateStorageBanner('corrupt');
          }
        }
      }
    }

    // Guardrail #7: Invalid scenario hash MUST load DEFAULT_STATE (never display private saved data)
    const initHash = parseScenarioHashStatus(location.hash);
    if (initHash.status === 'invalid') {
      activeHashError = initHash.reason || 'invalid-hash';
      state = { ...DEFAULT_STATE };
    } else if (initHash.status === 'valid' && initHash.state) {
      state = { ...initHash.state };
    }
  }

  loadInitialStorageAndHash();

  historyStack = CK.createHistoryStack({
    limit: 50,
    initial: { state: { ...state }, drafts: {} }
  });

  function showToast(msg, { withUndo = false } = {}) {
    const toast = el('toast');
    const txt = el('toastText');
    const uBtn = el('undoBtn');
    if (!toast || !txt) return;
    txt.textContent = String(msg ?? '');
    if (uBtn) uBtn.hidden = !withUndo;
    if (typeof toast.showPopover === 'function') {
      try { if (!toast.matches(':popover-open')) toast.showPopover(); } catch {}
    }
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
      if (typeof toast.hidePopover === 'function') {
        try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      }
    }, 3000);
  }

  function clearHashErrorOnUserAction() {
    if (activeHashError) {
      activeHashError = null;
      if (typeof history !== 'undefined' && typeof history.replaceState === 'function' && location.hash) {
        try { history.replaceState(history.state, '', location.pathname + location.search); } catch {}
      }
    }
  }

  const PRESET_BTN_MAP = [
    ['standardTier4', 'presetTier4Btn'],
    ['lowestIncomeTier1', 'presetTier1Btn'],
    ['socialMafChronic', 'presetSocialBtn'],
    ['highIncomeChildUnder19', 'presetChildBtn']
  ];

  function statesMatch(a, b) {
    for (const k of Object.keys(DEFAULT_STATE)) {
      if (a[k] !== b[k]) return false;
    }
    return true;
  }

  function syncControlsFromState() {
    const setSel = (id, v) => { if (el(id)) el(id).value = String(v); };
    setSel('socialMafScopeIn', state.socialMafScope);
    setSel('hasChronicStatusIn', state.hasChronicStatus);
    setSel('hasChildUnder19In', state.hasChildUnder19);
    setSel('childChronicEligibleIn', state.childChronicEligible);

    const syncMoney = (domId, draftKey, valCents) => {
      const inp = el(domId);
      if (!inp) return;
      if (editingDomId !== domId && !Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = formatCentsForInput(valCents);
      }
      inp.classList.toggle('is-invalid', Object.prototype.hasOwnProperty.call(drafts, draftKey));
    };

    syncMoney('income2024In', 'householdNetTaxableIncomeEur', state.householdNetTaxableIncomeCents);
    syncMoney('prior2024CopayIn', 'prior2024PersonalCopayEur', state.prior2024PersonalCopayCents);
    syncMoney('prior2025CopayIn', 'prior2025PersonalCopayEur', state.prior2025PersonalCopayCents);
    syncMoney('childUnder19CopaysIn', 'childUnder19CopaysEur', state.childUnder19CopaysCents);
    syncMoney('otherHouseholdCopaysIn', 'otherHouseholdCopaysEur', state.otherHouseholdCopaysCents);
    syncMoney('nonQualifyingSupplementsIn', 'nonQualifyingSupplementsEur', state.nonQualifyingSupplementsCents);

    if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', storageOptIn ? 'true' : 'false');
    if (el('shareIncludeScenarioBtn')) el('shareIncludeScenarioBtn').setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');

    const hasDraft = Object.keys(drafts).length > 0;
    for (const [presetKey, btnId] of PRESET_BTN_MAP) {
      el(btnId)?.classList.toggle('is-active', !activeHashError && !hasDraft && statesMatch(state, SCENARIO_PRESETS[presetKey]));
    }
  }

  function setRetracted(message) {
    lastValidResult = null;
    for (const id of DERIVED_OUTPUT_IDS) {
      const node = el(id);
      if (node) node.textContent = '—';
    }
    const pill = el('statusPill');
    if (pill) {
      pill.textContent = t('statusInvalid');
      pill.dataset.status = 'error';
    }
    for (const id of ['barCapFill', 'barCopayFill', 'barRefundFill', 'barRemainFill']) {
      const bar = el(id);
      if (bar) bar.style.width = '0%';
    }
    const msgEl = el('validationMsg');
    if (msgEl) {
      msgEl.textContent = message;
      msgEl.hidden = false;
    }
    if (el('policyNotice')) el('policyNotice').hidden = true;
    for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = true;
    }
  }

  function errorMessageForReason(reason) {
    switch (reason) {
      case 'mixed-social-maf-unsupported': return t('errMixedSocial');
      case 'child-copay-requires-child': return t('errChildCopayNeedsChild');
      case 'child-chronic-requires-child': return t('errChildChronicNeedsChild');
      case 'out-of-effective-window':
      case 'no-matching-rule-set': return t('errOutOfWindow');
      default: return t('errInvalidInput');
    }
  }

  function regimeLabel(res) {
    if (res.isTier1OverrideActive) {
      return currentLang === 'fr'
        ? 'Tranche 1 (prévaut sur MàF social)'
        : 'Schijf 1 (voordeliger dan Sociale MAF)';
    }
    if (res.isSocialMafActive) {
      return currentLang === 'fr' ? 'MàF social (groupe confirmé)' : 'Sociale MAF (bevestigde groep)';
    }
    return currentLang === 'fr'
      ? `MàF revenus · Tranche ${res.incomeTier}`
      : `Inkomens-MAF · Schijf ${res.incomeTier}`;
  }

  function render() {
    syncControlsFromState();

    try {
      if (el('lawReview')) el('lawReview').hidden = !isLawReviewDue(new Date());
    } catch { /* ignore */ }

    if (storageCorruptError) {
      setRetracted(t('errCorruptStorage'));
      return false;
    }
    if (activeHashError) {
      setRetracted(t('errInvalidHash'));
      return false;
    }

    // Guardrail #9: Always pass live Europe/Brussels evaluationDate
    const liveDate = getBrusselsTodayIso(new Date());
    const res = evaluateRuntimeWithDrafts(state, drafts, { evaluationDate: liveDate });
    if (!res.ok || !res.actionsAllowed) {
      setRetracted(errorMessageForReason(res.reason));
      return false;
    }

    lastValidResult = res;
    if (el('validationMsg')) el('validationMsg').hidden = true;
    for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = false;
    }

    const f = c => fmtEurCents(c, currentLang);
    const regTxt = regimeLabel(res);

    if (el('heroTotalOut')) el('heroTotalOut').textContent = f(res.householdFinalCapCents);
    if (el('heroSubOut')) {
      const chrSuffix = res.householdChronicEligible
        ? (currentLang === 'fr' ? ' · −121,90 € chronique' : ' · −€ 121,90 chronisch')
        : '';
      el('heroSubOut').textContent = `${regTxt}${chrSuffix}`;
    }

    const pill = el('statusPill');
    if (pill) {
      if (res.householdCapReached) {
        pill.textContent = t('statusReachedHousehold');
        pill.dataset.status = 'ok';
      } else if (res.childCapReached) {
        pill.textContent = t('statusReachedChildOnly');
        pill.dataset.status = 'ok';
      } else {
        pill.textContent = t('statusBelow');
        pill.dataset.status = 'info';
      }
    }

    const maxBar = Math.max(res.householdFinalCapCents, res.totalQualifyingCopaysCents, 1);
    const pct = v => `${Math.min(100, Math.round((v / maxBar) * 100))}%`;
    if (el('barCapFill')) el('barCapFill').style.width = pct(res.householdFinalCapCents);
    if (el('barCopayFill')) el('barCopayFill').style.width = pct(res.totalQualifyingCopaysCents);
    if (el('barRefundFill')) el('barRefundFill').style.width = pct(res.totalMafRefundCents);
    if (el('barRemainFill')) el('barRemainFill').style.width = pct(res.remainingToHouseholdCapCents);

    if (el('barCapVal')) el('barCapVal').textContent = f(res.householdFinalCapCents);
    if (el('barCopayVal')) el('barCopayVal').textContent = f(res.totalQualifyingCopaysCents);
    if (el('barRefundVal')) el('barRefundVal').textContent = f(res.totalMafRefundCents);
    if (el('barRemainVal')) el('barRemainVal').textContent = f(res.remainingToHouseholdCapCents);

    if (el('capOut')) el('capOut').textContent = f(res.householdFinalCapCents);
    if (el('capSub')) el('capSub').textContent = regTxt;

    if (el('copayOut')) el('copayOut').textContent = f(res.totalQualifyingCopaysCents);
    if (el('copaySub')) {
      el('copaySub').textContent = currentLang === 'fr'
        ? `Net MàF : ${f(res.netQualifyingOutOfPocketCents)}`
        : `Netto MAF: ${f(res.netQualifyingOutOfPocketCents)}`;
    }

    if (el('refundOut')) el('refundOut').textContent = f(res.totalMafRefundCents);
    if (el('refundSub')) {
      if (res.childExcessCents > 0 && res.householdExcessCents > 0) {
        el('refundSub').textContent = currentLang === 'fr'
          ? `Enfant ${f(res.childExcessCents)} + Ménage ${f(res.householdExcessCents)}`
          : `Kind ${f(res.childExcessCents)} + Gezin ${f(res.householdExcessCents)}`;
      } else if (res.childExcessCents > 0) {
        el('refundSub').textContent = currentLang === 'fr' ? 'Via MàF enfant <19' : 'Via kinder-MAF <19';
      } else {
        el('refundSub').textContent = currentLang === 'fr' ? 'Automatique via mutualité' : 'Automatisch via ziekenfonds';
      }
    }

    if (el('remainOut')) el('remainOut').textContent = f(res.remainingToHouseholdCapCents);
    if (el('remainSub')) {
      el('remainSub').textContent = currentLang === 'fr'
        ? `Compteur ménage : ${f(res.householdCounterAfterChildCapCents)}`
        : `Gezinsteller: ${f(res.householdCounterAfterChildCapCents)}`;
    }

    if (el('rowTierOut')) {
      el('rowTierOut').textContent = currentLang === 'fr'
        ? `Tranche ${res.incomeTier} (${f(state.householdNetTaxableIncomeCents)})`
        : `Schijf ${res.incomeTier} (${f(state.householdNetTaxableIncomeCents)})`;
    }
    if (el('rowBaseCapOut')) el('rowBaseCapOut').textContent = f(res.householdBaseCapCents);
    if (el('rowChronicOut')) {
      el('rowChronicOut').textContent = res.householdChronicEligible
        ? `−${f(res.householdChronicReductionCents)}`
        : f(0);
    }
    if (el('rowChildOut')) {
      if (state.hasChildUnder19 === '1') {
        el('rowChildOut').textContent = currentLang === 'fr'
          ? `${f(res.childIndividualCapCents)} (remb. ${f(res.childExcessCents)})`
          : `${f(res.childIndividualCapCents)} (terug ${f(res.childExcessCents)})`;
      } else {
        el('rowChildOut').textContent = '—';
      }
    }
    if (el('rowSuppOut')) {
      el('rowSuppOut').textContent = state.nonQualifyingSupplementsCents > 0
        ? (currentLang === 'fr'
            ? `${f(res.nonQualifyingSupplementsCents)} (total payé : ${f(res.totalOutOfPocketInclSupplementsCents)})`
            : `${f(res.nonQualifyingSupplementsCents)} (totaal betaald: ${f(res.totalOutOfPocketInclSupplementsCents)})`)
        : f(0);
    }
    if (el('traceRuleVal')) el('traceRuleVal').textContent = `${res.ruleSetId} (${liveDate})`;

    const pNotice = el('policyNotice');
    if (pNotice) {
      if (res.isTier1OverrideActive) {
        pNotice.textContent = currentLang === 'fr'
          ? 'Tranche 1 (270,60 €) est plus avantageuse que le MàF social (548,55 €) et s’applique en priorité.'
          : 'Inkomensschijf 1 (€ 270,60) is voordeliger dan de Sociale MAF (€ 548,55) en geldt met voorrang.';
        pNotice.hidden = false;
      } else if (state.nonQualifyingSupplementsCents > 0) {
        pNotice.textContent = currentLang === 'fr'
          ? 'Les suppléments d’honoraires, suppléments de chambre et médicaments cat. D ne comptent jamais dans le MàF.'
          : 'Ereloonsupplementen, kamersupplementen en niet-terugbetaalde cat. D-middelen tellen nooit mee voor de MAF.';
        pNotice.hidden = false;
      } else {
        pNotice.hidden = true;
      }
    }
    return true;
  }

  function commitState(nextState, { pushHistory = true } = {}) {
    state = { ...nextState };
    if (pushHistory && historyStack) {
      historyStack.push({ state: { ...state }, drafts: { ...drafts } });
      syncUndoButtons();
    }
    const ok = render();
    if (ok) saveStateIfOptIn();
    return ok;
  }

  const bindSelect = (domId, key, onAfter) => {
    el(domId)?.addEventListener('change', e => {
      clearHashErrorOnUserAction();
      const next = { ...state, [key]: e.target.value };
      if (typeof onAfter === 'function') onAfter(next);
      commitState(next);
    });
  };
  bindSelect('socialMafScopeIn', 'socialMafScope');
  bindSelect('hasChronicStatusIn', 'hasChronicStatus');
  bindSelect('hasChildUnder19In', 'hasChildUnder19', next => {
    if (next.hasChildUnder19 === '0') {
      next.childChronicEligible = '0';
      next.childUnder19CopaysCents = 0;
      delete drafts.childUnder19CopaysEur;
    }
  });
  bindSelect('childChronicEligibleIn', 'childChronicEligible');

  // Codex R1 P2-01: Accept unambiguous Belgian decimal comma (e.g. 516,92 -> 516.92), still rejecting grouped thousands (e.g. 38,000 or 38,000.00)
  function normalizeUiDecimalInput(raw) {
    if (typeof raw !== 'string') return raw;
    const trimmed = raw.trim();
    if (/^\d+,\d{1,2}$/.test(trimmed)) return trimmed.replace(',', '.');
    return trimmed;
  }

  const bindMoney = (domId, draftKey, centsKey, maxCents) => {
    const inp = el(domId);
    if (!inp) return;
    inp.addEventListener('focus', () => { editingDomId = domId; });
    inp.addEventListener('blur', () => {
      editingDomId = null;
      if (!Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = formatCentsForInput(state[centsKey]);
      }
    });
    inp.addEventListener('input', () => {
      clearHashErrorOnUserAction();
      const raw = inp.value;
      const parsed = parseEurCentsStrict(normalizeUiDecimalInput(raw), maxCents);
      if (parsed.ok) {
        delete drafts[draftKey];
        commitState({ ...state, [centsKey]: parsed.cents });
      } else {
        drafts[draftKey] = raw;
        render();
      }
    });
  };
  bindMoney('income2024In', 'householdNetTaxableIncomeEur', 'householdNetTaxableIncomeCents', 200000000);
  bindMoney('prior2024CopayIn', 'prior2024PersonalCopayEur', 'prior2024PersonalCopayCents', 10000000);
  bindMoney('prior2025CopayIn', 'prior2025PersonalCopayEur', 'prior2025PersonalCopayCents', 10000000);
  bindMoney('childUnder19CopaysIn', 'childUnder19CopaysEur', 'childUnder19CopaysCents', 10000000);
  bindMoney('otherHouseholdCopaysIn', 'otherHouseholdCopaysEur', 'otherHouseholdCopaysCents', 10000000);
  bindMoney('nonQualifyingSupplementsIn', 'nonQualifyingSupplementsEur', 'nonQualifyingSupplementsCents', 10000000);

  for (const [presetKey, btnId] of PRESET_BTN_MAP) {
    el(btnId)?.addEventListener('click', () => {
      clearHashErrorOnUserAction();
      drafts = {};
      editingDomId = null;
      commitState({ ...SCENARIO_PRESETS[presetKey] });
    });
  }

  // Guardrail #6: #resetBtn never overwrites toastSaveFailed with toastReset
  function performReset() {
    clearHashErrorOnUserAction();
    toastUndoSnapshot = { state: { ...state }, drafts: { ...drafts } };
    drafts = {};
    editingDomId = null;
    state = { ...DEFAULT_STATE };
    if (historyStack) {
      historyStack.push({ state: { ...state }, drafts: {} });
      syncUndoButtons();
    }
    const ok = render();
    const savedOk = ok ? saveStateIfOptIn() : true;
    if (savedOk) {
      showToast(t('toastReset'), { withUndo: true });
    }
  }
  el('resetBtn')?.addEventListener('click', performReset);
  el('errorReset')?.addEventListener('click', () => {
    if (el('errorBanner')) el('errorBanner').hidden = true;
    performReset();
  });

  el('undoBtn')?.addEventListener('click', () => {
    if (!toastUndoSnapshot) return;
    state = { ...toastUndoSnapshot.state };
    drafts = { ...toastUndoSnapshot.drafts };
    toastUndoSnapshot = null;
    if (el('undoBtn')) el('undoBtn').hidden = true;
    render();
    saveStateIfOptIn();
  });

  el('undoStepBtn')?.addEventListener('click', () => {
    if (!historyStack || !historyStack.canUndo()) return;
    const prev = historyStack.undo();
    if (prev) {
      state = { ...prev.state };
      drafts = { ...prev.drafts };
      syncUndoButtons();
      render();
      saveStateIfOptIn();
    }
  });

  el('redoStepBtn')?.addEventListener('click', () => {
    if (!historyStack || !historyStack.canRedo()) return;
    const next = historyStack.redo();
    if (next) {
      state = { ...next.state };
      drafts = { ...next.drafts };
      syncUndoButtons();
      render();
      saveStateIfOptIn();
    }
  });

  el('langToggleBtn')?.addEventListener('click', () => {
    currentLang = currentLang === 'nl' ? 'fr' : 'nl';
    applyLocaleTexts();
    render();
    if (storageOptIn && optInGen) {
      const liveOptRes = safeGetStorageItem(OPTIN_KEY);
      const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      if (liveOptRes.ok && liveGenRes.ok && liveOptRes.value === '1' && liveGenRes.value === optInGen) {
        try { localStorage.setItem(LANG_KEY, currentLang); } catch { /* ignore */ }
      }
    }
  });

  for (const btn of document.querySelectorAll('.tab-btn')) {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab || 'result';
      const grid = document.querySelector('.workbench-grid');
      if (grid) grid.dataset.activeTab = tab;
      for (const b of document.querySelectorAll('.tab-btn')) {
        b.classList.toggle('is-active', b === btn);
      }
    });
  }

  // Guardrail #9: Re-evaluate live Europe/Brussels date at the start of EVERY action handler
  function ensureFreshValidResult() {
    const ok = render();
    return ok && lastValidResult && lastValidResult.ok && lastValidResult.actionsAllowed ? lastValidResult : null;
  }

  function buildSummaryText(r) {
    const f = c => fmtEurCents(c, currentLang);
    const rulePrefix = currentLang === 'fr' ? 'Règle' : 'Regel';
    return [
      `${t('appTitle')} (2026 · BE RIZIV/INAMI)`,
      `${rulePrefix}: ${r.ruleSetId} (${r.evaluationDate})`,
      `${t('heroLabel')}: ${f(r.householdFinalCapCents)} (${regimeLabel(r)})`,
      `${t('kpiCopayLabel')}: ${f(r.totalQualifyingCopaysCents)}`,
      `${t('kpiRefundLabel')}: ${f(r.totalMafRefundCents)}`,
      `${t('kpiRemainLabel')}: ${f(r.remainingToHouseholdCapCents)}`,
      `${t('rowSuppLabel')}: ${f(r.nonQualifyingSupplementsCents)}`
    ].join('\n');
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch { /* fallback */ }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }

  el('copySummaryBtn')?.addEventListener('click', async () => {
    const r = ensureFreshValidResult();
    if (!r) return;
    const ok = await copyText(buildSummaryText(r));
    showToast(ok ? t('copied') : t('shareFailed'));
  });

  el('exportCsvBtn')?.addEventListener('click', () => {
    const r = ensureFreshValidResult();
    if (!r) return;
    const rows = [
      ['Metric', 'Value_EUR', 'RuleSet', 'EvaluationDate'],
      ['Household_Final_MAF_Cap', formatCentsForInput(r.householdFinalCapCents), r.ruleSetId, r.evaluationDate],
      ['Household_Base_Cap', formatCentsForInput(r.householdBaseCapCents), r.ruleSetId, r.evaluationDate],
      ['Chronic_Reduction', formatCentsForInput(r.householdChronicReductionCents), r.ruleSetId, r.evaluationDate],
      ['Child_Under19_Cap', formatCentsForInput(r.childIndividualCapCents), r.ruleSetId, r.evaluationDate],
      ['Child_Under19_Refund', formatCentsForInput(r.childExcessCents), r.ruleSetId, r.evaluationDate],
      ['Household_Refund', formatCentsForInput(r.householdExcessCents), r.ruleSetId, r.evaluationDate],
      ['Total_Qualifying_Copays', formatCentsForInput(r.totalQualifyingCopaysCents), r.ruleSetId, r.evaluationDate],
      ['Total_MAF_Refund', formatCentsForInput(r.totalMafRefundCents), r.ruleSetId, r.evaluationDate],
      ['Remaining_To_Household_Cap', formatCentsForInput(r.remainingToHouseholdCapCents), r.ruleSetId, r.evaluationDate],
      ['Net_Qualifying_Out_Of_Pocket', formatCentsForInput(r.netQualifyingOutOfPocketCents), r.ruleSetId, r.evaluationDate],
      ['Excluded_Supplements', formatCentsForInput(r.nonQualifyingSupplementsCents), r.ruleSetId, r.evaluationDate],
      ['Total_Out_Of_Pocket_Incl_Supplements', formatCentsForInput(r.totalOutOfPocketInclSupplementsCents), r.ruleSetId, r.evaluationDate]
    ];
    const csv = CK.serializeCsvWithBom(rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `be-maximumfactuur-2026-${r.evaluationDate}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(t('csvDownloaded'));
  });

  el('printBtn')?.addEventListener('click', () => {
    const r = ensureFreshValidResult();
    if (!r) return;
    window.print();
  });

  el('shareIncludeScenarioBtn')?.addEventListener('click', () => {
    shareIncludeScenario = !shareIncludeScenario;
    el('shareIncludeScenarioBtn')?.setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');
  });

  // Guardrail #7: navigator.share() AbortError MUST return silently with zero clipboard fallback
  async function handleShare(withScenario) {
    const r = ensureFreshValidResult();
    if (!r) return;
    const base = `${location.origin}${location.pathname}${location.search}`;
    const url = withScenario ? `${base}${encodeScenarioHash(state)}` : base;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: t('appTitle'), url });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    const ok = await copyText(url);
    showToast(ok ? t('shareCopied') : t('shareFailed'));
  }

  el('shareBtn')?.addEventListener('click', () => handleShare(shareIncludeScenario));
  el('share')?.addEventListener('click', () => handleShare(false));

  const helpDialog = el('helpDialog');
  el('help')?.addEventListener('click', () => {
    if (helpDialog && typeof helpDialog.showModal === 'function') helpDialog.showModal();
  });
  el('closeHelpBtn')?.addEventListener('click', () => helpDialog?.close());

  // Guardrails #4, #5, #6, #9: Opt-in, retry on already-owned session, opt-out & rollback ownership retention
  el('saveLocalBtn')?.addEventListener('click', () => {
    if (storageOptIn) {
      const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      const canDelete = liveGenRes.ok && (!liveGenRes.value || (optInGen !== null && liveGenRes.value === optInGen));
      if (!canDelete) {
        handleCrossTabRevoke();
        return;
      }
      const removedOk = clearAllAppStorage();
      if (!removedOk) {
        storageOptIn = false;
        el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
        updateStorageBanner('conflict');
        showToast(t('toastClearFailed'));
        return;
      }
      // Codex R1 P1-02: Reset storageCorruptError + corruptSeenGen & re-render on successful opt-out
      const wasCorrupt = storageCorruptError;
      storageOptIn = false;
      optInGen = null;
      storageCorruptError = false;
      corruptSeenGen = null;
      el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
      updateStorageBanner('none');
      if (wasCorrupt) render();
      showToast(t('toastSavedClear'));
      return;
    }

    // Re-evaluate live Brussels date BEFORE enabling opt-in (0 writes if crossed into 2027)
    const fresh = ensureFreshValidResult();
    if (!fresh || Object.keys(drafts).length > 0 || activeHashError || storageCorruptError) {
      showToast(t('errInvalidInput'));
      return;
    }

    const liveOptRes = safeGetStorageItem(OPTIN_KEY);
    const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
    if (!liveOptRes.ok || !liveGenRes.ok) {
      showToast(t('toastQuotaFail'));
      return;
    }
    if ((liveOptRes.value === '1' || liveOptRes.value === 'pending') && liveGenRes.value && liveGenRes.value !== optInGen) {
      handleCrossTabRevoke();
      return;
    }

    // Guardrail #4: Distinguish retrying save on an already-owned session (optInGen !== null) from true initial opt-in!
    if (optInGen !== null && liveOptRes.value === '1' && liveGenRes.value === optInGen) {
      try {
        localStorage.setItem(OPTIN_KEY, '1');
        localStorage.setItem(STORAGE_V2_KEY, JSON.stringify(stateSchema.runtimeToV2(state)));
        localStorage.setItem(LANG_KEY, currentLang);
        storageOptIn = true;
        el('saveLocalBtn')?.setAttribute('aria-pressed', 'true');
        updateStorageBanner('none');
      } catch {
        // NEVER wipe previously saved keys on retry QuotaExceededError; keep optInGen intact!
        storageOptIn = false;
        el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
        showToast(t('toastSaveFailed'));
      }
      return;
    }

    const nextGen = newGenToken();
    try {
      // Codex R2 P1-01: 2-phase commit — write OPTIN_GEN_KEY -> OPTIN_KEY='pending' -> STORAGE_V2_KEY -> LANG_KEY -> commit OPTIN_KEY='1'
      localStorage.setItem(OPTIN_GEN_KEY, nextGen);
      localStorage.setItem(OPTIN_KEY, 'pending');
      localStorage.setItem(STORAGE_V2_KEY, JSON.stringify(stateSchema.runtimeToV2(state)));
      localStorage.setItem(LANG_KEY, currentLang);
      localStorage.setItem(OPTIN_KEY, '1');
      storageOptIn = true;
      optInGen = nextGen;
      el('saveLocalBtn')?.setAttribute('aria-pressed', 'true');
      updateStorageBanner('none');
    } catch {
      // Codex R1 P1-01: Fail-fast rollback preserves OPTIN_GEN_KEY on data-key delete failure;
      // retain optInGen = nextGen and show rollbackFail banner + toastClearFailed so user can retry cleanly!
      const rbGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      let rollbackOk = false;
      if (rbGenRes.ok && (rbGenRes.value === nextGen || rbGenRes.value === null)) {
        rollbackOk = clearAllAppStorage();
      }
      storageOptIn = false;
      optInGen = rollbackOk ? null : nextGen;
      el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
      if (!rollbackOk) {
        updateStorageBanner('rollbackFail');
        showToast(t('toastClearFailed'));
      } else {
        showToast(t('toastQuotaFail'));
      }
    }
  });

  // Guardrails #4 & #7: clearSaved() guard without !expectedGen bypass, check removeItem(), re-render after corrupt recovery
  el('clearSavedBtn')?.addEventListener('click', () => {
    const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
    const canDelete = liveGenRes.ok && (!liveGenRes.value || (optInGen !== null && liveGenRes.value === optInGen));
    if (!canDelete) {
      handleCrossTabRevoke();
      return;
    }
    const deleted = clearAllAppStorage();
    if (!deleted) {
      showToast(t('toastClearFailed'));
      return;
    }
    const wasCorrupt = storageCorruptError;
    storageOptIn = false;
    optInGen = null;
    storageCorruptError = false;
    corruptSeenGen = null;
    el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
    updateStorageBanner('none');
    if (wasCorrupt) render();
    showToast(t('toastSavedClear'));
  });

  // Codex R1 P1-01 & P1-03: Distinguish read error (!liveGenRes.ok), foreign generation, and successful clear!
  el('recoverStorageBtn')?.addEventListener('click', () => {
    if (storageBannerMode === 'conflict') {
      updateStorageBanner('none');
      return;
    }
    const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
    if (!liveGenRes.ok) {
      showToast(t('toastClearFailed'));
      return;
    }
    if (storageBannerMode === 'rollbackFail') {
      const canDelete = !liveGenRes.value || (optInGen !== null && liveGenRes.value === optInGen);
      if (!canDelete) {
        handleCrossTabRevoke();
        return;
      }
      const deleted = clearAllAppStorage();
      if (!deleted) {
        showToast(t('toastClearFailed'));
        return;
      }
      storageOptIn = false;
      optInGen = null;
      updateStorageBanner('none');
      showToast(t('toastSavedClear'));
      return;
    }
    const expectedGen = corruptSeenGen !== null ? corruptSeenGen : optInGen;
    const canDelete = !liveGenRes.value || (expectedGen !== null && liveGenRes.value === expectedGen);
    if (!canDelete) {
      handleCrossTabRevoke();
      return;
    }
    const deleted = clearAllAppStorage();
    if (!deleted) {
      showToast(t('toastClearFailed'));
      return;
    }
    storageCorruptError = false;
    corruptSeenGen = null;
    storageOptIn = false;
    optInGen = null;
    el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
    updateStorageBanner('none');
    render();
    showToast(t('toastSavedClear'));
  });

  window.addEventListener('storage', e => {
    if (!e.key || e.key === OPTIN_KEY || e.key === OPTIN_GEN_KEY) {
      const liveOptRes = safeGetStorageItem(OPTIN_KEY);
      const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      if (storageOptIn && (!liveOptRes.ok || !liveGenRes.ok || liveOptRes.value !== '1' || liveGenRes.value !== optInGen)) {
        handleCrossTabRevoke();
      }
    }
  });

  // Guardrail #9: Re-evaluate live Brussels date on beforeprint, visibilitychange & focus
  window.addEventListener('beforeprint', () => render());
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') render();
  });
  window.addEventListener('focus', () => render());

  window.addEventListener('hashchange', () => {
    const h = parseScenarioHashStatus(location.hash);
    if (h.status === 'invalid') {
      activeHashError = h.reason || 'invalid-hash';
      state = { ...DEFAULT_STATE };
    } else if (h.status === 'valid' && h.state) {
      activeHashError = null;
      drafts = {};
      state = { ...h.state };
    } else {
      activeHashError = null;
    }
    render();
  });

  applyLocaleTexts();
  render();
}

if (isNodeCjs) {
  module.exports = calcMod;
}
})();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  function getFields() {
    var form = document.querySelector('main form') || document.querySelector('form') || document.querySelector('main') || document.body;
    if (!form) return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = v.closest('.kpi, .kpi-card, .metric, div');
      var lblEl = card ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1) {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = /^https?:$/.test(location.protocol);
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = document.documentElement.lang || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn) return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      btn.disabled = !!copyBtn.disabled;
      new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
        .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (navigator.share) {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      area.focus();
      area.select();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(initShareResult, 0); });
  else setTimeout(initShareResult, 0);
})();
