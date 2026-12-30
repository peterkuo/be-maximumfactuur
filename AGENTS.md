# `be-maximumfactuur` — Local Agent Instructions

- Single-year statutory calculator (`M20`, Belgium `2026-01-01` – `2026-12-31`, `Europe/Brussels`, `calculator-kit` v1.1.0).
- **Truth-First**: Do NOT modify any statutory threshold, bracket, or formula in `tools/calculator-kit/descriptor.json`, `calc.js`, or `tools/oracles/index.json` without first completing the Change Verification Gate in `docs/LAW-SPEC.md`.
- Always regenerate `calc-descriptor.js` and `offline.html` via `upgrade-fleet.mjs --apps be-maximumfactuur --rebuild-offline --verify --smoke` after editing `descriptor.json` or UI files.
- Never store screenshots or temporary scratch files inside this repository.
