'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "be-maximumfactuur",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D",
    "F"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "BE",
    "jurisdiction": "Belgium",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2026-12-31",
    "authority": "RIZIV / INAMI — Coordinated Law of 14 July 1994 (ZIV-wet / Loi AMI) Art. 37sexies–37vicies, Law of 5 June 2002, Royal Decree of 15 December 2013, INAMI Circ. V.I. 2025/380 – 3998/73 (2026-01-13), INAMI Circ. 2024/160, Programme Law 2025-12-19 Art. 24",
    "officialUrl": "https://www.riziv.fgov.be/nl/thema-s/verzorging-kosten-en-terugbetaling/financiele-toegankelijkheid/de-maximumfactuur-maf",
    "checkedAt": "2026-12-30",
    "timeZone": "Europe/Brussels",
    "sources": [
      "riziv.fgov.be — De maximumfactuur (MAF) & Types van maximumfactuur (MAF) & Inkomensschijven en geïndexeerde maximumbedragen 2024–2026 (maximumfactuur-inkomensschijven-plafonds.docx).",
      "inami.fgov.be — Information Bulletin 2026/1 p. 81, Circular V.I. 2025/380 – 3998/73 (ib2026_1_volledig.pdf#page=81) & Tranches de revenus et plafonds indexés 2024–2026.",
      "inami.fgov.be — Circular 2024/160 (bi2024_3_directives_I.pdf: Sociale MAF statutory group & mixed BIM/non-BIM household rules) & Hospital Circulars 2026/08 & Psychiatric 2026/03 (Programme Law 2025-12-19 Art. 24 abolishing 365-day psychiatric hospital MAF cap effective 2026-01-01).",
      "riziv.fgov.be — Statuut chronische aandoening (8 consecutive quarters forming 2 complete calendar years >= €387.27 [2024], €400.20 [2025], €411.09 [2026]), ZIV-wet Title III Art. 37sexies–37vicies, ejustice.just.fgov.be KB 15 Dec 2013."
    ],
    "exclusions": [
      "Refuses mixed BIM / non-BIM households (socialMafScope = 'mixed_excluded'): under ZIV-wet Art. 37octies–37novies & INAMI Circ. 2024/160, Sociale MAF covers only eligible BIM/VT members while Inkomens-MAF tracks the entire household.",
      "Excludes households where more than one child < 19 individually exceeds their own applicable child ceiling (€792.35 standard or €670.45 chronic); calculator models one focal child < 19 plus all other household members.",
      "Excludes mid-year National Register additions (< 16 / newborns), special separate-household rules (ZIV-wet Art. 37decies & RD 2002-07-15 Art. 9–15), HZIV historical increased child-allowance €548.55 child protection, mid-year income-drop review procedures, and private hospitalization insurance."
    ],
    "assumptions": [
      "All monetary arithmetic uses exact BigInt integer euro cents (zero IEEE-754 floats); all 2026 indexed RIZIV/INAMI brackets, ceilings, and reductions are exact cent values.",
      "Household composition and child < 19 age are evaluated on 1 January 2026; Inkomens-MAF uses 2024 net taxable household income (tax assessment 2025).",
      "Non-qualifying supplements (ereloonsupplementen, kamersupplementen, Cat. D / OTC drugs, reference-price supplements) are tracked separately and never enter the MAF-teller."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "be-riziv-maf-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "be2026"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "householdNetTaxableIncomeEur",
      "type": "money",
      "min": "0",
      "max": "200000000",
      "default": "38000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "socialMafScope",
      "type": "enum",
      "options": [
        "none",
        "all_members",
        "mixed_excluded"
      ],
      "default": "none",
      "privacy": "private",
      "required": true
    },
    {
      "id": "hasChronicStatus",
      "type": "enum",
      "options": [
        "0",
        "1"
      ],
      "default": "0",
      "privacy": "private",
      "required": true
    },
    {
      "id": "prior2024PersonalCopayEur",
      "type": "money",
      "min": "0",
      "max": "10000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "prior2025PersonalCopayEur",
      "type": "money",
      "min": "0",
      "max": "10000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "hasChildUnder19",
      "type": "enum",
      "options": [
        "0",
        "1"
      ],
      "default": "0",
      "privacy": "private",
      "required": true
    },
    {
      "id": "childChronicEligible",
      "type": "enum",
      "options": [
        "0",
        "1"
      ],
      "default": "0",
      "privacy": "private",
      "required": true
    },
    {
      "id": "childUnder19CopaysEur",
      "type": "money",
      "min": "0",
      "max": "10000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "otherHouseholdCopaysEur",
      "type": "money",
      "min": "0",
      "max": "10000000",
      "default": "950.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "nonQualifyingSupplementsEur",
      "type": "money",
      "min": "0",
      "max": "10000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "standardTier4",
      "kind": "official",
      "values": {
        "householdNetTaxableIncomeEur": "38000.00",
        "socialMafScope": "none",
        "hasChronicStatus": "0",
        "prior2024PersonalCopayEur": "0.00",
        "prior2025PersonalCopayEur": "0.00",
        "hasChildUnder19": "0",
        "childChronicEligible": "0",
        "childUnder19CopaysEur": "0.00",
        "otherHouseholdCopaysEur": "950.00",
        "nonQualifyingSupplementsEur": "0.00"
      }
    },
    {
      "id": "lowestIncomeTier1",
      "kind": "official",
      "values": {
        "householdNetTaxableIncomeEur": "12500.00",
        "socialMafScope": "none",
        "hasChronicStatus": "0",
        "prior2024PersonalCopayEur": "200.00",
        "prior2025PersonalCopayEur": "300.00",
        "hasChildUnder19": "0",
        "childChronicEligible": "0",
        "childUnder19CopaysEur": "0.00",
        "otherHouseholdCopaysEur": "420.50",
        "nonQualifyingSupplementsEur": "0.00"
      }
    },
    {
      "id": "socialMafChronic",
      "kind": "official",
      "values": {
        "householdNetTaxableIncomeEur": "38000.00",
        "socialMafScope": "all_members",
        "hasChronicStatus": "1",
        "prior2024PersonalCopayEur": "0.00",
        "prior2025PersonalCopayEur": "0.00",
        "hasChildUnder19": "0",
        "childChronicEligible": "0",
        "childUnder19CopaysEur": "0.00",
        "otherHouseholdCopaysEur": "600.00",
        "nonQualifyingSupplementsEur": "250.00"
      }
    },
    {
      "id": "highIncomeChildUnder19",
      "kind": "official",
      "values": {
        "householdNetTaxableIncomeEur": "78000.00",
        "socialMafScope": "none",
        "hasChronicStatus": "0",
        "prior2024PersonalCopayEur": "0.00",
        "prior2025PersonalCopayEur": "0.00",
        "hasChildUnder19": "1",
        "childChronicEligible": "0",
        "childUnder19CopaysEur": "1050.00",
        "otherHouseholdCopaysEur": "400.00",
        "nonQualifyingSupplementsEur": "0.00"
      }
    }
  ],
  "params": {
    "be2026": {
      "tier1MaxIncomeCents": "1340243",
      "tier2MaxIncomeCents": "2397739",
      "tier3MaxIncomeCents": "3686074",
      "tier4MaxIncomeCents": "4974415",
      "tier5MaxIncomeCents": "6209073",
      "tier1CapCents": "27060",
      "tier2CapCents": "54855",
      "tier3CapCents": "79235",
      "tier4CapCents": "121900",
      "tier5CapCents": "170660",
      "tier6CapCents": "219420",
      "socialMafCapCents": "54855",
      "childUnder19CapCents": "79235",
      "chronicReductionCents": "12190",
      "prior2024ThresholdCents": "51692",
      "prior2025ThresholdCents": "52727",
      "maxIncomeCents": "200000000"
    }
  },
  "nodes": [
    {
      "id": "zero",
      "op": "const",
      "value": {
        "int": "0"
      }
    },
    {
      "id": "one",
      "op": "const",
      "value": {
        "int": "1"
      }
    },
    {
      "id": "two",
      "op": "const",
      "value": {
        "int": "2"
      }
    },
    {
      "id": "three",
      "op": "const",
      "value": {
        "int": "3"
      }
    },
    {
      "id": "four",
      "op": "const",
      "value": {
        "int": "4"
      }
    },
    {
      "id": "five",
      "op": "const",
      "value": {
        "int": "5"
      }
    },
    {
      "id": "six",
      "op": "const",
      "value": {
        "int": "6"
      }
    },
    {
      "id": "isMixedSocial",
      "op": "logic.eq",
      "args": [
        "$in.socialMafScope",
        "mixed_excluded"
      ]
    },
    {
      "id": "guardNotMixedNum",
      "op": "logic.if",
      "args": [
        "$n.isMixedSocial",
        "$n.zero",
        "$n.one"
      ]
    },
    {
      "id": "guardNotMixedSocial",
      "op": "round.clamp",
      "args": [
        "$n.guardNotMixedNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "socialMafScope"
    },
    {
      "id": "hasChildBool",
      "op": "logic.eq",
      "args": [
        "$in.hasChildUnder19",
        "1"
      ]
    },
    {
      "id": "childCopayIsZero",
      "op": "logic.eq",
      "args": [
        "$in.childUnder19CopaysEur",
        "0"
      ]
    },
    {
      "id": "guardChildCopayBool",
      "op": "logic.or",
      "args": [
        "$n.hasChildBool",
        "$n.childCopayIsZero"
      ]
    },
    {
      "id": "guardChildCopayNum",
      "op": "logic.if",
      "args": [
        "$n.guardChildCopayBool",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardChildCopayNeedsChild",
      "op": "round.clamp",
      "args": [
        "$n.guardChildCopayNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "childUnder19CopaysEur"
    },
    {
      "id": "childChronicIsZero",
      "op": "logic.eq",
      "args": [
        "$in.childChronicEligible",
        "0"
      ]
    },
    {
      "id": "guardChildChronicBool",
      "op": "logic.or",
      "args": [
        "$n.hasChildBool",
        "$n.childChronicIsZero"
      ]
    },
    {
      "id": "guardChildChronicNum",
      "op": "logic.if",
      "args": [
        "$n.guardChildChronicBool",
        "$n.one",
        "$n.zero"
      ]
    },
    {
      "id": "guardChildChronicNeedsChild",
      "op": "round.clamp",
      "args": [
        "$n.guardChildChronicNum"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "childChronicEligible"
    },
    {
      "id": "leT1",
      "op": "logic.lte",
      "args": [
        "$in.householdNetTaxableIncomeEur",
        "$p.tier1MaxIncomeCents"
      ]
    },
    {
      "id": "leT2",
      "op": "logic.lte",
      "args": [
        "$in.householdNetTaxableIncomeEur",
        "$p.tier2MaxIncomeCents"
      ]
    },
    {
      "id": "leT3",
      "op": "logic.lte",
      "args": [
        "$in.householdNetTaxableIncomeEur",
        "$p.tier3MaxIncomeCents"
      ]
    },
    {
      "id": "leT4",
      "op": "logic.lte",
      "args": [
        "$in.householdNetTaxableIncomeEur",
        "$p.tier4MaxIncomeCents"
      ]
    },
    {
      "id": "leT5",
      "op": "logic.lte",
      "args": [
        "$in.householdNetTaxableIncomeEur",
        "$p.tier5MaxIncomeCents"
      ]
    },
    {
      "id": "tier56",
      "op": "logic.if",
      "args": [
        "$n.leT5",
        "$n.five",
        "$n.six"
      ]
    },
    {
      "id": "tier456",
      "op": "logic.if",
      "args": [
        "$n.leT4",
        "$n.four",
        "$n.tier56"
      ]
    },
    {
      "id": "tier3456",
      "op": "logic.if",
      "args": [
        "$n.leT3",
        "$n.three",
        "$n.tier456"
      ]
    },
    {
      "id": "tier23456",
      "op": "logic.if",
      "args": [
        "$n.leT2",
        "$n.two",
        "$n.tier3456"
      ]
    },
    {
      "id": "incomeTier",
      "op": "logic.if",
      "args": [
        "$n.leT1",
        "$n.one",
        "$n.tier23456"
      ]
    },
    {
      "id": "cap56",
      "op": "logic.if",
      "args": [
        "$n.leT5",
        "$p.tier5CapCents",
        "$p.tier6CapCents"
      ]
    },
    {
      "id": "cap456",
      "op": "logic.if",
      "args": [
        "$n.leT4",
        "$p.tier4CapCents",
        "$n.cap56"
      ]
    },
    {
      "id": "cap3456",
      "op": "logic.if",
      "args": [
        "$n.leT3",
        "$p.tier3CapCents",
        "$n.cap456"
      ]
    },
    {
      "id": "cap23456",
      "op": "logic.if",
      "args": [
        "$n.leT2",
        "$p.tier2CapCents",
        "$n.cap3456"
      ]
    },
    {
      "id": "incomeMafCapCents",
      "op": "logic.if",
      "args": [
        "$n.leT1",
        "$p.tier1CapCents",
        "$n.cap23456"
      ]
    },
    {
      "id": "isSocialAll",
      "op": "logic.eq",
      "args": [
        "$in.socialMafScope",
        "all_members"
      ]
    },
    {
      "id": "incomeBelowSocial",
      "op": "logic.lt",
      "args": [
        "$n.incomeMafCapCents",
        "$p.socialMafCapCents"
      ]
    },
    {
      "id": "socialEffectiveCap",
      "op": "logic.if",
      "args": [
        "$n.incomeBelowSocial",
        "$n.incomeMafCapCents",
        "$p.socialMafCapCents"
      ]
    },
    {
      "id": "householdBaseCapCents",
      "op": "logic.if",
      "args": [
        "$n.isSocialAll",
        "$n.socialEffectiveCap",
        "$n.incomeMafCapCents"
      ]
    },
    {
      "id": "isTier1OverrideActive",
      "op": "logic.and",
      "args": [
        "$n.isSocialAll",
        "$n.incomeBelowSocial"
      ]
    },
    {
      "id": "notIncomeBelowSocial",
      "op": "logic.gte",
      "args": [
        "$n.incomeMafCapCents",
        "$p.socialMafCapCents"
      ]
    },
    {
      "id": "isSocialMafActive",
      "op": "logic.and",
      "args": [
        "$n.isSocialAll",
        "$n.notIncomeBelowSocial"
      ]
    },
    {
      "id": "hasChronicStatusBool",
      "op": "logic.eq",
      "args": [
        "$in.hasChronicStatus",
        "1"
      ]
    },
    {
      "id": "prior2024Met",
      "op": "logic.gte",
      "args": [
        "$in.prior2024PersonalCopayEur",
        "$p.prior2024ThresholdCents"
      ]
    },
    {
      "id": "prior2025Met",
      "op": "logic.gte",
      "args": [
        "$in.prior2025PersonalCopayEur",
        "$p.prior2025ThresholdCents"
      ]
    },
    {
      "id": "priorTwoYearChronicMet",
      "op": "logic.and",
      "args": [
        "$n.prior2024Met",
        "$n.prior2025Met"
      ]
    },
    {
      "id": "childChronicFlag",
      "op": "logic.eq",
      "args": [
        "$in.childChronicEligible",
        "1"
      ]
    },
    {
      "id": "childChronicApplied",
      "op": "logic.and",
      "args": [
        "$n.hasChildBool",
        "$n.childChronicFlag"
      ]
    },
    {
      "id": "chronicOrA",
      "op": "logic.or",
      "args": [
        "$n.hasChronicStatusBool",
        "$n.priorTwoYearChronicMet"
      ]
    },
    {
      "id": "householdChronicEligible",
      "op": "logic.or",
      "args": [
        "$n.chronicOrA",
        "$n.childChronicApplied"
      ]
    },
    {
      "id": "householdChronicReductionCents",
      "op": "logic.if",
      "args": [
        "$n.householdChronicEligible",
        "$p.chronicReductionCents",
        "$n.zero"
      ]
    },
    {
      "id": "householdFinalCapCents",
      "op": "math.sub",
      "args": [
        "$n.householdBaseCapCents",
        "$n.householdChronicReductionCents"
      ],
      "requires": [
        "$n.guardNotMixedSocial",
        "$n.guardChildCopayNeedsChild",
        "$n.guardChildChronicNeedsChild"
      ]
    },
    {
      "id": "childChronicCapCents",
      "op": "math.sub",
      "args": [
        "$p.childUnder19CapCents",
        "$p.chronicReductionCents"
      ]
    },
    {
      "id": "childActiveCap",
      "op": "logic.if",
      "args": [
        "$n.childChronicApplied",
        "$n.childChronicCapCents",
        "$p.childUnder19CapCents"
      ]
    },
    {
      "id": "childIndividualCapCents",
      "op": "logic.if",
      "args": [
        "$n.hasChildBool",
        "$n.childActiveCap",
        "$n.zero"
      ]
    },
    {
      "id": "childRawDiff",
      "op": "math.sub",
      "args": [
        "$in.childUnder19CopaysEur",
        "$n.childIndividualCapCents"
      ]
    },
    {
      "id": "childGtCap",
      "op": "logic.gt",
      "args": [
        "$in.childUnder19CopaysEur",
        "$n.childIndividualCapCents"
      ]
    },
    {
      "id": "childHasExcess",
      "op": "logic.and",
      "args": [
        "$n.hasChildBool",
        "$n.childGtCap"
      ]
    },
    {
      "id": "childExcessCents",
      "op": "logic.if",
      "args": [
        "$n.childHasExcess",
        "$n.childRawDiff",
        "$n.zero"
      ]
    },
    {
      "id": "childGteCap",
      "op": "logic.gte",
      "args": [
        "$in.childUnder19CopaysEur",
        "$n.childIndividualCapCents"
      ]
    },
    {
      "id": "childCapReached",
      "op": "logic.and",
      "args": [
        "$n.hasChildBool",
        "$n.childGteCap"
      ]
    },
    {
      "id": "childEffectiveAfterChildCapCents",
      "op": "math.sub",
      "args": [
        "$in.childUnder19CopaysEur",
        "$n.childExcessCents"
      ]
    },
    {
      "id": "householdCounterAfterChildCapCents",
      "op": "math.add",
      "args": [
        "$n.childEffectiveAfterChildCapCents",
        "$in.otherHouseholdCopaysEur"
      ]
    },
    {
      "id": "householdCapReached",
      "op": "logic.gte",
      "args": [
        "$n.householdCounterAfterChildCapCents",
        "$n.householdFinalCapCents"
      ]
    },
    {
      "id": "householdGtCap",
      "op": "logic.gt",
      "args": [
        "$n.householdCounterAfterChildCapCents",
        "$n.householdFinalCapCents"
      ]
    },
    {
      "id": "householdRawExcess",
      "op": "math.sub",
      "args": [
        "$n.householdCounterAfterChildCapCents",
        "$n.householdFinalCapCents"
      ]
    },
    {
      "id": "householdExcessCents",
      "op": "logic.if",
      "args": [
        "$n.householdGtCap",
        "$n.householdRawExcess",
        "$n.zero"
      ]
    },
    {
      "id": "householdLtCap",
      "op": "logic.lt",
      "args": [
        "$n.householdCounterAfterChildCapCents",
        "$n.householdFinalCapCents"
      ]
    },
    {
      "id": "householdRawRemain",
      "op": "math.sub",
      "args": [
        "$n.householdFinalCapCents",
        "$n.householdCounterAfterChildCapCents"
      ]
    },
    {
      "id": "remainingToHouseholdCapCents",
      "op": "logic.if",
      "args": [
        "$n.householdLtCap",
        "$n.householdRawRemain",
        "$n.zero"
      ]
    },
    {
      "id": "totalQualifyingCopaysCents",
      "op": "math.add",
      "args": [
        "$in.childUnder19CopaysEur",
        "$in.otherHouseholdCopaysEur"
      ]
    },
    {
      "id": "totalMafRefundCents",
      "op": "math.add",
      "args": [
        "$n.childExcessCents",
        "$n.householdExcessCents"
      ],
      "requires": [
        "$n.guardNotMixedSocial",
        "$n.guardChildCopayNeedsChild",
        "$n.guardChildChronicNeedsChild"
      ]
    },
    {
      "id": "anyCapReached",
      "op": "logic.or",
      "args": [
        "$n.childCapReached",
        "$n.householdCapReached"
      ]
    },
    {
      "id": "netQualifyingOutOfPocketCents",
      "op": "math.sub",
      "args": [
        "$n.totalQualifyingCopaysCents",
        "$n.totalMafRefundCents"
      ]
    },
    {
      "id": "nonQualifyingSupplementsCents",
      "op": "math.add",
      "args": [
        "$in.nonQualifyingSupplementsEur",
        "$n.zero"
      ]
    },
    {
      "id": "totalOutOfPocketInclSupplementsCents",
      "op": "math.add",
      "args": [
        "$n.netQualifyingOutOfPocketCents",
        "$n.nonQualifyingSupplementsCents"
      ]
    }
  ],
  "outputs": [
    {
      "id": "householdFinalCapCents",
      "ref": "$n.householdFinalCapCents",
      "type": "money",
      "role": "primary"
    },
    {
      "id": "incomeTier",
      "ref": "$n.incomeTier",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "incomeMafCapCents",
      "ref": "$n.incomeMafCapCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "householdBaseCapCents",
      "ref": "$n.householdBaseCapCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "isSocialMafActive",
      "ref": "$n.isSocialMafActive",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "isTier1OverrideActive",
      "ref": "$n.isTier1OverrideActive",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "priorTwoYearChronicMet",
      "ref": "$n.priorTwoYearChronicMet",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "householdChronicEligible",
      "ref": "$n.householdChronicEligible",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "householdChronicReductionCents",
      "ref": "$n.householdChronicReductionCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "childIndividualCapCents",
      "ref": "$n.childIndividualCapCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "childExcessCents",
      "ref": "$n.childExcessCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "childCapReached",
      "ref": "$n.childCapReached",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "householdCounterAfterChildCapCents",
      "ref": "$n.householdCounterAfterChildCapCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "householdExcessCents",
      "ref": "$n.householdExcessCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "householdCapReached",
      "ref": "$n.householdCapReached",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "remainingToHouseholdCapCents",
      "ref": "$n.remainingToHouseholdCapCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "totalQualifyingCopaysCents",
      "ref": "$n.totalQualifyingCopaysCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "totalMafRefundCents",
      "ref": "$n.totalMafRefundCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "anyCapReached",
      "ref": "$n.anyCapReached",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "netQualifyingOutOfPocketCents",
      "ref": "$n.netQualifyingOutOfPocketCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "nonQualifyingSupplementsCents",
      "ref": "$n.nonQualifyingSupplementsCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "totalOutOfPocketInclSupplementsCents",
      "ref": "$n.totalOutOfPocketInclSupplementsCents",
      "type": "money",
      "role": "secondary"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "householdFinalCapCents",
          "totalQualifyingCopaysCents",
          "totalMafRefundCents",
          "remainingToHouseholdCapCents"
        ]
      },
      {
        "type": "compare"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "be-01-tier1-single-cap-reached",
      "be-02a-tier1-exact-upper-social-override",
      "be-02b-tier2-exact-lower-below-cap",
      "be-03-social-maf-chronic-with-supplements",
      "be-04-tier1-social-exact-prior-2yr-chronic-floor",
      "be-05-prior-2yr-chronic-1cent-nearmiss",
      "be-06-tier5-chronic-psychiatric-2026",
      "be-07-tier6-child-under19-cap-only",
      "be-08-tier4-chronic-child-and-household-both-reached",
      "be-09a-tier5-exact-upper-exact-cap-match",
      "be-09b-tier6-exact-lower-refund",
      "be-10-zero-income-tier1-zero-copay",
      "be-11-tier2-exact-upper-boundary",
      "be-12-tier3-exact-lower-boundary",
      "be-13-tier3-exact-upper-boundary",
      "be-14-tier4-exact-lower-boundary",
      "be-15-tier4-exact-upper-boundary",
      "be-16-tier5-exact-lower-boundary",
      "be-17-social-maf-tier2-equal-cap",
      "be-18-social-maf-tier6-caps-at-548-55",
      "be-19-chronic-status-tier2-426-65",
      "be-20-chronic-status-tier3-670-45",
      "be-21-chronic-status-tier4-1097-10",
      "be-22-chronic-status-tier6-2072-30",
      "be-23-prior-2024-1cent-nearmiss-no-chronic",
      "be-24-multiple-chronic-triggers-no-stacking",
      "be-25-child-exact-792-35-zero-refund",
      "be-26-child-1cent-above-792-35-refund",
      "be-27-child-chronic-exact-670-45-zero-refund",
      "be-28-child-tier1-household-lower-than-child-cap",
      "be-29-nonqualifying-supplements-never-trigger-maf",
      "be-30-jan1-2026-window-start",
      "be-31-dec31-2026-window-end"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
