const parentRoots = [
  'meth', 'eth', 'prop', 'but', 'pent', 'hex', 'hept', 'oct', 'non', 'dec', 'undec', 'dodec',
  'tridec', 'tetradec', 'pentadec', 'hexadec', 'heptadec', 'octadec', 'nonadec', 'eicos',
  'heneicos', 'docos', 'tricos', 'tetracos',
];
const categoryNames = {
  alkanes: 'Alkane',
  branchedAlkanes: 'Branched alkane',
  alkenes: 'Alkene',
  alkynes: 'Alkyne',
  alcohols: 'Alcohol',
  acids: 'Carboxylic acid',
  aldehydes: 'Aldehyde',
  ketones: 'Ketone',
  amines: 'Amine',
  haloalkanes: 'Haloalkane',
  cycloalkanes: 'Cycloalkane',
  aromatics: 'Aromatic hydrocarbon',
};

function makeChainPositions(carbons) {
  const step = Math.min(88, 700 / Math.max(1, carbons - 1));
  const startX = (1000 - step * (carbons - 1)) / 2;
  return Array.from({ length: carbons }, (_, index) => ({ x: startX + index * step, y: 270 + (index % 2 === 0 ? 44 : -44) }));
}

function makeRingPositions(carbons, radius = 105) {
  return Array.from({ length: carbons }, (_, index) => {
    const angle = (2 * Math.PI * index) / carbons - Math.PI / 2;
    return { x: 500 + radius * Math.cos(angle), y: 270 + radius * Math.sin(angle) };
  });
}

function makeLinearQuestion({ family, name, aliases = [], carbonCount, doubleBonds = [], tripleBonds = [], branches = [], hydroxylAt = null, acid = false, carbonylAt = null, amineAt = null, halogens = [] }) {
  const atoms = makeChainPositions(carbonCount).map((position) => ({ element: 'C', ...position }));
  const bonds = Array.from({ length: carbonCount - 1 }, (_, index) => ({
    a: index,
    b: index + 1,
    order: tripleBonds.includes(index + 1) ? 3 : doubleBonds.includes(index + 1) ? 2 : 1,
  }));

  branches.forEach((branch) => {
    const attachment = atoms[branch.at - 1];
    let previousIndex = branch.at - 1;
    for (let index = 0; index < branch.length; index += 1) {
      const direction = branch.direction ?? 1;
      const position = index === 0
        ? { x: attachment.x + direction * 38, y: attachment.y + branch.side * 82 }
        : { x: atoms[previousIndex].x + direction * 72, y: attachment.y + branch.side * (index % 2 === 0 ? 82 : 112) };
      const nextIndex = atoms.length;
      atoms.push({ element: 'C', ...position });
      bonds.push({ a: previousIndex, b: nextIndex, order: 1 });
      previousIndex = nextIndex;
    }
  });

  if (hydroxylAt !== null) {
    const attachment = atoms[hydroxylAt - 1];
    const oxygenIndex = atoms.length;
    atoms.push({ element: 'O', label: 'OH', x: attachment.x, y: attachment.y + 104 });
    bonds.push({ a: hydroxylAt - 1, b: oxygenIndex, order: 1 });
  }

  if (acid || carbonylAt !== null) {
    const carbonIndex = (acid ? carbonCount : carbonylAt) - 1;
    const attachment = atoms[carbonIndex];
    const oxygenIndex = atoms.length;
    atoms.push({ element: 'O', label: 'O', x: attachment.x, y: attachment.y - 100 });
    bonds.push({ a: carbonIndex, b: oxygenIndex, order: 2 });
    if (acid) {
      const hydroxylIndex = atoms.length;
      atoms.push({ element: 'O', label: 'OH', x: attachment.x + 80, y: attachment.y - 45 });
      bonds.push({ a: carbonIndex, b: hydroxylIndex, order: 1 });
    }
  }

  if (amineAt !== null) {
    const attachment = atoms[amineAt - 1];
    const nitrogenIndex = atoms.length;
    atoms.push({ element: 'N', label: 'NH2', x: attachment.x, y: attachment.y + 104 });
    bonds.push({ a: amineAt - 1, b: nitrogenIndex, order: 1 });
  }

  halogens.forEach(({ at, element }) => {
    const attachment = atoms[at - 1];
    const halogenIndex = atoms.length;
    atoms.push({ element, label: element, x: attachment.x, y: attachment.y + 104 });
    bonds.push({ a: at - 1, b: halogenIndex, order: 1 });
  });

  return { family, name, aliases, atoms, bonds, carbons: atoms.filter((atom) => atom.element === 'C').length };
}

function makeCycloalkane(carbons) {
  return {
    family: 'cycloalkanes',
    name: `cyclo${parentRoots[carbons - 1]}ane`,
    aliases: [],
    atoms: makeRingPositions(carbons).map((position) => ({ element: 'C', ...position })),
    bonds: Array.from({ length: carbons }, (_, index) => ({ a: index, b: (index + 1) % carbons, order: 1 })),
    carbons,
  };
}

function makeAromaticQuestion(name, substituentPositions) {
  const atoms = makeRingPositions(6, 105).map((position) => ({ element: 'C', ...position }));
  const bonds = Array.from({ length: 6 }, (_, index) => ({ a: index, b: (index + 1) % 6, order: index % 2 === 0 ? 2 : 1 }));
  substituentPositions.forEach((ringIndex) => {
    const ringPosition = atoms[ringIndex];
    const vectorX = ringPosition.x - 500;
    const vectorY = ringPosition.y - 270;
    const length = Math.hypot(vectorX, vectorY);
    const methylIndex = atoms.length;
    atoms.push({ element: 'C', x: ringPosition.x + (vectorX / length) * 90, y: ringPosition.y + (vectorY / length) * 90 });
    bonds.push({ a: ringIndex, b: methylIndex, order: 1 });
  });
  return { family: 'aromatics', name, aliases: [], atoms, bonds, carbons: atoms.length };
}

const longAlkylBranchQuestions = [3, 4, 6, 8, 10, 12].map((branchLength) => {
  const parentCarbons = branchLength + 11;
  const branchLocant = branchLength + 1;
  const parentRoot = parentRoots[parentCarbons - 1];
  return makeLinearQuestion({
    family: 'branchedAlkanes',
    name: `${branchLocant}-methyl${parentRoot}ane`,
    carbonCount: 12,
    branches: [{ at: 2, length: branchLength, side: -1, direction: -1 }],
  });
});

const questionBank = {
  alkanes: parentRoots.map((root, index) => makeLinearQuestion({ family: 'alkanes', name: `${root}ane`, carbonCount: index + 1 })),
  branchedAlkanes: [
    makeLinearQuestion({ family: 'branchedAlkanes', name: '2-methylpropane', carbonCount: 3, branches: [{ at: 2, length: 1, side: -1 }] }),
    makeLinearQuestion({ family: 'branchedAlkanes', name: '2-methylbutane', carbonCount: 4, branches: [{ at: 2, length: 1, side: -1 }] }),
    makeLinearQuestion({ family: 'branchedAlkanes', name: '3-methylpentane', carbonCount: 5, branches: [{ at: 3, length: 1, side: 1 }] }),
    makeLinearQuestion({ family: 'branchedAlkanes', name: '2,2-dimethylpropane', carbonCount: 3, branches: [{ at: 2, length: 1, side: -1 }, { at: 2, length: 1, side: 1 }] }),
    makeLinearQuestion({ family: 'branchedAlkanes', name: '4-ethyl-3-methylheptane', carbonCount: 7, branches: [{ at: 3, length: 1, side: 1 }, { at: 4, length: 2, side: -1 }] }),
    makeLinearQuestion({ family: 'branchedAlkanes', name: '3-ethyl-4-methylheptane', carbonCount: 7, branches: [{ at: 3, length: 2, side: -1 }, { at: 4, length: 1, side: 1 }] }),
    ...longAlkylBranchQuestions,
  ],
  alkenes: [
    makeLinearQuestion({ family: 'alkenes', name: 'ethene', carbonCount: 2, doubleBonds: [1] }),
    makeLinearQuestion({ family: 'alkenes', name: 'prop-1-ene', aliases: ['propene'], carbonCount: 3, doubleBonds: [1] }),
    makeLinearQuestion({ family: 'alkenes', name: 'but-1-ene', aliases: ['1-butene'], carbonCount: 4, doubleBonds: [1] }),
    makeLinearQuestion({ family: 'alkenes', name: 'but-2-ene', aliases: ['2-butene'], carbonCount: 4, doubleBonds: [2] }),
    makeLinearQuestion({ family: 'alkenes', name: 'pent-1-ene', carbonCount: 5, doubleBonds: [1] }),
    makeLinearQuestion({ family: 'alkenes', name: 'pent-2-ene', carbonCount: 5, doubleBonds: [2] }),
    makeLinearQuestion({ family: 'alkenes', name: 'hex-1-ene', carbonCount: 6, doubleBonds: [1] }),
    makeLinearQuestion({ family: 'alkenes', name: 'hex-2-ene', carbonCount: 6, doubleBonds: [2] }),
    makeLinearQuestion({ family: 'alkenes', name: 'hex-3-ene', carbonCount: 6, doubleBonds: [3] }),
    makeLinearQuestion({ family: 'alkenes', name: 'oct-3-ene', carbonCount: 8, doubleBonds: [3] }),
    makeLinearQuestion({ family: 'alkenes', name: '3-methylbut-1-ene', carbonCount: 4, doubleBonds: [1], branches: [{ at: 3, length: 1, side: 1 }] }),
    makeLinearQuestion({ family: 'alkenes', name: '2-methylbut-2-ene', carbonCount: 4, doubleBonds: [2], branches: [{ at: 2, length: 1, side: -1 }] }),
    makeLinearQuestion({ family: 'alkenes', name: '3-methylpent-1-ene', carbonCount: 5, doubleBonds: [1], branches: [{ at: 3, length: 1, side: 1 }] }),
    makeLinearQuestion({ family: 'alkenes', name: '3-methylpent-2-ene', carbonCount: 5, doubleBonds: [2], branches: [{ at: 3, length: 1, side: 1 }] }),
    makeLinearQuestion({ family: 'alkenes', name: '4-methylpent-2-ene', carbonCount: 5, doubleBonds: [2], branches: [{ at: 4, length: 1, side: -1 }] }),
    makeLinearQuestion({ family: 'alkenes', name: '3,4-dimethylhex-2-ene', carbonCount: 6, doubleBonds: [2], branches: [{ at: 3, length: 1, side: 1 }, { at: 4, length: 1, side: -1 }] }),
    makeLinearQuestion({ family: 'alkenes', name: 'hexa-1,3-diene', carbonCount: 6, doubleBonds: [1, 3] }),
    makeLinearQuestion({ family: 'alkenes', name: 'hexa-1,4-diene', carbonCount: 6, doubleBonds: [1, 4] }),
  ],
  alkynes: [
    makeLinearQuestion({ family: 'alkynes', name: 'ethyne', aliases: ['acetylene'], carbonCount: 2, tripleBonds: [1] }),
    makeLinearQuestion({ family: 'alkynes', name: 'prop-1-yne', aliases: ['propyne'], carbonCount: 3, tripleBonds: [1] }),
    makeLinearQuestion({ family: 'alkynes', name: 'but-1-yne', aliases: ['1-butyne'], carbonCount: 4, tripleBonds: [1] }),
    makeLinearQuestion({ family: 'alkynes', name: 'but-2-yne', aliases: ['2-butyne'], carbonCount: 4, tripleBonds: [2] }),
    makeLinearQuestion({ family: 'alkynes', name: '3-methylbut-1-yne', carbonCount: 4, tripleBonds: [1], branches: [{ at: 3, length: 1, side: 1 }] }),
  ],
  alcohols: [
    makeLinearQuestion({ family: 'alcohols', name: 'methanol', carbonCount: 1, hydroxylAt: 1 }),
    makeLinearQuestion({ family: 'alcohols', name: 'ethanol', carbonCount: 2, hydroxylAt: 2 }),
    makeLinearQuestion({ family: 'alcohols', name: 'propan-1-ol', aliases: ['1-propanol'], carbonCount: 3, hydroxylAt: 1 }),
    makeLinearQuestion({ family: 'alcohols', name: 'propan-2-ol', aliases: ['2-propanol'], carbonCount: 3, hydroxylAt: 2 }),
    makeLinearQuestion({ family: 'alcohols', name: '2-methylpropan-2-ol', aliases: ['2-methyl-2-propanol'], carbonCount: 3, hydroxylAt: 2, branches: [{ at: 2, length: 1, side: -1 }] }),
  ],
  acids: [
    makeLinearQuestion({ family: 'acids', name: 'methanoic acid', carbonCount: 1, acid: true }),
    makeLinearQuestion({ family: 'acids', name: 'ethanoic acid', aliases: ['acetic acid'], carbonCount: 2, acid: true }),
    makeLinearQuestion({ family: 'acids', name: 'propanoic acid', aliases: ['propionic acid'], carbonCount: 3, acid: true }),
    makeLinearQuestion({ family: 'acids', name: 'butanoic acid', carbonCount: 4, acid: true }),
    makeLinearQuestion({ family: 'acids', name: '2-methylpropanoic acid', carbonCount: 3, branches: [{ at: 2, length: 1, side: -1 }], acid: true }),
  ],
  aldehydes: [
    makeLinearQuestion({ family: 'aldehydes', name: 'methanal', carbonCount: 1, carbonylAt: 1 }),
    makeLinearQuestion({ family: 'aldehydes', name: 'ethanal', aliases: ['acetaldehyde'], carbonCount: 2, carbonylAt: 2 }),
    makeLinearQuestion({ family: 'aldehydes', name: 'propanal', carbonCount: 3, carbonylAt: 3 }),
    makeLinearQuestion({ family: 'aldehydes', name: 'butanal', carbonCount: 4, carbonylAt: 4 }),
    makeLinearQuestion({ family: 'aldehydes', name: '2-methylpropanal', carbonCount: 3, branches: [{ at: 2, length: 1, side: -1 }], carbonylAt: 3 }),
  ],
  ketones: [
    makeLinearQuestion({ family: 'ketones', name: 'propanone', aliases: ['acetone'], carbonCount: 3, carbonylAt: 2 }),
    makeLinearQuestion({ family: 'ketones', name: 'butan-2-one', aliases: ['2-butanone'], carbonCount: 4, carbonylAt: 2 }),
    makeLinearQuestion({ family: 'ketones', name: 'pentan-2-one', carbonCount: 5, carbonylAt: 2 }),
    makeLinearQuestion({ family: 'ketones', name: 'pentan-3-one', carbonCount: 5, carbonylAt: 3 }),
    makeLinearQuestion({ family: 'ketones', name: '4-methylpentan-2-one', carbonCount: 5, carbonylAt: 2, branches: [{ at: 4, length: 1, side: 1 }] }),
  ],
  amines: [
    makeLinearQuestion({ family: 'amines', name: 'methanamine', aliases: ['methylamine'], carbonCount: 1, amineAt: 1 }),
    makeLinearQuestion({ family: 'amines', name: 'ethanamine', aliases: ['ethylamine'], carbonCount: 2, amineAt: 2 }),
    makeLinearQuestion({ family: 'amines', name: 'propan-1-amine', carbonCount: 3, amineAt: 1 }),
    makeLinearQuestion({ family: 'amines', name: 'propan-2-amine', carbonCount: 3, amineAt: 2 }),
    makeLinearQuestion({ family: 'amines', name: '2-methylpropan-1-amine', carbonCount: 3, amineAt: 1, branches: [{ at: 2, length: 1, side: -1 }] }),
  ],
  haloalkanes: [
    makeLinearQuestion({ family: 'haloalkanes', name: 'chloromethane', carbonCount: 1, halogens: [{ at: 1, element: 'Cl' }] }),
    makeLinearQuestion({ family: 'haloalkanes', name: 'bromoethane', aliases: ['1-bromoethane'], carbonCount: 2, halogens: [{ at: 1, element: 'Br' }] }),
    makeLinearQuestion({ family: 'haloalkanes', name: '1-chloropropane', carbonCount: 3, halogens: [{ at: 1, element: 'Cl' }] }),
    makeLinearQuestion({ family: 'haloalkanes', name: '2-bromobutane', carbonCount: 4, halogens: [{ at: 2, element: 'Br' }] }),
    makeLinearQuestion({ family: 'haloalkanes', name: '1-bromo-2-methylpropane', carbonCount: 3, halogens: [{ at: 1, element: 'Br' }], branches: [{ at: 2, length: 1, side: 1 }] }),
  ],
  cycloalkanes: [3, 4, 5, 6, 7, 8].map(makeCycloalkane),
  aromatics: [
    makeAromaticQuestion('benzene', []),
    makeAromaticQuestion('methylbenzene', [0]),
    makeAromaticQuestion('1,2-dimethylbenzene', [0, 1]),
    makeAromaticQuestion('1,3-dimethylbenzene', [0, 2]),
    makeAromaticQuestion('1,4-dimethylbenzene', [0, 3]),
  ],
};

const allQuestions = Object.values(questionBank).flat();
const diagram = document.querySelector('#skeletal-diagram');
const feedback = document.querySelector('#feedback');
const note = document.querySelector('#question-note');
const answerForm = document.querySelector('#answer-form');
const answerEntry = document.querySelector('#answer-entry');
const typeSelect = document.querySelector('#question-type');
const skipButton = document.querySelector('#skip-question');
const diagramViewHint = document.querySelector('#diagram-view-hint');
const diagramFrame = document.querySelector('.naming-skeletal-frame');
const diagramThemeToggle = document.querySelector('#diagram-theme-toggle');

let current;
let score = 0;
let streak = 0;
let answered = 0;
let roundNumber = 0;
let locked = false;
let lastQuestionName = '';
let advanceTimer = null;
let diagramView = 'skeletal';

function shuffle(items) {
  return [...items].sort(() => Math.random() - 0.5);
}

function drawQuestion(item) {
  const segments = item.bonds.map((bond) => {
    const first = item.atoms[bond.a];
    const second = item.atoms[bond.b];
    const dx = second.x - first.x;
    const dy = second.y - first.y;
    const length = Math.hypot(dx, dy) || 1;
    const offsetX = (-dy / length) * 5;
    const offsetY = (dx / length) * 5;
    const lines = Array.from({ length: bond.order }, (_, index) => index - (bond.order - 1) / 2);
    return lines.map((offset) => `<line x1="${first.x + offsetX * offset}" y1="${first.y + offsetY * offset}" x2="${second.x + offsetX * offset}" y2="${second.y + offsetY * offset}"/>`).join('');
  }).join('');
  const category = categoryNames[item.family].toLowerCase();
  const article = /^[aeiou]/.test(category) ? 'an' : 'a';
  document.querySelector('#question-category').textContent = categoryNames[item.family];
  const bondMarkup = diagramView === 'skeletal'
    ? `<g class="skeletal-name-bonds">${segments}</g>`
    : `<g class="structural-name-bonds">${segments}</g>`;
  const labels = item.atoms.map((atom, index) => {
    if (diagramView === 'skeletal') {
      return atom.element === 'C'
        ? ''
        : `<text class="skeletal-name-label" x="${atom.x}" y="${atom.y + 5}">${atom.label ?? atom.element}</text>`;
    }

    const valence = item.bonds.reduce((sum, bond) => {
      if (bond.a === index || bond.b === index) return sum + bond.order;
      return sum;
    }, 0);
    const hydrogenCount = Math.max(0, (atom.element === 'C' ? 4 : atom.element === 'O' ? 2 : atom.element === 'N' ? 3 : 1) - valence);
    const formula = `${atom.element}${hydrogenCount ? `H${hydrogenCount === 1 ? '' : ['₀', '₁', '₂', '₃', '₄'][hydrogenCount] ?? hydrogenCount}` : ''}`;
    return `<text class="structural-name-label" x="${atom.x}" y="${atom.y + 7}">${formula}</text>`;
  }).join('');

  diagram.innerHTML = `${bondMarkup}<g>${labels}</g>`;
  const labelPadding = diagramView === 'structural' ? 58 : 0;
  const padding = 80 + labelPadding;
  const minX = Math.min(...item.atoms.map((atom) => atom.x)) - padding;
  const maxX = Math.max(...item.atoms.map((atom) => atom.x)) + padding;
  const minY = Math.min(...item.atoms.map((atom) => atom.y)) - padding;
  const maxY = Math.max(...item.atoms.map((atom) => atom.y)) + padding;
  diagram.setAttribute('viewBox', `${minX} ${minY} ${maxX - minX} ${maxY - minY}`);
  diagram.setAttribute(
    'aria-label',
    `${diagramView === 'skeletal' ? 'Skeletal' : 'Structural'} formula for ${article} ${category} with ${item.carbons} carbon${item.carbons === 1 ? '' : 's'}`,
  );
  diagramViewHint.textContent = diagramView === 'skeletal'
    ? 'Skeletal formula · press Tab to show structural formula'
    : 'Structural formula · press Tab to show skeletal formula';
}

function nextQuestion() {
  if (advanceTimer !== null) clearTimeout(advanceTimer);
  advanceTimer = null;
  const selectedType = typeSelect.value;
  const pool = selectedType === 'all' ? allQuestions : questionBank[selectedType];
  const choices = pool.filter((item) => item.name !== lastQuestionName);
  const available = choices.length ? choices : pool;
  current = available[Math.floor(Math.random() * available.length)];
  lastQuestionName = current.name;
  roundNumber += 1;
  diagramView = 'skeletal';
  drawQuestion(current);
  feedback.textContent = '';
  feedback.className = 'feedback';
  note.textContent = 'Identify the parent chain, number it, then build the name.';
  answerEntry.value = '';
  locked = false;
  document.querySelector('#round-label').textContent = `round ${String(roundNumber).padStart(2, '0')}`;
}

function normaliseName(value) {
  return value.trim().toLowerCase().replace(/[\s-]/g, '');
}

function submitAnswer(value) {
  if (locked) return;
  const submittedName = normaliseName(value);
  if (!submittedName) return;
  locked = true;
  answered += 1;

  const acceptedNames = [current.name, ...current.aliases].map(normaliseName);
  const correct = acceptedNames.includes(submittedName);
  if (correct) {
    score += 1;
    streak += 1;
    feedback.textContent = streak > 1 ? `Correct. ${streak} in a row.` : 'Correct. Nice start.';
    feedback.className = 'feedback good';
    note.textContent = submittedName === normaliseName(current.name)
      ? `Systematic name: ${current.name}.`
      : `Accepted alternative. Systematic name: ${current.name}.`;
  } else {
    streak = 0;
    feedback.textContent = `Not quite. The systematic name is ${current.name}. This question will stay here; skip when ready.`;
    feedback.className = 'feedback bad';
    note.textContent = 'Check the parent chain, locants, and suffix in the memory sheet.';
  }

  document.querySelector('#score').textContent = score;
  document.querySelector('#streak').textContent = streak;
  document.querySelector('#accuracy').textContent = `${Math.round((score / answered) * 100)}%`;
  if (correct) {
    advanceTimer = setTimeout(nextQuestion, 1900);
  }
}

answerForm.addEventListener('submit', (event) => {
  event.preventDefault();
  submitAnswer(answerEntry.value);
});

typeSelect.addEventListener('change', () => {
  lastQuestionName = '';
  nextQuestion();
});

skipButton.addEventListener('click', nextQuestion);

diagramThemeToggle.addEventListener('click', () => {
  const darkMode = diagramFrame.classList.toggle('diagram-dark');
  diagramThemeToggle.setAttribute('aria-pressed', String(darkMode));
  diagramThemeToggle.textContent = darkMode ? 'Light diagram' : 'Dark diagram';
});

document.addEventListener('keydown', (event) => {
  const target = event.target;
  if (event.key === 'Tab' && !event.ctrlKey && !event.altKey && !event.metaKey) {
    event.preventDefault();
    diagramView = diagramView === 'skeletal' ? 'structural' : 'skeletal';
    if (current) drawQuestion(current);
    return;
  }

  if (
    event.key.toLowerCase() !== 'n' ||
    event.ctrlKey ||
    event.altKey ||
    event.metaKey ||
    event.repeat ||
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement ||
    (target instanceof HTMLElement && target.isContentEditable)
  ) {
    return;
  }

  event.preventDefault();
  nextQuestion();
});

nextQuestion();