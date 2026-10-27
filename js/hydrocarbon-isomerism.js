import {
  pick,
  pickAlkaneInRange,
  stemByCarbons,
} from './hydrocarbon-randomizer.js';

const sharedFormulaEl = document.querySelector('#shared-formula');
const svgA = document.querySelector('#isomer-svg-a');
const svgB = document.querySelector('#isomer-svg-b');
const nameA = document.querySelector('#isomer-name-a');
const nameB = document.querySelector('#isomer-name-b');
const condensedA = document.querySelector('#isomer-condensed-a');
const condensedB = document.querySelector('#isomer-condensed-b');
const feedback = document.querySelector('#feedback');
const choiceButtons = [...document.querySelectorAll('#isomer-choices .chemistry-answer')];
const poolCheckboxes = [...document.querySelectorAll('.isomer-checkbox-row input[type="checkbox"]')];
const minCarbonsInput = document.querySelector('#min-carbons');
const maxCarbonsInput = document.querySelector('#max-carbons');
const skipButton = document.querySelector('#skip-question');
const scoreElement = document.querySelector('#score');
const streakElement = document.querySelector('#streak');
const accuracyElement = document.querySelector('#accuracy');

let currentPair = null;
let previousCarbons = null;
let round = 0;
let score = 0;
let streak = 0;
let answered = 0;
let locked = false;
let advanceTimer;

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function formulaHtml(c, h) {
  return `C<sub>${c}</sub>H<sub>${h}</sub>`;
}

// --- PROCEDURAL SKELETAL SVG RENDERER ---
function renderSkeletalSvg(spec) {
  const width = 320;
  const height = 155;

  if (spec.kind === 'ring') {
    const sides = Math.min(spec.ringSize, 10);
    const cx = 160;
    const cy = 78;
    const r = sides <= 5 ? 38 : 44;
    const pts = Array.from({ length: sides }, (_, i) => {
      const angle = -Math.PI / 2 + (2 * Math.PI * i) / sides;
      return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
    });
    const pointsAttr = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
    const extras = [];

    if (spec.doubleBond) {
      const [x1, y1] = pts[0];
      const [x2, y2] = pts[1];
      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2;
      extras.push(`<line x1="${(x1 * 0.82 + cx * 0.18).toFixed(1)}" y1="${(y1 * 0.82 + cy * 0.18).toFixed(1)}" x2="${(x2 * 0.82 + cx * 0.18).toFixed(1)}" y2="${(y2 * 0.82 + cy * 0.18).toFixed(1)}"/>`);
      void mx; void my;
    }

    (spec.branches ?? []).forEach(({ vertex = 0, dash = false }) => {
      const [vx, vy] = pts[vertex % sides];
      const dx = vx - cx;
      const dy = vy - cy;
      const len = Math.hypot(dx, dy) || 1;
      const ex = vx + (dx / len) * 24;
      const ey = vy + (dy / len) * 24;
      extras.push(`<line x1="${vx.toFixed(1)}" y1="${vy.toFixed(1)}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}"${dash ? ' stroke-dasharray="4 3"' : ''}/>`);
    });

    if (spec.ringSize > 10) {
      extras.push(`<text x="${cx}" y="${cy + 5}">C${spec.ringSize} ring</text>`);
    }
    if (spec.caption) {
      extras.push(`<text x="${cx}" y="144">${spec.caption}</text>`);
    }
    return `<polygon points="${pointsAttr}"/>${extras.join('')}`;
  }

  if (spec.kind === 'geometric') {
    const isCis = spec.stereo === 'cis';
    const leftGroup = spec.leftLabel;
    const rightGroup = spec.rightLabel;
    const lines = [
      '<line x1="125" y1="76" x2="195" y2="76"/>',
      '<line x1="125" y1="83" x2="195" y2="83"/>',
      '<line x1="125" y1="78" x2="82" y2="38"/>',
      `<text x="68" y="32">${leftGroup}</text>`,
      '<line x1="125" y1="80" x2="82" y2="120"/>',
      '<text x="72" y="134">H</text>',
    ];
    if (isCis) {
      lines.push('<line x1="195" y1="78" x2="238" y2="38"/>');
      lines.push(`<text x="252" y="32">${rightGroup}</text>`);
      lines.push('<line x1="195" y1="80" x2="238" y2="120"/>');
      lines.push('<text x="248" y="134">H</text>');
      lines.push('<text x="160" y="144">cis / (Z)</text>');
    } else {
      lines.push('<line x1="195" y1="78" x2="238" y2="38"/>');
      lines.push('<text x="248" y="32">H</text>');
      lines.push('<line x1="195" y1="80" x2="238" y2="120"/>');
      lines.push(`<text x="252" y="134">${rightGroup}</text>`);
      lines.push('<text x="160" y="144">trans / (E)</text>');
    }
    return lines.join('');
  }

  // Open chain (alkane, alkene, alkyne, diene, branched)
  const visibleLen = Math.min(spec.chainLength, 10);
  const marginX = 34;
  const spanX = width - marginX * 2;
  const stepX = visibleLen > 1 ? spanX / (visibleLen - 1) : 0;
  const pts = Array.from({ length: visibleLen }, (_, i) => [
    marginX + i * stepX,
    i % 2 === 0 ? 94 : 60,
  ]);

  const svgParts = [];
  for (let i = 0; i < visibleLen - 1; i += 1) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[i + 1];
    svgParts.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`);

    const locant = i + 1;
    if ((spec.doubleBonds ?? []).includes(locant)) {
      svgParts.push(`<line x1="${x1.toFixed(1)}" y1="${(y1 - 6).toFixed(1)}" x2="${x2.toFixed(1)}" y2="${(y2 - 6).toFixed(1)}"/>`);
    }
    if ((spec.tripleBonds ?? []).includes(locant)) {
      svgParts.push(`<line x1="${x1.toFixed(1)}" y1="${(y1 - 6).toFixed(1)}" x2="${x2.toFixed(1)}" y2="${(y2 - 6).toFixed(1)}"/>`);
      svgParts.push(`<line x1="${x1.toFixed(1)}" y1="${(y1 + 6).toFixed(1)}" x2="${x2.toFixed(1)}" y2="${(y2 + 6).toFixed(1)}"/>`);
    }
  }

  (spec.branches ?? []).forEach(({ at, count = 1, length = 1 }) => {
    const idx = Math.min(Math.max(at - 1, 0), visibleLen - 1);
    const [vx, vy] = pts[idx];
    const dir = idx % 2 === 0 ? 1 : -1;
    if (count === 1) {
      const ey = vy + dir * 28;
      svgParts.push(`<line x1="${vx.toFixed(1)}" y1="${vy.toFixed(1)}" x2="${vx.toFixed(1)}" y2="${ey.toFixed(1)}"/>`);
      if (length === 2) {
        svgParts.push(`<line x1="${vx.toFixed(1)}" y1="${ey.toFixed(1)}" x2="${(vx + 18).toFixed(1)}" y2="${(ey + dir * 10).toFixed(1)}"/>`);
      }
    } else {
      svgParts.push(`<line x1="${vx.toFixed(1)}" y1="${vy.toFixed(1)}" x2="${(vx - 14).toFixed(1)}" y2="${(vy + dir * 26).toFixed(1)}"/>`);
      svgParts.push(`<line x1="${vx.toFixed(1)}" y1="${vy.toFixed(1)}" x2="${(vx + 14).toFixed(1)}" y2="${(vy + dir * 26).toFixed(1)}"/>`);
    }
  });

  if (spec.chainLength > 10) {
    svgParts.push(`<text x="160" y="144">${spec.chainLength}-C parent chain</text>`);
  }
  return svgParts.join('');
}

// --- CONDENSED FORMULA HELPERS ---
function condensedStraightAlkane(n) {
  if (n <= 4) return `CH₃–${'CH₂–'.repeat(n - 2)}CH₃`;
  return `CH₃–(CH₂)${n - 2}–CH₃`;
}

function condensedMethylAlkane(parentLen, locant) {
  const leftCH2 = locant - 2;
  const rightCH2 = parentLen - locant - 1;
  const leftPart = leftCH2 === 0 ? 'CH₃' : leftCH2 === 1 ? 'CH₃–CH₂' : `CH₃–(CH₂)${leftCH2}`;
  const rightPart = rightCH2 === 0 ? 'CH₃' : rightCH2 === 1 ? 'CH₂–CH₃' : `(CH₂)${rightCH2}–CH₃`;
  return `${leftPart}–CH(CH₃)–${rightPart}`;
}

function condensedGemDimethylAlkane(parentLen, locant) {
  const rightCH2 = parentLen - locant - 1;
  const rightPart = rightCH2 <= 0 ? 'CH₃' : rightCH2 === 1 ? 'CH₂–CH₃' : `(CH₂)${rightCH2}–CH₃`;
  return `CH₃–C(CH₃)₂–${rightPart}`;
}

function condensedAlkene(n, locant) {
  if (locant === 1) {
    const rem = n - 3;
    return rem <= 1 ? `CH₂=CH–${'CH₂–'.repeat(rem)}CH₃` : `CH₂=CH–(CH₂)${rem}–CH₃`;
  }
  const leftCH2 = locant - 2;
  const rightCH2 = n - locant - 2;
  const left = leftCH2 === 0 ? 'CH₃' : leftCH2 === 1 ? 'CH₃–CH₂' : `CH₃–(CH₂)${leftCH2}`;
  const right = rightCH2 === 0 ? 'CH₃' : rightCH2 === 1 ? 'CH₂–CH₃' : `(CH₂)${rightCH2}–CH₃`;
  return `${left}–CH=CH–${right}`;
}

function condensedAlkyne(n, locant) {
  if (locant === 1) {
    const rem = n - 3;
    return rem <= 1 ? `HC≡C–${'CH₂–'.repeat(rem)}CH₃` : `HC≡C–(CH₂)${rem}–CH₃`;
  }
  const leftCH2 = locant - 2;
  const rightCH2 = n - locant - 2;
  const left = leftCH2 === 0 ? 'CH₃' : `CH₃–(CH₂)${leftCH2}`;
  const right = rightCH2 === 0 ? 'CH₃' : `(CH₂)${rightCH2}–CH₃`;
  return `${left}–C≡C–${right}`;
}

// --- 4 PROCEDURAL ISOMER GENERATORS ---
function generateChainIsomer(n) {
  const variants = [];

  // Variant 1: Straight-chain alkane vs. methyl-branched alkane (C4+)
  const parent1 = n - 1;
  const maxLoc1 = Math.max(2, Math.floor(parent1 / 2));
  const loc1 = randomInt(2, maxLoc1);
  variants.push({
    formulaHtml: formulaHtml(n, 2 * n + 2),
    type: 'chain',
    a: {
      name: `${stemByCarbons(n)}ane`,
      condensed: condensedStraightAlkane(n),
      spec: { kind: 'chain', chainLength: n },
    },
    b: {
      name: `${loc1}-methyl${stemByCarbons(parent1)}ane`,
      condensed: condensedMethylAlkane(parent1, loc1),
      spec: { kind: 'chain', chainLength: parent1, branches: [{ at: loc1, count: 1 }] },
    },
    explanation: `${stemByCarbons(n)}ane has a ${n}-carbon parent chain whereas ${loc1}-methyl${stemByCarbons(parent1)}ane has a ${parent1}-carbon parent chain with a methyl branch (chain/skeletal isomerism).`,
  });

  // Variant 2: Singly-branched vs. doubly-branched alkane (C5+)
  if (n >= 5) {
    const parent2 = n - 2;
    variants.push({
      formulaHtml: formulaHtml(n, 2 * n + 2),
      type: 'chain',
      a: {
        name: `2-methyl${stemByCarbons(n - 1)}ane`,
        condensed: condensedMethylAlkane(n - 1, 2),
        spec: { kind: 'chain', chainLength: n - 1, branches: [{ at: 2, count: 1 }] },
      },
      b: {
        name: `2,2-dimethyl${stemByCarbons(parent2)}ane`,
        condensed: condensedGemDimethylAlkane(parent2, 2),
        spec: { kind: 'chain', chainLength: parent2, branches: [{ at: 2, count: 2 }] },
      },
      explanation: `2-methyl${stemByCarbons(n - 1)}ane (${n - 1}-C main chain) and 2,2-dimethyl${stemByCarbons(parent2)}ane (${parent2}-C main chain) have different carbon skeletons.`,
    });
  }

  // Variant 3: Straight-chain alk-1-ene vs. 2-methylalk-1-ene (C4+)
  variants.push({
    formulaHtml: formulaHtml(n, 2 * n),
    type: 'chain',
    a: {
      name: `${stemByCarbons(n)}-1-ene`,
      condensed: condensedAlkene(n, 1),
      spec: { kind: 'chain', chainLength: n, doubleBonds: [1] },
    },
    b: {
      name: `2-methyl${stemByCarbons(n - 1)}-1-ene`,
      condensed: `CH₂=C(CH₃)–${n - 3 <= 1 ? 'CH₃' : `(CH₂)${n - 4}–CH₃`}`,
      spec: { kind: 'chain', chainLength: n - 1, doubleBonds: [1], branches: [{ at: 2, count: 1 }] },
    },
    explanation: `Both have the C=C bond at C1, but the longest chain containing the double bond is ${n} carbons vs. ${n - 1} carbons (chain isomerism).`,
  });

  return pick(variants, (v) => v.b.name);
}

function generatePositionIsomer(n) {
  const variants = [];
  const maxBondLoc = Math.max(2, Math.floor(n / 2));
  const locB = randomInt(2, maxBondLoc);

  // Variant 1: Alk-1-ene vs. Alk-k-ene (C4+)
  variants.push({
    formulaHtml: formulaHtml(n, 2 * n),
    type: 'position',
    a: {
      name: `${stemByCarbons(n)}-1-ene`,
      condensed: condensedAlkene(n, 1),
      spec: { kind: 'chain', chainLength: n, doubleBonds: [1] },
    },
    b: {
      name: `${stemByCarbons(n)}-${locB}-ene`,
      condensed: condensedAlkene(n, locB),
      spec: { kind: 'chain', chainLength: n, doubleBonds: [locB] },
    },
    explanation: `Both have an unbranched ${n}-carbon alkene chain, but the C=C double bond shifts from locant 1 to locant ${locB} (position isomerism).`,
  });

  // Variant 2: Alk-1-yne vs. Alk-k-yne (C4+)
  variants.push({
    formulaHtml: formulaHtml(n, 2 * n - 2),
    type: 'position',
    a: {
      name: `${stemByCarbons(n)}-1-yne`,
      condensed: condensedAlkyne(n, 1),
      spec: { kind: 'chain', chainLength: n, tripleBonds: [1] },
    },
    b: {
      name: `${stemByCarbons(n)}-${locB}-yne`,
      condensed: condensedAlkyne(n, locB),
      spec: { kind: 'chain', chainLength: n, tripleBonds: [locB] },
    },
    explanation: `Both have an unbranched ${n}-carbon alkyne chain, with the C≡C triple bond at position 1 vs. position ${locB}.`,
  });

  // Variant 3: 2-methylalkane vs. k-methylalkane (C6+)
  if (n >= 6) {
    const parentLen = n - 1;
    const maxBranchLoc = Math.floor((parentLen + 1) / 2);
    const branchLoc = randomInt(3, Math.max(3, maxBranchLoc));
    variants.push({
      formulaHtml: formulaHtml(n, 2 * n + 2),
      type: 'position',
      a: {
        name: `2-methyl${stemByCarbons(parentLen)}ane`,
        condensed: condensedMethylAlkane(parentLen, 2),
        spec: { kind: 'chain', chainLength: parentLen, branches: [{ at: 2, count: 1 }] },
      },
      b: {
        name: `${branchLoc}-methyl${stemByCarbons(parentLen)}ane`,
        condensed: condensedMethylAlkane(parentLen, branchLoc),
        spec: { kind: 'chain', chainLength: parentLen, branches: [{ at: branchLoc, count: 1 }] },
      },
      explanation: `Both share the same ${parentLen}-carbon (${stemByCarbons(parentLen)}ane) main chain with a single methyl substituent at C2 vs. C${branchLoc} (position isomerism).`,
    });
  }

  return pick(variants, (v) => v.b.name);
}

function generateFunctionalIsomer(n) {
  const variants = [];
  const bondLoc = randomInt(1, Math.max(1, Math.floor(n / 2)));

  // Variant 1: Alkene vs. Cycloalkane (CnH2n)
  variants.push({
    formulaHtml: formulaHtml(n, 2 * n),
    type: 'functional',
    a: {
      name: `${stemByCarbons(n)}-${bondLoc}-ene`,
      condensed: condensedAlkene(n, bondLoc),
      spec: { kind: 'chain', chainLength: n, doubleBonds: [bondLoc] },
    },
    b: {
      name: `cyclo${stemByCarbons(n)}ane`,
      condensed: `cyclo-(CH₂)${n}`,
      spec: { kind: 'ring', ringSize: n },
    },
    explanation: `${stemByCarbons(n)}-${bondLoc}-ene is an unsaturated open-chain alkene while cyclo${stemByCarbons(n)}ane is a saturated cycloalkane (ring–chain / functional group isomerism).`,
  });

  // Variant 2: Alkyne vs. Alkadiene (CnH2n-2)
  variants.push({
    formulaHtml: formulaHtml(n, 2 * n - 2),
    type: 'functional',
    a: {
      name: `${stemByCarbons(n)}-1-yne`,
      condensed: condensedAlkyne(n, 1),
      spec: { kind: 'chain', chainLength: n, tripleBonds: [1] },
    },
    b: {
      name: `${stemByCarbons(n)}a-1,3-diene`,
      condensed: n === 4 ? 'CH₂=CH–CH=CH₂' : `CH₂=CH–CH=CH–(CH₂)${n - 5 > 0 ? n - 5 : ''}CH₃`.replace('(CH₂)0', ''),
      spec: { kind: 'chain', chainLength: n, doubleBonds: [1, 3] },
    },
    explanation: `${stemByCarbons(n)}-1-yne is an alkyne (triple bond) whereas ${stemByCarbons(n)}a-1,3-diene is a diene (two double bonds) — functional group isomerism.`,
  });

  // Variant 3: Alkyne vs. Cycloalkene (CnH2n-2)
  variants.push({
    formulaHtml: formulaHtml(n, 2 * n - 2),
    type: 'functional',
    a: {
      name: `${stemByCarbons(n)}-${bondLoc}-yne`,
      condensed: condensedAlkyne(n, bondLoc),
      spec: { kind: 'chain', chainLength: n, tripleBonds: [bondLoc] },
    },
    b: {
      name: `cyclo${stemByCarbons(n)}ene`,
      condensed: `cyclo-C${n}H${2 * n - 2}`,
      spec: { kind: 'ring', ringSize: n, doubleBond: true },
    },
    explanation: `An open-chain alkyne (${stemByCarbons(n)}-${bondLoc}-yne) and a cyclic alkene (cyclo${stemByCarbons(n)}ene) are ring–chain / functional group isomers.`,
  });

  return pick(variants, (v) => v.b.name);
}

function generateGeometricIsomer(n) {
  const variants = [];
  const maxLoc = Math.max(2, Math.floor(n / 2));
  const loc = randomInt(2, maxLoc);
  const leftCarbons = loc - 1;
  const rightCarbons = n - loc - 1;
  const leftLabel = leftCarbons === 1 ? 'CH₃' : `C${leftCarbons}H${2 * leftCarbons + 1}`;
  const rightLabel = rightCarbons === 1 ? 'CH₃' : `C${rightCarbons}H${2 * rightCarbons + 1}`;
  const baseCondensed = condensedAlkene(n, loc);

  // Variant 1: cis vs. trans internal alkene
  variants.push({
    formulaHtml: formulaHtml(n, 2 * n),
    type: 'geometric',
    a: {
      name: `cis-${stemByCarbons(n)}-${loc}-ene`,
      condensed: `(Z)-${baseCondensed}`,
      spec: { kind: 'geometric', stereo: 'cis', leftLabel, rightLabel },
    },
    b: {
      name: `trans-${stemByCarbons(n)}-${loc}-ene`,
      condensed: `(E)-${baseCondensed}`,
      spec: { kind: 'geometric', stereo: 'trans', leftLabel, rightLabel },
    },
    explanation: `Both compounds are ${stemByCarbons(n)}-${loc}-ene with identical connectivity, but their alkyl groups lie on the same side (cis/Z) vs. opposite sides (trans/E) of the C${loc}=C${loc + 1} double bond.`,
  });

  // Variant 2: cis vs. trans 1,2-dimethylcycloalkane (C5+)
  if (n >= 5 && n <= 10) {
    const ringSize = n - 2;
    variants.push({
      formulaHtml: formulaHtml(n, 2 * n),
      type: 'geometric',
      a: {
        name: `cis-1,2-dimethylcyclo${stemByCarbons(ringSize)}ane`,
        condensed: `cis-1,2-(CH₃)₂-cyclo-C${ringSize}H${2 * ringSize - 2}`,
        spec: {
          kind: 'ring',
          ringSize,
          branches: [{ vertex: 0, dash: false }, { vertex: 1, dash: false }],
          caption: 'cis (same face)',
        },
      },
      b: {
        name: `trans-1,2-dimethylcyclo${stemByCarbons(ringSize)}ane`,
        condensed: `trans-1,2-(CH₃)₂-cyclo-C${ringSize}H${2 * ringSize - 2}`,
        spec: {
          kind: 'ring',
          ringSize,
          branches: [{ vertex: 0, dash: false }, { vertex: 1, dash: true }],
          caption: 'trans (opposite faces)',
        },
      },
      explanation: `Restricted rotation around the cyclo${stemByCarbons(ringSize)}ane ring gives cis and trans geometric stereoisomers.`,
    });
  }

  return pick(variants, (v) => v.a.name);
}

const GENERATORS_BY_TYPE = {
  chain: generateChainIsomer,
  position: generatePositionIsomer,
  functional: generateFunctionalIsomer,
  geometric: generateGeometricIsomer,
};

function readCarbonBounds() {
  const rawMin = Number(minCarbonsInput.value) || 4;
  const rawMax = Number(maxCarbonsInput.value) || 12;
  const minC = Math.min(24, Math.max(4, Math.min(rawMin, rawMax)));
  const maxC = Math.min(24, Math.max(4, Math.max(rawMin, rawMax)));
  return { minC, maxC };
}

function renderQuestion() {
  window.clearTimeout(advanceTimer);
  locked = false;
  feedback.textContent = '';
  feedback.className = 'feedback';
  choiceButtons.forEach((btn) => btn.classList.remove('correct', 'wrong'));

  const enabledTypes = poolCheckboxes.filter((cb) => cb.checked).map((cb) => cb.value);
  const chosenType = pick(enabledTypes, (t) => t);
  const { minC, maxC } = readCarbonBounds();
  const chosenAlkane = pickAlkaneInRange(minC, maxC, previousCarbons);
  previousCarbons = chosenAlkane.carbons;

  currentPair = GENERATORS_BY_TYPE[chosenType](chosenAlkane.carbons);

  const swapOrder = Math.random() < 0.5;
  const first = swapOrder ? currentPair.b : currentPair.a;
  const second = swapOrder ? currentPair.a : currentPair.b;

  round += 1;
  document.querySelector('#round-label').textContent = `round ${String(round).padStart(2, '0')}`;
  sharedFormulaEl.innerHTML = currentPair.formulaHtml;
  svgA.innerHTML = renderSkeletalSvg(first.spec);
  svgB.innerHTML = renderSkeletalSvg(second.spec);
  nameA.textContent = first.name;
  nameB.textContent = second.name;
  condensedA.textContent = first.condensed;
  condensedB.textContent = second.condensed;
}

function updateStats() {
  scoreElement.textContent = String(score);
  streakElement.textContent = String(streak);
  accuracyElement.textContent = `${answered ? Math.round((score / answered) * 100) : 0}%`;
}

function submitChoice(button) {
  if (locked || !currentPair) return;
  answered += 1;
  const selectedType = button.dataset.type;
  const correct = selectedType === currentPair.type;

  if (correct) {
    score += 1;
    streak += 1;
    locked = true;
    button.classList.add('correct');
    feedback.textContent = `Correct! ${currentPair.explanation}`;
    feedback.className = 'feedback good';
    advanceTimer = window.setTimeout(renderQuestion, 850);
  } else {
    streak = 0;
    button.classList.add('wrong');
    feedback.textContent = `Not quite. ${currentPair.explanation}`;
    feedback.className = 'feedback bad';
  }
  updateStats();
}

choiceButtons.forEach((button) => {
  button.addEventListener('click', () => submitChoice(button));
});

poolCheckboxes.forEach((checkbox) => {
  checkbox.addEventListener('change', (event) => {
    if (!poolCheckboxes.some((cb) => cb.checked)) {
      event.target.checked = true;
      feedback.textContent = 'Keep at least one isomerism pool enabled.';
      feedback.className = 'feedback bad';
      return;
    }
    renderQuestion();
  });
});

minCarbonsInput.addEventListener('change', renderQuestion);
maxCarbonsInput.addEventListener('change', renderQuestion);
skipButton.addEventListener('click', renderQuestion);

document.addEventListener('keydown', (event) => {
  if (event.repeat || event.target instanceof HTMLInputElement) return;
  if (event.key.toLowerCase() === 'q') {
    renderQuestion();
  } else if (['1', '2', '3', '4'].includes(event.key) && !locked) {
    const idx = Number(event.key) - 1;
    if (choiceButtons[idx]) submitChoice(choiceButtons[idx]);
  }
});

renderQuestion();