# Chemistry Practice

## Run locally

Pages that use JavaScript modules must be served over HTTP; opening the HTML files directly with `file://` will block module imports in the browser.

From the project root on Windows, start Python's built-in static server:

```powershell
py -m http.server 8000
```

Then open `http://localhost:8000/`. Stop the server with `Ctrl+C`.

## Chemistry question data

The skeletal-naming trainer normalizes its question bank to a common shape:

- `family`, `promptType`, `prompt`, `name`, and `aliases`
- `carbonCount`
- `structure.format`, `structure.notation`, `structure.atoms`, and `structure.bonds`

Text/line-notation prompts and atom-bond graph prompts share this envelope while retaining their distinct representation formats. The small line-notation renderer supports a subset of SMILES; unsupported notation is displayed as text rather than silently interpreted as a complete SMILES implementation. Purine-family prompts render their line notation as atom-and-bond diagrams, including aromatic fused rings.

The dihydropyran practice questions cover the O-adjacent and O-separated double-bond structures. Their grading accepts the PIN and the supported systematic synonyms, and incorrect-answer feedback lists every accepted name.

Taxonomy leaves are defined in `js/data/taxonomy-scalar.js` as `{ id, label, scalar }` records. The skeletal-naming trainer gates leaf selection by the persisted learning scalar, supports per-leaf manual unlock overrides, and advances the scalar after a three-answer streak on the active frontier. `js/core/checkbox-mechanic.js` provides shared leaf, group “All,” and Shift-click selection behavior; the unlock tool prepares locked leaves through these same checkbox mechanics, so “All” unlocks its whole group while Shift-clicking a leaf unlocks and selects only that leaf. Clicking a manually unlocked leaf again while unlock mode is on removes its override and locks it, provided another selectable set remains selected. The unlock controller is in `js/core/unlock-controller.js`. Its molecule renderer in `js/core/molecule-renderer.js` draws Haworth projections for monosaccharide prompts and provides fused-purine and pyrimidine templates; supported line notation continues to render as atom-and-bond diagrams. Compound and hydrocarbon randomizers export domain-specific records and functions as ES modules; acid/base equivalence data and hydrocarbon carbon counts are intentionally not flattened into one unrelated record type.

The mathematics menu includes randomized triangle-centre and rational-function asymptote drills. The nCr memorisation page quizzes exact binomial-coefficient values for a chosen n or a randomized n within a configurable range.

The binomial coefficient race includes selectable randomized Cak × Cak coefficient questions and the original solve-for-a-and-b format. Cak expressions and their exact Laurent-polynomial coefficients are implemented in `js/cak.js`; the page-level Cak.UI exposes configurable integer ranges and optional decimal coefficients. Both formats retain the shared optional Speedrun timer.

The trig-composition drill generates `shiftsct(shiftsct⁻¹(Cak))` expressions for all six trigonometric functions. Its settings control whether square-root, unit, or random positive-integer Cak powers can appear, with a configurable integer range for random powers.

The polymer naming drill has 20 monomer/polymer pairs in each answer direction; those question sets are available in the skeletal-naming taxonomy and on the focused polymer page. Question-based practice pages share the optional Speedrun panel implemented in `js/racing-mode.js`.
