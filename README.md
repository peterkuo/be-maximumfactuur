# Maximumfactuur (MAF) / Maximum à facturer 2026 — Belgium (`be-maximumfactuur`)

Exact BigInt (EUR cents) offline calculator for the 2026 Belgian statutory health insurance annual co-payment ceiling (**Maximumfactuur / Maximum à facturer**, RIZIV / INAMI), bilingual Dutch (`nl-BE`) and French (`fr-BE`).

## Coverage (`2026-01-01` – `2026-12-31`)

- **Inkomens-MAF (*MàF revenus*)**: 6 exact indexed 2026 ceilings (`€270.60`, `€548.55`, `€792.35`, `€1,219.00`, `€1,706.60`, `€2,194.20`) based on **2024** net taxable household income (National Register household on `2026-01-01`).
- **Sociale MAF (*MàF social*)**: `€548.55` for confirmed all-member Sociale MAF groups (`ZIV-wet` Art. `37octies`–`37novies`, INAMI Circ. `2024/160`), with Tier 1 (`€270.60`) override when income `≤ €13,402.43` and explicit refusal for mixed BIM/non-BIM households.
- **MAF chronisch zieken (*MàF malades chroniques*)**: `−€121.90` reduction via recognized *statuut chronische aandoening* or prior 2-year individual qualifying *remgelden* (`≥ €516.92` in 2024 AND `≥ €527.27` in 2025).
- **MAF voor een kind `< 19` jaar**: Separate individual ceiling `€792.35` (`€670.45` if chronic) on `2026-01-01` with zero-double-counting combined household refund math.
- **2026 Reform & Exclusions**: Reflects the `2026-01-01` abolition of the 365-day psychiatric hospital MAF limit (Programme Law `2025-12-19` Art. `24`) and tracks non-qualifying supplements (*ereloonsupplementen*, *kamersupplementen*, Cat. D) separately outside the MAF-teller.

See [docs/LAW-SPEC.md](docs/LAW-SPEC.md) for all official primary sources and ground-truth derivations.
