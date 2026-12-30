# LAW-SPEC — `be-maximumfactuur` (`Belgium` `2026`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `be-maximumfactuur`
- **Primary Model / Region**: `M20` (L1) · `BE` (`timeZone`: `Europe/Brussels`)
- **Active Law Window**: `2026-01-01` to `2026-12-31` (`reviewDue`: `2026-12-31`)
  - *Single-Year Statutory Reference (`2026`)*: Evaluates the 2026 Belgian compulsory health insurance (*verplichte verzekering voor geneeskundige verzorging / assurance obligatoire soins de santé*) annual out-of-pocket co-payment ceiling (**Maximumfactuur (MAF) / Maximum à facturer (MàF)**) and automatic health-fund (*ziekenfonds / mutualité*) reimbursement under the Coordinated Law of 14 July 1994 (*ZIV-wet / Loi AMI*, Art. `37sexies`–`37vicies`, inserted by the Law of 5 June 2002), INAMI Circular V.I. `2025/380 – 3998/73` (13 January 2026), INAMI Circular `2024/160`, and the Programme Law of 19 December 2025 Art. `24`.
- **R0 Status**: `R0-VERIFIED` · Checked At: `2026-12-30`
- **Rule pin**:
  - `be-riziv-maf-2026` (`v2026.01.01`, in-force `2026-01-01`–`2026-12-31`, Coordinated Law of 14 July 1994 Art. `37sexies`–`37vicies`, Law of 5 June 2002, Royal Decree of 15 December 2013 on *Statuut chronische aandoening*, INAMI Info Bulletin `2026/1` p. 81, INAMI Circ. `2024/160`, Programme Law `2025-12-19` Art. `24`):
    - **Household Definition (*Gezin / Ménage*)**: All persons officially domiciled at the same address in the Belgian National Register (*Rijksregister / Registre national*) on **1 January 2026**, regardless of marital or cohabitation status (a single person forms a 1-person household). Child `< 19` eligibility is likewise determined by age on **1 January 2026** (a child who turns 19 during 2026 remains protected for the entire 2026 calendar year).
    - **Inkomens-MAF (*MàF revenus*) 2026**: Determined by the household's **2024 net taxable household income** (*netto belastbaar gezinsinkomen / revenu net imposable du ménage* from 2 calendar years earlier; tax assessment year 2025) across 6 exact indexed EUR brackets with 2026 household ceilings **`€270.60`**, **`€548.55`**, **`€792.35`**, **`€1,219.00`**, **`€1,706.60`**, and **`€2,194.20`**.
    - **Sociale MAF (*MàF social*) 2026 — Confirmed Statutory Group Only (`ZIV-wet` Art. `37octies`–`37novies` & INAMI Circ. `2024/160`)**: Fixed indexed ceiling of **`€548.55`** (`54855n` cents) applies **only** to eligible *Sociale MAF* beneficiaries (*verhoogde tegemoetkoming (VT) / intervention majorée (BIM)* — noting that BIM status alone is not unconditionally equivalent to Sociale MAF due to Art. `37novies` exclusions such as disability integration allowance with partner-income deduction). Under Art. `37octies`–`37novies`, non-BIM cohabiting household members cannot pool their co-payments into a BIM member's Sociale MAF counter. Therefore `socialMafScope` distinguishes: `'none'` (standard *Inkomens-MAF*), `'all_members'` (confirmed Sociale MAF entitlement covering all household members), and `'mixed_excluded'` (mixed BIM/non-BIM household — explicitly **refused/blocked** by validation). **Statutory advantage rule**: When `socialMafScope === 'all_members'` and 2024 net taxable household income falls in Inkomens-MAF Tier 1 (`≤ €13,402.43`), the lower Tier 1 ceiling (**`€270.60`**) prevails (`min(incomeMafCap, €548.55)`).
    - **MAF chronisch zieken (*MàF malades chroniques*) 2026**: Indexed **`€121.90`** (`12190n` cents) reduction applied to the applicable base ceiling (Inkomens-MAF, Sociale MAF, and Child `< 19` MAF) if at least one member of the relevant MAF group either (a) holds the official *statuut chronische aandoening / statut affection chronique* in 2026 — granted automatically for 2 years when total healthcare expenditures (insurance + co-pay) reach the indexed quarterly threshold (`€387.27/qtr` in 2024, `€400.20/qtr` in 2025, `€411.09/qtr` in 2026) during **8 consecutive quarters forming 2 complete calendar years**, or when receiving the chronic-illness lump sum (*forfait voor chronisch zieken*); or for 5 renewable years when **both** meeting the same 8-consecutive-quarter / 2-complete-calendar-year expenditure threshold **and** submitting a specialist certificate confirming an Orphanet-recognized rare/orphan disease — OR (b) individually incurred qualifying personal shares (*remgelden*) of at least **`€516.92`** in **2024** AND at least **`€527.27`** in **2025** (same individual in both years). Applied once per household ceiling (never stacked across multiple chronic members).
    - **MAF voor een kind `< 19` jaar (*MàF enfant < 19 ans*) 2026**: Separate individual ceiling per child under age 19 on **1 January 2026** of **`€792.35`** (`79235n` cents), reduced to **`€670.45`** (`67045n` cents) if **that child** individually qualifies for the chronic-illness reduction, regardless of household income. Because a chronic child `< 19` is also a household member, their chronic eligibility triggers the household `-€121.90` reduction as well (within a homogeneous household). Combined child + household refunds never double-count the same euro of co-payment.
    - **2026 Qualifying MAF-Teller (Indicative List) & Exclusions**: Includes statutory *remgelden / tickets modérateurs* for physicians, dentists, physiotherapists, nurses, reimbursed medicines (Categories A, B, C, Cs, Cx) and magistral preparations, technical acts, general and psychiatric hospital daily accommodation co-pays (**from `2026-01-01`, per Programme Law `2025-12-19` Art. `24`, all psychiatric hospital admission days count with no 365-day cap**), hospital drug lump sums, enteral nutrition **via tube or stoma** for patients `< 19` years, endoscopic/viscerosynthesis materials, implant delivery margins, and other statutory personal shares (e.g., qualifying radioisotopes, medical oxygen — list is indicative, not exhaustive). Strictly **excludes** physician fee supplements (*ereloonsupplementen*), single-room hospital supplements (*kamersupplementen*), non-reimbursed Category D / OTC medicines, and reference-price supplements.
  - **Scope Exclusions**:
    - **Mixed BIM / non-BIM households** (`socialMafScope = 'mixed_excluded'`), where only some household members hold Sociale MAF entitlement (separate statutory social-group counter vs full-household Inkomens-MAF counter under ZIV-wet Art. `37octies`–`37novies` & INAMI Circ. `2024/160`).
    - **Multiple children `< 19` exceeding their individual caps**: Households with more than one child `< 19` who each individually exceed their own applicable child ceiling (**`€792.35`** standard or **`€670.45`** if chronic) — the calculator models one focal child `< 19` plus all other household members.
    - **Special household composition exceptions**: Mid-year National Register additions of minors `< 16` (including newborns), certain institutionalized or dependent persons, and special separate-household rules under `ZIV-wet` Art. `37decies` and Royal Decree of `2002-07-15` Art. `9–15`.
    - **Historical increased child-allowance (*verhoogde kinderbijslag*) `€548.55` child MAF protection** (noted by HZIV for qualifying legacy/historical entitlement cases; not generalized to all children with disabilities).
    - **Mid-year income-drop review (*herziening op basis van huidige inkomsten*)** procedures and supplementary private hospitalization insurance (*hospitalisatieverzekering*) reimbursements.
  - **Input Validation**: Refuse calculation and retract outputs on negative/non-numeric amounts, `socialMafScope === 'mixed_excluded'`, `childUnder19Copays > 0` when `hasChildUnder19 === false`, or `childChronicEligible === true` when `hasChildUnder19 === false`.
- **Review**: Independently audited against Belgian primary legislation and official RIZIV/INAMI/HZIV circulars + Codex R0 dual-audit (`01a2c7a8-1765-78a2-b5a2-6cec53ddb5d4`). All P0/P1/P2 findings resolved.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | RIZIV / INAMI (`riziv.fgov.be`) — *De maximumfactuur (MAF) houdt medische kosten binnen de perken* (Official NL overview: 4 MAF types, indicative qualifying MAF-teller costs including tube/stoma enteral nutrition `< 19`, 1 January household definition, automatic monthly refund) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.riziv.fgov.be/nl/thema-s/verzorging-kosten-en-terugbetaling/financiele-toegankelijkheid/de-maximumfactuur-maf |
| S2 | RIZIV / INAMI (`riziv.fgov.be`) — *Types van maximumfactuur (MAF)* (Official NL rules: 2-year prior net taxable income rule, Tier 1 override over Sociale MAF, Child `< 19` MAF, Chronic `-€100` indexed reduction applying to Inkomens/Sociale/Child MAF, worked examples) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.riziv.fgov.be/nl/thema-s/verzorging-kosten-en-terugbetaling/financiele-toegankelijkheid/types-van-maximumfactuur-maf |
| S3 | RIZIV (`riziv.fgov.be`) — *Inkomensschijven en geïndexeerde maximumbedragen (2024–2026)* (Official NL DOCX table: exact 2026 Inkomens-MAF brackets & ceilings `€270.60`–`€2,194.20`, Sociale MAF `€548.55`, Child `< 19` `€792.35`, Chronic reduction `€121.90`, prior-year personal share thresholds `€516.92` [2024] & `€527.27` [2025]) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.riziv.fgov.be/SiteCollectionDocuments/maximumfactuur-inkomensschijven-plafonds.docx |
| S4 | INAMI (`inami.fgov.be`) — *Information Bulletin 2026/1*, p. 81, **Circular V.I. 2025/380 – 3998/73** (`2026-01-13`, official 2026 MAF income tiers, ceilings, chronic reduction & prior-year thresholds) & FR web/DOCX counterparts (https://www.inami.fgov.be/fr/themes/soins-de-sante-cout-et-remboursement/facilites-financieres/maximum-a-facturer-maf, https://www.inami.fgov.be/SiteCollectionDocuments/maximum-facturer-tranches-revenus-plafonds.docx) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.inami.fgov.be/SiteCollectionDocuments/ib2026_1_volledig.pdf#page=81 |
| S5 | INAMI (`inami.fgov.be`) — **Circular `2024/160`** (*Bulletin d'information 2024/3*, pp. 82–83: Sociale MAF statutory group rules, Art. `37octies`–`37novies` exclusions, and mixed BIM / non-BIM household worked examples) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.inami.fgov.be/SiteCollectionDocuments/bi2024_3_directives_I.pdf |
| S6 | INAMI (`inami.fgov.be`) — **Hospital Circulars `2026/08` & Psychiatric `2026/03`** (Implementation of Programme Law `2025-12-19` Art. `24` abolishing the 365-day psychiatric hospital MAF cap effective `2026-01-01`, plus statutory hospital/oxygen/radioisotope personal shares) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.inami.fgov.be/SiteCollectionDocuments/circulaires_hopitaux_2026_08_et_psychiatriques_2026_03.pdf#page=1 |
| S7 | RIZIV (`riziv.fgov.be`) — *Statuut chronische aandoening* (8 consecutive quarters forming 2 complete calendar years `≥ €387.27` [2024], `€400.20` [2025], `€411.09` [2026], chronic lump sum, Orphanet rare-disease 5-year renewal requiring BOTH the 8-quarter threshold AND specialist certificate; FR: https://www.inami.fgov.be/fr/themes/soins-de-sante-cout-et-remboursement/facilites-financieres/statut-affection-chronique) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.riziv.fgov.be/nl/thema-s/verzorging-kosten-en-terugbetaling/financiele-toegankelijkheid/statuut-chronische-aandoening |
| S8 | RIZIV (`riziv.fgov.be`) — *Gecoördineerde wet van 14 juli 1994 — Titel III* (Art. `37sexies`–`37vicies`, incl. Art. `37decies` household/age reference rules, p. 183) & *Controle van de MAF* (https://www.riziv.fgov.be/nl/thema-s/verzorging-kosten-en-terugbetaling/financiele-toegankelijkheid/controle-van-de-maximumfactuur-maf) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.riziv.fgov.be/SiteCollectionDocuments/Wet19940714-titel-III.pdf#page=183 |
| S9 | FOD Justitie — *Belgisch Staatsblad / Justel* (`ejustice.just.fgov.be`) — *Koninklijk besluit van 15 december 2013* (*Statuut chronische aandoening*, B.S. `2013-12-23`) & HZIV/CAAMI 2026 MAF overview (https://www.caami-hziv.fgov.be/nl/leden/terugbetaling-medische-kosten/voordelen/maximumfactuur) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.ejustice.just.fgov.be/eli/besluit/2013/12/15/2013022638/justel |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds (`2026`)

#### A. Inkomens-MAF (*MàF revenus*) 2026 Brackets (Based on 2024 Net Taxable Household Income)

| Tier | 2024 Net Taxable Household Income (EUR) | Exact `BigInt` Cents Range | 2026 Base Ceiling (EUR) | Exact `BigInt` Cents | With Chronic Reduction (`-€121.90`) | Statutory Basis |
|---|---|---|---|---|---|---|
| **Tier 1** | `€0.00` – `€13,402.43` | `0n` .. `1340243n` | **`€270.60`** | `27060n` | **`€148.70`** (`14870n`) | S2, S3, S4 |
| **Tier 2** | `€13,402.44` – `€23,977.39` | `1340244n` .. `2397739n` | **`€548.55`** | `54855n` | **`€426.65`** (`42665n`) | S2, S3, S4 |
| **Tier 3** | `€23,977.40` – `€36,860.74` | `2397740n` .. `3686074n` | **`€792.35`** | `79235n` | **`€670.45`** (`67045n`) | S2, S3, S4 |
| **Tier 4** | `€36,860.75` – `€49,744.15` | `3686075n` .. `4974415n` | **`€1,219.00`** | `121900n` | **`€1,097.10`** (`109710n`) | S2, S3, S4 |
| **Tier 5** | `€49,744.16` – `€62,090.73` | `4974416n` .. `6209073n` | **`€1,706.60`** | `170660n` | **`€1,584.70`** (`158470n`) | S2, S3, S4 |
| **Tier 6** | `≥ €62,090.74` | `>= 6209074n` | **`€2,194.20`** | `219420n` | **`€2,072.30`** (`207230n`) | S2, S3, S4 |

#### B. Fixed Category Ceilings & Chronic-Illness Parameters (`2026`)

| Parameter | `2026` Statutory Value | Exact `BigInt` Cents | Statutory Basis |
|---|---|---|---|
| **Effective Calendar Year** | `2026-01-01` to `2026-12-31` | — | S1, S3, S4 |
| **Household & Child Age Reference Date** | **1 January 2026** (National Register domicile & child `< 19` age) | — | S1, S8 |
| **Income Reference Year** | **2024** net taxable household income (2 years prior; tax assessment 2025) | — | S2, S4 |
| **Sociale MAF (*Confirmed Statutory Group*) Base Ceiling** | **`€548.55`** *(when `socialMafScope = 'all_members'`; overridden by Tier 1 `€270.60` if income `≤ €13,402.43`)* | `54855n` | S2, S3, S4, S5 |
| **Child `< 19` Individual MAF Base Ceiling** | **`€792.35`** per child `< 19` on `2026-01-01` *(independent of household income)* | `79235n` | S2, S3, S4 |
| **Chronic-Illness MAF Reduction (*MAF chronisch zieken*)** | **`-€121.90`** *(applies to Inkomens, Sociale, and Child `< 19` MAF)* | `12190n` | S2, S3, S4 |
| **Child `< 19` Chronic-Reduced Ceiling** | **`€670.45`** (`€792.35 - €121.90`, requires that child to qualify) | `67045n` | S2, S3, S4 |
| **Prior-Year Personal Share Threshold (2024)** *(for 2026 chronic MAF)* | **`≥ €516.92`** (single household member in calendar year 2024) | `51692n` | S2, S3, S4 |
| **Prior-Year Personal Share Threshold (2025)** *(for 2026 chronic MAF)* | **`≥ €527.27`** (same individual in calendar year 2025) | `52727n` | S2, S3, S4 |
| ***Statuut chronische aandoening* Quarterly Care Thresholds** *(informational)* | `€387.27` (2024), `€400.20` (2025), **`€411.09`** (2026) over 8 consecutive quarters forming 2 complete calendar years | `41109n` | S7, S9 |
| **Psychiatric Hospital MAF Day Cap (`2026-01-01` reform)** | **Uncapped** (all psychiatric admission days count; pre-2026 365-day limit abolished by Programme Law `2025-12-19` Art. `24`) | — | S1, S6 |

### 3.2 Formula, Calculation Order & Exact BigInt Integer-Cent Arithmetic

All monetary arithmetic uses **exact `BigInt` integer euro cents** (`€1.00 = 100n`; zero IEEE-754 floats; all MAF brackets, ceilings, and reductions are exact cent values requiring no rounding).

1. **Pre-Validation Guard**:
   - Reject negative or non-numeric monetary values BEFORE rounding.
   - Reject `socialMafScope === 'mixed_excluded'` (mixed BIM/non-BIM household — out of scope under `ZIV-wet` Art. `37octies`–`37novies` & INAMI Circ. `2024/160`).
   - Reject `childUnder19CopaysCents > 0n` when `hasChildUnder19 === false`, and `childChronicEligible === true` when `hasChildUnder19 === false`.
2. **Inkomens-MAF Bracket Lookup (`incomeCents >= 0n`)**:
   - `incomeCents <= 1340243n` → Tier `1`, `incomeMafCapCents = 27060n`
   - `incomeCents <= 2397739n` → Tier `2`, `incomeMafCapCents = 54855n`
   - `incomeCents <= 3686074n` → Tier `3`, `incomeMafCapCents = 79235n`
   - `incomeCents <= 4974415n` → Tier `4`, `incomeMafCapCents = 121900n`
   - `incomeCents <= 6209073n` → Tier `5`, `incomeMafCapCents = 170660n`
   - `incomeCents >= 6209074n` → Tier `6`, `incomeMafCapCents = 219420n`
3. **Household Base Ceiling & Active Regime (`socialMafScope`: `'none'` vs `'all_members'`)**:
   - If `socialMafScope === 'all_members'`:
     - If `incomeMafCapCents < 54855n` (Tier 1): `householdBaseCapCents = 27060n`, `activeHouseholdRegime = 'inkomens-maf-tier1-overrides-social'`.
     - Else: `householdBaseCapCents = 54855n`, `activeHouseholdRegime = 'sociale-maf'`.
   - Else (`socialMafScope === 'none'`):
     - `householdBaseCapCents = incomeMafCapCents`, `activeHouseholdRegime = 'inkomens-maf'`.
4. **Chronic-Illness Eligibility & `-€121.90` Reduction**:
   - `priorTwoYearChronicMet = (prior2024PersonalCopayCents >= 51692n) && (prior2025PersonalCopayCents >= 52727n)` (same individual across both calendar years).
   - `childChronicApplied = hasChildUnder19 && childChronicEligible`.
   - `householdChronicEligible = hasChronicStatus || priorTwoYearChronicMet || childChronicApplied` (in a homogeneous household, a chronic child `< 19` is also a household member and qualifies the household for the single `-€121.90` reduction).
   - `householdChronicReductionCents = householdChronicEligible ? 12190n : 0n`.
   - `householdFinalCapCents = householdBaseCapCents - householdChronicReductionCents` (always `>= 14870n`).
5. **Child `< 19` Individual Cap & Combined Zero-Double-Counting Refund**:
   - `totalQualifyingCopaysCents = childUnder19CopaysCents + otherHouseholdCopaysCents`.
   - **Step 5A (Child `< 19` Individual Protection)**:
     - If `hasChildUnder19 === true`:
       - `childIndividualCapCents = childChronicApplied ? 67045n : 79235n`.
       - `childExcessCents = childUnder19CopaysCents > childIndividualCapCents ? childUnder19CopaysCents - childIndividualCapCents : 0n`.
       - `childEffectiveAfterChildCapCents = childUnder19CopaysCents - childExcessCents`.
       - `childCapReached = childUnder19CopaysCents >= childIndividualCapCents`.
     - Else:
       - `childIndividualCapCents = null`, `childExcessCents = 0n`, `childEffectiveAfterChildCapCents = 0n`, `childCapReached = false`.
   - **Step 5B (Household MAF Ceiling — Zero Double-Counting)**:
     - `householdCounterAfterChildCapCents = childEffectiveAfterChildCapCents + otherHouseholdCopaysCents`.
     - `householdCapReached = householdCounterAfterChildCapCents >= householdFinalCapCents`.
     - `householdExcessCents = householdCounterAfterChildCapCents > householdFinalCapCents ? householdCounterAfterChildCapCents - householdFinalCapCents : 0n`.
     - `remainingToHouseholdCapCents = householdFinalCapCents > householdCounterAfterChildCapCents ? householdFinalCapCents - householdCounterAfterChildCapCents : 0n`.
   - **Step 5C (Totals & Non-Qualifying Supplements Separation)**:
     - `totalMafRefundCents = childExcessCents + householdExcessCents`.
     - `anyCapReached = childCapReached || householdCapReached`.
     - `netQualifyingOutOfPocketCents = totalQualifyingCopaysCents - totalMafRefundCents` (mathematically equal to `min(householdCounterAfterChildCapCents, householdFinalCapCents)`).
     - `totalOutOfPocketInclSupplementsCents = netQualifyingOutOfPocketCents + nonQualifyingSupplementsCents` (non-qualifying supplements NEVER enter the MAF-teller and are NEVER refunded by MAF).

### 3.3 Eligibility, Exceptions & Exclusions

- **Automatic Administration**: Households do not need to file an application for standard MAF; the health insurance fund (*ziekenfonds / mutualité*) tracks the MAF-teller automatically and pays monthly refunds once the ceiling is exceeded (after the `€250` base trigger initiates the RIZIV–Rijksregister–FOD Financiën income check).
- **Income Drop Review (*Herziening*)**: If current household income has dropped sharply (e.g., long-term unemployment or disability) below one of the 3 lowest income brackets, the household may request a recalculation from its health fund based on current income.
- **What Counts (Indicative) vs Strictly Excluded**: Qualifying statutory *remgelden / tickets modérateurs* include physicians, dentists, physiotherapists, nurses, Cat. A/B/C/Cs/Cx reimbursed medicines & magistral preparations, technical acts, general & psychiatric hospital daily co-pays (uncapped days from `2026-01-01`), hospital drug lump sums, `< 19` enteral nutrition **via tube or stoma**, endoscopic/viscerosynthesis materials, implant delivery margins, and other statutory personal shares (e.g., qualifying radioisotopes and medical oxygen). Strictly excluded: *ereloonsupplementen*, *kamersupplementen*, Cat. D / OTC non-reimbursed items, and reference-price supplements.
- **Excluded Special Regimes**: Mixed BIM/non-BIM households (`socialMafScope = 'mixed_excluded'`), multi-child `< 19` households where >1 child exceeds their individual cap (`€792.35` or `€670.45`), mid-year National Register additions (`< 16` / newborns) and `ZIV-wet` Art. `37decies` / RD `2002-07-15` Art. `9–15` separate-household exceptions, and HZIV historical increased child-allowance `€548.55` child MAF protection.

---

## 4. Independent Ground-Truth Spot Checks（9 筆獨立手算官方算例）

> Derived directly from Section 2–3 primary RIZIV/INAMI official tables BEFORE coding:

1. **Case 1 (Single Adult, Tier 1 Lowest Income `€0.00–€13,402.43`, Non-Chronic, Cap Reached)**: `householdNetTaxableIncome2024 = €12,500.00`, `socialMafScope = 'none'`, `hasChronicStatus = false`, `prior2024PersonalCopay = €200.00`, `prior2025PersonalCopay = €300.00`, `hasChildUnder19 = false`, `otherHouseholdCopays = €420.50`, `nonQualifyingSupplements = €0.00` → Tier 1 (`€270.60`), `householdFinalCap = €270.60`, `totalMafRefund = €420.50 - €270.60 = €149.90`, `remainingToHouseholdCap = €0.00`, `netQualifyingOutOfPocket = €270.60`.
2. **Case 2 (Exact Tier 1→2 Boundary `€13,402.43` vs `€13,402.44` + Sociale MAF Overridden by Tier 1)**: `€13,402.43` + `socialMafScope = 'all_members'` (all household members confirmed eligible) + `otherHouseholdCopays = €350.00` → Tier 1 `€270.60` < Sociale MAF `€548.55` (`inkomens-maf-tier1-overrides-social`), `totalMafRefund = €79.40`, `netQualifyingOutOfPocket = €270.60`; whereas `€13,402.44` + `socialMafScope = 'none'` + `otherHouseholdCopays = €350.00` → Tier 2 `€548.55`, `householdCapReached = false`, `totalMafRefund = €0.00`, `remainingToHouseholdCap = €198.55`, `netQualifyingOutOfPocket = €350.00`.
3. **Case 3 (Confirmed All-Member Sociale MAF + Chronic Status `-€121.90` + Excluded Supplements)**: `householdNetTaxableIncome2024 = €38,000.00` (Tier 4 `€1,219.00`), `socialMafScope = 'all_members'` (all household members confirmed eligible for Sociale MAF under Art. `37octies`–`37novies`), `hasChronicStatus = true`, `otherHouseholdCopays = €600.00`, `nonQualifyingSupplements = €250.00` → `householdBaseCap = €548.55` (`sociale-maf`), `householdFinalCap = €548.55 - €121.90 = €426.65`, `totalMafRefund = €600.00 - €426.65 = €173.35`, `netQualifyingOutOfPocket = €426.65`, `totalOutOfPocketInclSupplements = €676.65` (`€250.00` excluded from MAF-teller).
4. **Case 4 (Tier 1 Lowest Income + All-Member Sociale MAF + Exact Prior 2-Year Chronic Thresholds `€516.92` & `€527.27` → Floor Cap `€148.70`)**: `householdNetTaxableIncome2024 = €9,800.00` (Tier 1 `€270.60`), `socialMafScope = 'all_members'` (all household members confirmed eligible), `hasChronicStatus = false`, `prior2024PersonalCopay = €516.92`, `prior2025PersonalCopay = €527.27` (same member both years), `otherHouseholdCopays = €200.00` → `priorTwoYearChronicMet = true`, `householdFinalCap = €270.60 - €121.90 = €148.70`, `totalMafRefund = €200.00 - €148.70 = €51.30`, `netQualifyingOutOfPocket = €148.70`.
5. **Case 5 (Prior 2-Year Chronic Threshold 1-Cent Near-Miss in 2025 → No Reduction)**: `householdNetTaxableIncome2024 = €30,000.00` (Tier 3 `€792.35`), `socialMafScope = 'none'`, `hasChronicStatus = false`, `prior2024PersonalCopay = €600.00`, `prior2025PersonalCopay = €527.26` (`< €527.27`), `otherHouseholdCopays = €750.00` → `householdChronicEligible = false`, `householdFinalCap = €792.35`, `householdCapReached = false`, `totalMafRefund = €0.00`, `remainingToHouseholdCap = €42.35`, `netQualifyingOutOfPocket = €750.00`.
6. **Case 6 (Tier 5 Family + Chronic Status + 2026 Uncapped Psychiatric Hospital Co-Pays)**: `householdNetTaxableIncome2024 = €55,000.00` (Tier 5 `€1,706.60`), `socialMafScope = 'none'`, `hasChronicStatus = true`, `otherHouseholdCopays = €2,150.00` → `householdFinalCap = €1,706.60 - €121.90 = €1,584.70`, `totalMafRefund = €2,150.00 - €1,584.70 = €565.30`, `netQualifyingOutOfPocket = €1,584.70`.
7. **Case 7 (Tier 6 High-Income Family + Child `< 19` Individual MAF `€792.35` Triggered, Household Cap Not Reached)**: `householdNetTaxableIncome2024 = €78,000.00` (Tier 6 `€2,194.20`), `socialMafScope = 'none'`, `hasChronicStatus = false`, `hasChildUnder19 = true`, `childChronicEligible = false`, `childUnder19Copays = €1,050.00`, `otherHouseholdCopays = €400.00` (total `€1,450.00`) → `childIndividualCap = €792.35`, `childExcess = €257.65`, `householdCounterAfterChildCap = €792.35 + €400.00 = €1,192.35 <= €2,194.20` (`householdExcess = €0.00`, `remainingToHouseholdCap = €1,001.85`) → `totalMafRefund = €257.65`, `netQualifyingOutOfPocket = €1,192.35`.
8. **Case 8 (Tier 4 Family + Chronic Child `< 19` Individual Cap `€670.45` AND Household Cap `€1,097.10` Both Reached — Zero Double-Counting)**: `householdNetTaxableIncome2024 = €45,000.00` (Tier 4 `€1,219.00`), `socialMafScope = 'none'`, `hasChronicStatus = false`, `hasChildUnder19 = true`, `childChronicEligible = true` (also triggers household chronic reduction), `childUnder19Copays = €900.00`, `otherHouseholdCopays = €600.00` (total `€1,500.00`) → `childIndividualCap = €670.45`, `childExcess = €229.55`; `householdFinalCap = €1,219.00 - €121.90 = €1,097.10`, `householdCounterAfterChildCap = €670.45 + €600.00 = €1,270.45`, `householdExcess = €173.35` → `totalMafRefund = €229.55 + €173.35 = €402.90` (`= €1,500.00 - €1,097.10`), `netQualifyingOutOfPocket = €1,097.10`.
9. **Case 9 (Exact Tier 5→6 Boundary `€62,090.73` vs `€62,090.74` & Exact Cap Match `€0.00` Refund)**: `€62,090.73` (Tier 5 `€1,706.60`, non-chronic, `otherHouseholdCopays = €1,706.60`) → `householdCapReached = true`, `totalMafRefund = €0.00`, `remainingToHouseholdCap = €0.00`, `netQualifyingOutOfPocket = €1,706.60`; whereas `€62,090.74` (Tier 6 `€2,194.20`, non-chronic, `otherHouseholdCopays = €2,500.00`) → `householdCapReached = true`, `totalMafRefund = €305.80`, `netQualifyingOutOfPocket = €2,194.20`.

---

## 5. Uncertainties & Open Questions

- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-30` | Initial R0 statutory research + Codex R0 dual-audit (`01a2c7a8-1765-78a2-b5a2-6cec53ddb5d4`) fixes: added `socialMafScope` (`none` / `all_members` / `mixed_excluded` refusal) per `ZIV-wet` Art. `37octies`–`37novies` & INAMI Circ. `2024/160`, tightened 8-consecutive-quarter / 2-complete-calendar-year chronic & Orphanet rare-disease rule, added `2026-01-01` age reference date & special household composition / multi-child (`€792.35` & `€670.45`) / HZIV historical child-allowance exclusions, added official INAMI 2026 circulars (`ib2026_1_volledig.pdf`, `circulaires_hopitaux_2026_08_et_psychiatriques_2026_03.pdf`, `bi2024_3_directives_I.pdf`, `Wet19940714-titel-III.pdf`), and clarified tube/stoma enteral nutrition & indicative qualifying list | `verified-enacted-in-force` | S1, S2, S3, S4, S5, S6, S7, S8, S9 | Updated `docs/LAW-SPEC.md`, marked `R0-VERIFIED`; cleared for build |
