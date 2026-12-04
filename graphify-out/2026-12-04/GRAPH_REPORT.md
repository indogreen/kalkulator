# Graph Report - kalkulator  (2026-12-04)

## Corpus Check
- 42 files · ~344,169 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .example 1, .css 1)

## Summary
- 360 nodes · 940 edges · 13 communities (11 shown, 2 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 47 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `bbd8f1d6`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- audit-docs.py
- app.js
- qa-accessibility.test.js
- constants.js
- hybridForm.js
- steps
- package.json
- qrcode.js
- module_audit.py
- qa-accessibility.test.js
- cd.yml

## God Nodes (most connected - your core abstractions)
1. `Report` - 29 edges
2. `renderHybridForm()` - 20 edges
3. `diagnostic()` - 17 edges
4. `formatNumber()` - 16 edges
5. `main()` - 14 edges
6. `formatRupiah()` - 14 edges
7. `check_adr()` - 13 edges
8. `check_status_resurrection()` - 13 edges
9. `read_utf8()` - 13 edges
10. `createQrMatrix()` - 13 edges

## Surprising Connections (you probably didn't know these)
- `renderHybridForm()` --calls--> `getBatteryConfigurationOptions()`  [EXTRACTED]
  src/js/components/forms/hybridForm.js → src/js/calculator/constants.js
- `syncBatteryOptionsUI()` --calls--> `getBatteryConfigurationOptions()`  [EXTRACTED]
  src/js/components/forms/hybridForm.js → src/js/calculator/constants.js
- `renderHybridForm()` --calls--> `getHybridSolarPanel()`  [EXTRACTED]
  src/js/components/forms/hybridForm.js → src/js/calculator/constants.js
- `calculateHybridOffGrid()` --calls--> `getHybridTariffOption()`  [EXTRACTED]
  src/js/calculator/hybrid.js → src/js/calculator/constants.js
- `main()` --calls--> `check_modules()`  [EXTRACTED]
  .agents/skills/docs-governance/scripts/audit-docs.py → .agents/skills/docs-governance/scripts/module_audit.py

## Import Cycles
- None detected.

## Communities (13 total, 2 thin omitted)

### Community 0 - "audit-docs.py"
Cohesion: 0.13
Nodes (44): adr_identifier(), apply_custom_roles(), check_adr(), check_adr_lifecycle(), check_artifacts(), check_context(), check_derived_history_index(), check_log() (+36 more)

### Community 1 - "app.js"
Cohesion: 0.09
Nodes (32): appState, DEFAULT_APP_STATE, getActiveMode(), getAppState(), initApp(), mountActiveForm(), resetActiveModeState(), setActiveMode() (+24 more)

### Community 2 - "qa-accessibility.test.js"
Cohesion: 0.14
Nodes (27): getBillBarHtml(), renderBillBar(), getConversionCtaHtml(), renderConversionCta(), getEnergyProfileHtml(), renderEnergyProfile(), getHeroCardHtml(), renderHeroCard() (+19 more)

### Community 3 - "constants.js"
Cohesion: 0.12
Nodes (39): calculateCurrentResult(), calculateBattery(), calculateCommercial(), BATTERY_HYBRID_OPTIONS, BESS_SPECS, COMMERCIAL_OPERATIONAL_HOURS, COMMERCIAL_SCHEMES, DAYTIME_ACTIVITY_PATTERNS (+31 more)

### Community 4 - "hybridForm.js"
Cohesion: 0.29
Nodes (11): getHybridTariffOption(), getCalculatedBatteryCapacity(), renderBatteryOptionCards(), renderHybridForm(), bindBatteryRadioListeners(), emitChange(), populateDayaDropdown(), syncBatteryOptionsUI() (+3 more)

### Community 5 - "steps"
Cohesion: 0.09
Nodes (25): name, needs, runs-on, steps, concurrency, cancel-in-progress, group, name (+17 more)

### Community 6 - "package.json"
Cohesion: 0.11
Nodes (20): description, devDependencies, autoprefixer@^10.4.20, postcss@^8.4.49, tailwindcss@^3.4.17, name, private, scripts (+12 more)

### Community 7 - "qrcode.js"
Cohesion: 0.17
Nodes (18): ALIGNMENT_PATTERNS, computeReedSolomon(), createDataCodewords(), createQrMatrix(), placeFinder(), setFunction(), EC_LEVEL, evaluatePenalty() (+10 more)

### Community 8 - "module_audit.py"
Cohesion: 0.15
Nodes (4): AuditReport, carrier_candidates(), check_modules(), LinkChecker

### Community 9 - "qa-accessibility.test.js"
Cohesion: 0.09
Nodes (18): applyCacheBustingToHtml(), BUNDLE_FILES, computeAssetHash(), isDirectRun, updateHtmlAssetVersions(), applyNoCacheHeaders(), createStaticHandler(), getLocalIpv4Addresses() (+10 more)

### Community 12 - "cd.yml"
Cohesion: 0.10
Nodes (20): concurrency, cancel-in-progress, group, if, name, runs-on, steps, GITHUB_TOKEN (+12 more)

## Knowledge Gaps
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `renderHybridForm()` connect `hybridForm.js` to `app.js`, `qa-accessibility.test.js`, `constants.js`, `qa-accessibility.test.js`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Should `audit-docs.py` be split into smaller, more focused modules?**
  _Cohesion score 0.1300563236047107 - nodes in this community are weakly interconnected._
- **Why does `createQrMatrix()` connect `qrcode.js` to `qa-accessibility.test.js`?**
  _High betweenness centrality (0.015) - this node is a cross-community bridge._
- **Should `app.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08599290780141844 - nodes in this community are weakly interconnected._
- **Why does `renderResidentialForm()` connect `app.js` to `qa-accessibility.test.js`, `constants.js`?**
  _High betweenness centrality (0.015) - this node is a cross-community bridge._
- **Should `qa-accessibility.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.14376321353065538 - nodes in this community are weakly interconnected._
- **Should `constants.js` be split into smaller, more focused modules?**
  _Cohesion score 0.11649659863945579 - nodes in this community are weakly interconnected._