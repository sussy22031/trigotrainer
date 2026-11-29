# Chemistry Practice

## Chemistry question data

The skeletal-naming trainer normalizes its question bank to a common shape:

- `family`, `promptType`, `prompt`, `name`, and `aliases`
- `carbonCount`
- `structure.format`, `structure.notation`, `structure.atoms`, and `structure.bonds`

Text/line-notation prompts and atom-bond graph prompts share this envelope while retaining their distinct representation formats. The small line-notation renderer supports a subset of SMILES; unsupported notation is displayed as text rather than silently interpreted as a complete SMILES implementation. Purine-family prompts render their line notation as atom-and-bond diagrams, including aromatic fused rings.

The dihydropyran practice questions cover the O-adjacent and O-separated double-bond structures. Their grading accepts the PIN and the supported systematic synonyms, and incorrect-answer feedback lists every accepted name.

Nucleotide practice includes adenosine diphosphate (ADP), adenosine triphosphate (ATP), NADP+, and reduced NADPH.

Practice-set taxonomy is defined in `js/data/practice-taxonomy.js`. The skeletal-naming trainer uses `js/core/checkbox-mechanic.js` for leaf selection, group “All,” and Shift-click selection behavior. Its molecule renderer in `js/core/molecule-renderer.js` draws Haworth projections for monosaccharide prompts and provides fused-purine and pyrimidine templates; supported line notation continues to render as atom-and-bond diagrams. Compound and hydrocarbon randomizers export domain-specific records and functions as ES modules; acid/base equivalence data and hydrocarbon carbon counts are intentionally not flattened into one unrelated record type.

The mathematics menu includes randomized triangle-centre and rational-function asymptote drills. The nCr memorisation page quizzes exact binomial-coefficient values for a chosen n or a randomized n within a configurable range.

The binomial coefficient race includes selectable randomized Cak × Cak coefficient questions and the original solve-for-a-and-b format. Cak expressions and their exact Laurent-polynomial coefficients are implemented in `js/cak.js`; the page-level Cak.UI exposes configurable integer ranges and optional decimal coefficients. Both formats retain the shared optional Speedrun timer.

The addition-pairs drill, linked from the binomial coefficient race, asks for every ordered pair from two randomized arrays whose values sum to the target. Values are unique within each array and range from -10 to 10; Array A and B have separate configurable length ranges.

The matrix multiplication hub organizes 21 methods into five folders. Its randomizer filters matrix-matrix, vector-vector, matrix-vector, vector-matrix, and commutative question banks. Each method page offers three real-world application contexts with distinct visual themes, sourced Wikipedia and Wikimedia Commons references, operation-specific interactive workspaces, and randomized questions. The pages include the shared optional Speedrun widget; sound effects are off by default and stored in `Resources/SFX`.

The trig-composition drill generates `shiftsct(shiftsct⁻¹(Cak))` expressions for all six trigonometric functions. Its settings control whether square-root, unit, or random positive-integer Cak powers can appear, with a configurable integer range for random powers.

The polymer naming drill has 20 monomer/polymer pairs in each answer direction; those question sets are available in the skeletal-naming taxonomy and on the focused polymer page. Question-based practice pages share the optional Speedrun panel implemented in `js/racing-mode.js`.

The chemistry section includes a React periodic-table memorisation drill for all 118 elements. Set an atomic-number range, practise element names or atomic numbers, and optionally use the shared Speedrun widget. Vite outputs to `build/web/`; Capacitor's Android and iOS projects are in `build/android/` and `build/ios/`. See [build_instruction.md](build_instruction.md) for setup and native build requirements.

## Page organization

The root `index.html` is the practice menu. Subject pages are grouped under `mathematics/`, `chemistry/`, `physics/`, `language/`, `computer-science/graphics/`, and `machine-learning/rnnvis/`. Matrix multiplication's hub and method pages live together in `mathematics/matrix-multiplication/`.
