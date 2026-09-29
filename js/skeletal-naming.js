const parentRoots = [
  'meth', 'eth', 'prop', 'but', 'pent', 'hex', 'hept', 'oct', 'non', 'dec', 'undec', 'dodec',
  'tridec', 'tetradec', 'pentadec', 'hexadec', 'heptadec', 'octadec', 'nonadec', 'eicos',
  'heneicos', 'docos', 'tricos', 'tetracos',
];
const categoryNames = {
  alkanes: 'Alkane',
  branchedAlkanes: 'Branched alkane',
  multiplicativePrefixes: 'Repeated prefixes and bonds',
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
  alkanes: HydrocarbonRandomizer.alkanes.map(({ name, carbons }) => makeLinearQuestion({ family: 'alkanes', name, carbonCount: carbons })),
  branchedAlkanes: [
    makeLinearQuestion({ family: 'branchedAlkanes', name: '2-methylpropane', carbonCount: 3, branches: [{ at: 2, length: 1, side: -1 }] }),
    makeLinearQuestion({ family: 'branchedAlkanes', name: '2-methylbutane', carbonCount: 4, branches: [{ at: 2, length: 1, side: -1 }] }),
    makeLinearQuestion({ family: 'branchedAlkanes', name: '3-methylpentane', carbonCount: 5, branches: [{ at: 3, length: 1, side: 1 }] }),
    makeLinearQuestion({ family: 'branchedAlkanes', name: '2,2-dimethylpropane', carbonCount: 3, branches: [{ at: 2, length: 1, side: -1 }, { at: 2, length: 1, side: 1 }] }),
    makeLinearQuestion({ family: 'branchedAlkanes', name: '4-ethyl-3-methylheptane', carbonCount: 7, branches: [{ at: 3, length: 1, side: 1 }, { at: 4, length: 2, side: -1 }] }),
    makeLinearQuestion({ family: 'branchedAlkanes', name: '3-ethyl-4-methylheptane', carbonCount: 7, branches: [{ at: 3, length: 2, side: -1 }, { at: 4, length: 1, side: 1 }] }),
    ...longAlkylBranchQuestions,
  ],
  multiplicativePrefixes: [
    makeLinearQuestion({ family: 'multiplicativePrefixes', name: '2,2-dimethylbutane', carbonCount: 4, branches: [{ at: 2, length: 1, side: -1 }, { at: 2, length: 1, side: 1 }] }),
    makeLinearQuestion({ family: 'multiplicativePrefixes', name: '2,3-dimethylbutane', carbonCount: 4, branches: [{ at: 2, length: 1, side: -1 }, { at: 3, length: 1, side: 1 }] }),
    makeLinearQuestion({ family: 'multiplicativePrefixes', name: '3,3-dimethylpentane', carbonCount: 5, branches: [{ at: 3, length: 1, side: -1 }, { at: 3, length: 1, side: 1 }] }),
    makeLinearQuestion({ family: 'multiplicativePrefixes', name: '2,4-dimethylhexane', carbonCount: 6, branches: [{ at: 2, length: 1, side: -1 }, { at: 4, length: 1, side: 1 }] }),
    makeLinearQuestion({ family: 'multiplicativePrefixes', name: '2,2,3-trimethylbutane', carbonCount: 4, branches: [{ at: 2, length: 1, side: -1 }, { at: 2, length: 1, side: 1 }, { at: 3, length: 1, side: 1 }] }),
    makeLinearQuestion({ family: 'multiplicativePrefixes', name: '2,3,4-trimethylpentane', carbonCount: 5, branches: [{ at: 2, length: 1, side: -1 }, { at: 3, length: 1, side: 1 }, { at: 4, length: 1, side: -1 }] }),
    makeLinearQuestion({ family: 'multiplicativePrefixes', name: 'hexa-1,3-diene', carbonCount: 6, doubleBonds: [1, 3] }),
    makeLinearQuestion({ family: 'multiplicativePrefixes', name: 'hepta-1,4-diene', carbonCount: 7, doubleBonds: [1, 4] }),
    makeLinearQuestion({ family: 'multiplicativePrefixes', name: 'octa-1,3,5-triene', carbonCount: 8, doubleBonds: [1, 3, 5] }),
    makeLinearQuestion({ family: 'multiplicativePrefixes', name: 'nona-1,3,6-triene', carbonCount: 9, doubleBonds: [1, 3, 6] }),
    makeLinearQuestion({ family: 'multiplicativePrefixes', name: 'deca-1,3,5,7-tetraene', carbonCount: 10, doubleBonds: [1, 3, 5, 7] }),
    makeLinearQuestion({ family: 'multiplicativePrefixes', name: 'undeca-1,3,5,8-tetraene', carbonCount: 11, doubleBonds: [1, 3, 5, 8] }),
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
    makeLinearQuestion({ family: 'aldehydes', name: 'pentanal', carbonCount: 5, carbonylAt: 5 }),
    makeLinearQuestion({ family: 'aldehydes', name: 'hexanal', carbonCount: 6, carbonylAt: 6 }),
    makeLinearQuestion({ family: 'aldehydes', name: '2-methylbutanal', carbonCount: 4, branches: [{ at: 3, length: 1, side: -1 }], carbonylAt: 4 }),
    makeLinearQuestion({ family: 'aldehydes', name: '3-methylbutanal', carbonCount: 4, branches: [{ at: 2, length: 1, side: 1 }], carbonylAt: 4 }),
    makeLinearQuestion({ family: 'aldehydes', name: '2,2-dimethylpropanal', carbonCount: 3, branches: [{ at: 2, length: 1, side: -1 }, { at: 2, length: 1, side: 1 }], carbonylAt: 3 }),
    makeLinearQuestion({ family: 'aldehydes', name: '3-methylpentanal', carbonCount: 5, branches: [{ at: 3, length: 1, side: -1 }], carbonylAt: 5 }),
  ],
  ketones: [
    makeLinearQuestion({ family: 'ketones', name: 'propanone', aliases: ['acetone'], carbonCount: 3, carbonylAt: 2 }),
    makeLinearQuestion({ family: 'ketones', name: 'butan-2-one', aliases: ['2-butanone'], carbonCount: 4, carbonylAt: 2 }),
    makeLinearQuestion({ family: 'ketones', name: 'pentan-2-one', carbonCount: 5, carbonylAt: 2 }),
    makeLinearQuestion({ family: 'ketones', name: 'pentan-3-one', carbonCount: 5, carbonylAt: 3 }),
    makeLinearQuestion({ family: 'ketones', name: '4-methylpentan-2-one', carbonCount: 5, carbonylAt: 2, branches: [{ at: 4, length: 1, side: 1 }] }),
    makeLinearQuestion({ family: 'ketones', name: 'hexan-2-one', carbonCount: 6, carbonylAt: 2 }),
    makeLinearQuestion({ family: 'ketones', name: 'hexan-3-one', carbonCount: 6, carbonylAt: 3 }),
    makeLinearQuestion({ family: 'ketones', name: 'heptan-2-one', carbonCount: 7, carbonylAt: 2 }),
    makeLinearQuestion({ family: 'ketones', name: 'heptan-3-one', carbonCount: 7, carbonylAt: 3 }),
    makeLinearQuestion({ family: 'ketones', name: '3-methylbutan-2-one', carbonCount: 4, carbonylAt: 2, branches: [{ at: 3, length: 1, side: -1 }] }),
    makeLinearQuestion({ family: 'ketones', name: '3-methylpentan-2-one', carbonCount: 5, carbonylAt: 2, branches: [{ at: 3, length: 1, side: 1 }] }),
    makeLinearQuestion({ family: 'ketones', name: '3,3-dimethylbutan-2-one', carbonCount: 4, carbonylAt: 2, branches: [{ at: 3, length: 1, side: -1 }, { at: 3, length: 1, side: 1 }] }),
    makeLinearQuestion({ family: 'ketones', name: '4-methylpentan-3-one', carbonCount: 5, carbonylAt: 3, branches: [{ at: 4, length: 1, side: -1 }] }),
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
    makeLinearQuestion({ family: 'haloalkanes', name: '1-fluoropropane', carbonCount: 3, halogens: [{ at: 1, element: 'F' }] }),
    makeLinearQuestion({ family: 'haloalkanes', name: '1-chloropropane', carbonCount: 3, halogens: [{ at: 1, element: 'Cl' }] }),
    makeLinearQuestion({ family: 'haloalkanes', name: '2-chloropropane', carbonCount: 3, halogens: [{ at: 2, element: 'Cl' }] }),
    makeLinearQuestion({ family: 'haloalkanes', name: '1-iodobutane', carbonCount: 4, halogens: [{ at: 1, element: 'I' }] }),
    makeLinearQuestion({ family: 'haloalkanes', name: '1-chloro-2-fluoroethane', carbonCount: 2, halogens: [{ at: 1, element: 'Cl' }, { at: 2, element: 'F' }] }),
    makeLinearQuestion({ family: 'haloalkanes', name: '1-bromo-2-chloroethane', carbonCount: 2, halogens: [{ at: 1, element: 'Br' }, { at: 2, element: 'Cl' }] }),
    makeLinearQuestion({ family: 'haloalkanes', name: '1,2-dibromoethane', carbonCount: 2, halogens: [{ at: 1, element: 'Br' }, { at: 2, element: 'Br' }] }),
    makeLinearQuestion({ family: 'haloalkanes', name: '1-bromo-3-chloropropane', carbonCount: 3, halogens: [{ at: 1, element: 'Br' }, { at: 3, element: 'Cl' }] }),
    makeLinearQuestion({ family: 'haloalkanes', name: '1-fluoro-2-iodobutane', carbonCount: 4, halogens: [{ at: 1, element: 'F' }, { at: 2, element: 'I' }] }),
    makeLinearQuestion({ family: 'haloalkanes', name: '2-bromobutane', carbonCount: 4, halogens: [{ at: 2, element: 'Br' }] }),
    makeLinearQuestion({ family: 'haloalkanes', name: '1-bromo-2-methylpropane', carbonCount: 3, halogens: [{ at: 1, element: 'Br' }], branches: [{ at: 2, length: 1, side: 1 }] }),
    makeLinearQuestion({ family: 'haloalkanes', name: '2-bromo-2-methylpropane', carbonCount: 3, halogens: [{ at: 2, element: 'Br' }], branches: [{ at: 2, length: 1, side: -1 }] }),
    makeLinearQuestion({ family: 'haloalkanes', name: '2-bromo-3-chloro-4-fluoropentane', carbonCount: 5, halogens: [{ at: 2, element: 'Br' }, { at: 3, element: 'Cl' }, { at: 4, element: 'F' }] }),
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

const diagram = document.querySelector('#skeletal-diagram');
const feedback = document.querySelector('#feedback');
const note = document.querySelector('#question-note');
const answerForm = document.querySelector('#answer-form');
const answerEntry = document.querySelector('#answer-entry');
const atomCountForm = document.querySelector('#atom-count-form');
const atomCountFields = document.querySelector('#atom-count-fields');
const typeCheckboxes = document.querySelectorAll('.practice-set-list input[type="checkbox"]');
const skipButton = document.querySelector('#skip-question');
const diagramViewHint = document.querySelector('#diagram-view-hint');
const diagramFrame = document.querySelector('.naming-skeletal-frame');
const diagramThemeToggle = document.querySelector('#diagram-theme-toggle');
const zoomInButton = document.querySelector('#diagram-zoom-in');
const zoomOutButton = document.querySelector('#diagram-zoom-out');
const skeletalView = document.querySelector('#skeletal-view');
const drawingView = document.querySelector('#drawing-view');
const drawerCanvas = document.querySelector('#naming-structure-canvas');
const drawerContext = drawerCanvas.getContext('2d');
const drawerPrompt = document.querySelector('#drawer-atom-prompt');
const drawerPromptElement = document.querySelector('#drawer-prompt-element');
const drawerPromptCancel = document.querySelector('#drawer-prompt-cancel');
const drawerStatus = document.querySelector('#drawer-status');
const drawerCounts = document.querySelector('#drawer-counts');
const drawerPlaceButton = document.querySelector('#drawer-place-atom');
const drawerClearButton = document.querySelector('#drawer-clear');
const drawerCheckButton = document.querySelector('#drawer-check');
const drawerThemeToggle = document.querySelector('#drawer-theme-toggle');
const drawerArrowListen = document.querySelector('#drawer-arrow-listen');

let current;
let score = 0;
let streak = 0;
let answered = 0;
let roundNumber = 0;
let locked = false;
let answeredThisRound = false;
let lastQuestionName = '';
let answerMode = 'name';
let advanceTimer = null;
let drawerNodes = [];
let drawerBonds = [];
let nextDrawerNodeId = 1;
let selectedDrawerNodeId = null;
let placingElement = false;
let pendingDrawerPoint = null;
let pendingEditNodeId = null;
let selectedBondMode = 'add';
let lastNavigationNodeId = null;
let pendingSelectAfterPlace = false;
let arrowTimer = null;
let arrowDirections = new Set();
let arrowOriginId = null;
let forceNewAtomOnArrow = false;
let cameraX = 0;
let cameraY = 0;
let panStart = null;
let darkDrawing = true;
let selectedNavigationBond = null;
let zoomLevel = 1;
let diagramBaseViewBox = null;
let drawerZoomFocus = { x: drawerCanvas.width / 2, y: drawerCanvas.height / 2 };
const MIN_ZOOM = 0.6;
const MAX_ZOOM = 3;
const ZOOM_STEP = 1.2;
const atomClearance = 4;
const placementTolerance = 0.001;
const directionKeys = {
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
};
const elementData = new Map([
  ['H', 1.008], ['He', 4.0026], ['Li', 6.94], ['Be', 9.0122], ['B', 10.81], ['C', 12.011], ['N', 14.007], ['O', 15.999], ['F', 18.998], ['Ne', 20.180],
  ['Na', 22.990], ['Mg', 24.305], ['Al', 26.982], ['Si', 28.085], ['P', 30.974], ['S', 32.06], ['Cl', 35.45], ['Ar', 39.948], ['K', 39.098], ['Ca', 40.078],
  ['Sc', 44.956], ['Ti', 47.867], ['V', 50.942], ['Cr', 51.996], ['Mn', 54.938], ['Fe', 55.845], ['Co', 58.933], ['Ni', 58.693], ['Cu', 63.546], ['Zn', 65.38],
  ['Ga', 69.723], ['Ge', 72.630], ['As', 74.922], ['Se', 78.971], ['Br', 79.904], ['Kr', 83.798], ['Rb', 85.468], ['Sr', 87.62], ['Y', 88.906], ['Zr', 91.224],
  ['Nb', 92.906], ['Mo', 95.95], ['Tc', 98], ['Ru', 101.07], ['Rh', 102.906], ['Pd', 106.42], ['Ag', 107.868], ['Cd', 112.414], ['In', 114.818], ['Sn', 118.710],
  ['Sb', 121.760], ['Te', 127.60], ['I', 126.904], ['Xe', 131.293], ['Cs', 132.905], ['Ba', 137.327], ['La', 138.905], ['Ce', 140.116], ['Pr', 140.908], ['Nd', 144.242],
  ['Pm', 145], ['Sm', 150.36], ['Eu', 151.964], ['Gd', 157.25], ['Tb', 158.925], ['Dy', 162.500], ['Ho', 164.930], ['Er', 167.259], ['Tm', 168.934], ['Yb', 173.045],
  ['Lu', 174.967], ['Hf', 178.49], ['Ta', 180.948], ['W', 183.84], ['Re', 186.207], ['Os', 190.23], ['Ir', 192.217], ['Pt', 195.084], ['Au', 196.967], ['Hg', 200.592],
  ['Tl', 204.38], ['Pb', 207.2], ['Bi', 208.980], ['Po', 209], ['At', 210], ['Rn', 222], ['Fr', 223], ['Ra', 226], ['Ac', 227], ['Th', 232.038],
  ['Pa', 231.036], ['U', 238.029], ['Np', 237], ['Pu', 244], ['Am', 243], ['Cm', 247], ['Bk', 247], ['Cf', 251], ['Es', 252], ['Fm', 257],
  ['Md', 258], ['No', 259], ['Lr', 266], ['Rf', 267], ['Db', 268], ['Sg', 269], ['Bh', 270], ['Hs', 277], ['Mt', 278], ['Ds', 281],
  ['Rg', 282], ['Cn', 285], ['Nh', 286], ['Fl', 289], ['Mc', 290], ['Lv', 293], ['Ts', 294], ['Og', 294],
].map(([symbol, relativeAtomicMass], index) => [
  symbol,
  { atomicNumber: index + 1, relativeAtomicMass },
]));

function atomRadius(element) {
  const data = elementData.get(element);
  if (!data) throw new Error(`Missing element data for ${element}.`);
  return Math.min(20, 2.5 + (1.8 * Math.sqrt(data.relativeAtomicMass)) + (0.02 * data.atomicNumber));
}

const elementColors = {
  H: '#d8e3ee',
  C: '#64717b',
  N: '#4c84dc',
  O: '#df5b59',
  F: '#52ae73',
  Cl: '#4dba70',
  Br: '#a45c43',
  I: '#8960c7',
  P: '#e39b38',
  S: '#d7bd42',
};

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
  const labels = item.atoms.map((atom) => atom.element === 'C' ? '' : `<text class="skeletal-name-label" x="${atom.x}" y="${atom.y + 5}">${atom.label ?? atom.element}</text>`).join('');
  diagram.innerHTML = `<g class="skeletal-name-bonds">${segments}</g><g>${labels}</g>`;
  const padding = 80;
  const minX = Math.min(...item.atoms.map((atom) => atom.x)) - padding;
  const maxX = Math.max(...item.atoms.map((atom) => atom.x)) + padding;
  const minY = Math.min(...item.atoms.map((atom) => atom.y)) - padding;
  const maxY = Math.max(...item.atoms.map((atom) => atom.y)) + padding;
  diagramBaseViewBox = { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
  updateDiagramZoom();
  diagram.setAttribute(
    'aria-label',
    `Skeletal formula for ${article} ${category} with ${item.carbons} carbon${item.carbons === 1 ? '' : 's'}`,
  );
  diagramViewHint.textContent = 'Skeletal question · press Tab to draw the structural formula';
}

function updateDiagramZoom() {
  if (!diagramBaseViewBox) return;
  const width = diagramBaseViewBox.width / zoomLevel;
  const height = diagramBaseViewBox.height / zoomLevel;
  const x = diagramBaseViewBox.x + (diagramBaseViewBox.width - width) / 2;
  const y = diagramBaseViewBox.y + (diagramBaseViewBox.height - height) / 2;
  diagram.setAttribute('viewBox', `${x} ${y} ${width} ${height}`);
}

function centerDrawerZoomOnCompound() {
  if (!drawerNodes.length) {
    drawerZoomFocus = { x: drawerCanvas.width / 2, y: drawerCanvas.height / 2 };
    return;
  }
  const minX = Math.min(...drawerNodes.map((node) => node.x));
  const maxX = Math.max(...drawerNodes.map((node) => node.x));
  const minY = Math.min(...drawerNodes.map((node) => node.y));
  const maxY = Math.max(...drawerNodes.map((node) => node.y));
  drawerZoomFocus = { x: (minX + maxX) / 2, y: (minY + maxY) / 2 };
}

function setZoom(direction) {
  const nextZoom = direction > 0 ? zoomLevel * ZOOM_STEP : zoomLevel / ZOOM_STEP;
  zoomLevel = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, nextZoom));
  cameraX = 0;
  cameraY = 0;
  centerDrawerZoomOnCompound();
  updateDiagramZoom();
  drawDrawerCanvas();
}

function nextQuestion() {
  if (advanceTimer !== null) clearTimeout(advanceTimer);
  advanceTimer = null;
  const pool = [...typeCheckboxes]
    .filter((checkbox) => checkbox.checked)
    .flatMap((checkbox) => questionBank[checkbox.value]);
  current = HydrocarbonRandomizer.pick(pool, (item) => item.name, lastQuestionName);
  lastQuestionName = current.name;
  roundNumber += 1;
  zoomLevel = 1;
  drawerZoomFocus = { x: drawerCanvas.width / 2, y: drawerCanvas.height / 2 };
  skeletalView.hidden = false;
  answerForm.hidden = false;
  atomCountForm.hidden = true;
  drawingView.hidden = true;
  answerMode = 'name';
  drawQuestion(current);
  renderAtomCountFields(current);
  drawerNodes = [];
  drawerBonds = [];
  nextDrawerNodeId = 1;
  selectedDrawerNodeId = null;
  selectedBondMode = 'add';
  selectedNavigationBond = null;
  placingElement = false;
  lastNavigationNodeId = null;
  cameraX = 0;
  cameraY = 0;
  cancelArrowListen();
  closeDrawerPrompt();
  drawerCanvas.setAttribute('aria-label', `Draw the structural formula for ${categoryNames[current.family].toLowerCase()}. Right-click to add or edit atoms; use arrow keys to navigate and extend the structure.`);
  drawerStatus.textContent = 'Right-click to place an atom. Select an atom, then use arrow keys to extend the structure. Middle-click to pan.';
  document.querySelector('#drawer-wrap').classList.toggle('drawing-dark', darkDrawing);
  drawerThemeToggle.setAttribute('aria-pressed', String(darkDrawing));
  drawerThemeToggle.textContent = darkDrawing ? 'Light drawing' : 'Dark drawing';
  drawDrawerCanvas();
  feedback.textContent = '';
  feedback.className = 'feedback';
  note.textContent = current.family === 'multiplicativePrefixes'
    ? 'Repeated groups: di- = 2, tri- = 3; repeated double bonds use -diene, -triene, or -tetraene. Include every locant.'
    : 'Identify the parent chain, number it, then build the name.';
  answerEntry.value = '';
  locked = false;
  answeredThisRound = false;
  document.querySelector('#round-label').textContent = `round ${String(roundNumber).padStart(2, '0')}`;
  diagram.focus();
}

function normaliseName(value) {
  return value.trim().toLowerCase().replace(/[\s-]/g, '');
}

function countAtoms(question) {
  const counts = {};
  let hydrogens = 0;
  question.atoms.forEach((atom, atomIndex) => {
    counts[atom.element] = (counts[atom.element] ?? 0) + 1;
    const labelledHydrogens = atom.label?.match(/H(\d*)/);
    if (labelledHydrogens) hydrogens += Number(labelledHydrogens[1] || 1);
    if (atom.element === 'C') {
      const bondOrder = question.bonds
        .filter((bond) => bond.a === atomIndex || bond.b === atomIndex)
        .reduce((total, bond) => total + bond.order, 0);
      hydrogens += Math.max(0, 4 - bondOrder);
    }
  });
  if (hydrogens) counts.H = hydrogens;
  return Object.fromEntries(Object.entries(counts).sort(([first], [second]) => {
    if (first === 'C') return -1;
    if (second === 'C') return 1;
    if (first === 'H') return -1;
    if (second === 'H') return 1;
    return first.localeCompare(second);
  }));
}

function renderAtomCountFields(question) {
  const counts = countAtoms(question);
  atomCountFields.replaceChildren();
  Object.keys(counts).forEach((element) => {
    const label = document.createElement('label');
    label.className = 'atom-count-field';
    label.textContent = element;
    const input = document.createElement('input');
    input.type = 'number';
    input.min = '0';
    input.step = '1';
    input.required = true;
    input.inputMode = 'numeric';
    input.setAttribute('aria-label', `${element} atom count`);
    label.append(input);
    atomCountFields.append(label);
  });
}

function submitAtomCounts() {
  if (locked) {
    feedback.textContent = 'This round is already scored. Skip when ready for the next question.';
    feedback.className = 'feedback good';
    return;
  }
  const expectedCounts = countAtoms(current);
  const correct = [...atomCountFields.querySelectorAll('input')].every((input) => (
    Number(input.value) === expectedCounts[input.closest('label').firstChild.textContent]
  ));
  if (!answeredThisRound) {
    answered += 1;
    answeredThisRound = true;
  }
  if (correct) {
    locked = true;
    score += 1;
    streak += 1;
    feedback.textContent = streak > 1 ? `Correct. ${streak} in a row.` : 'Correct. Every atom counted.';
    feedback.className = 'feedback good';
    note.textContent = `Atom counts: ${Object.entries(expectedCounts).map(([element, count]) => `${element} ${count}`).join(', ')}.`;
    advanceTimer = setTimeout(nextQuestion, 1900);
  } else {
    streak = 0;
    feedback.textContent = `Not quite. Counts: ${Object.entries(expectedCounts).map(([element, count]) => `${element} ${count}`).join(', ')}.`;
    feedback.className = 'feedback bad';
    note.textContent = 'Count each vertex and labelled atom; include the implied hydrogens.';
  }
  updateStats();
}

function submitAnswer(value) {
  const submittedName = normaliseName(value);
  if (!submittedName) return;
  if (locked) {
    feedback.textContent = 'This round is already scored. Skip when ready for the next question.';
    feedback.className = 'feedback good';
    return;
  }
  const acceptedNames = [current.name, ...current.aliases].map(normaliseName);
  const correct = acceptedNames.includes(submittedName);
  if (!answeredThisRound) {
    answered += 1;
    answeredThisRound = true;
  }
  if (correct) {
    locked = true;
    score += 1;
    streak += 1;
    feedback.textContent = streak > 1 ? `Correct. ${streak} in a row.` : 'Correct. Nice start.';
    feedback.className = 'feedback good';
    note.textContent = submittedName === normaliseName(current.name)
      ? `Systematic name: ${current.name}.`
      : `Accepted alternative. Systematic name: ${current.name}.`;
  } else {
    streak = 0;
    feedback.textContent = `Not quite. The systematic name is ${current.name}. Retry or press Tab to draw it.`;
    feedback.className = 'feedback bad';
    note.textContent = 'Check the parent chain, locants, and suffix in the memory sheet.';
  }

  updateStats();
  if (correct) {
    advanceTimer = setTimeout(nextQuestion, 1900);
  }
}

function updateStats() {
  document.querySelector('#score').textContent = score;
  document.querySelector('#streak').textContent = streak;
  document.querySelector('#accuracy').textContent = `${answered ? Math.round((score / answered) * 100) : 0}%`;
}

function graphMatrix(graph) {
  const positions = new Map(graph.nodes.map((node, index) => [node.id, index]));
  const matrix = graph.nodes.map(() => Array(graph.nodes.length).fill(0));
  graph.bonds.forEach((bond) => {
    const first = positions.get(bond.a);
    const second = positions.get(bond.b);
    if (first === undefined || second === undefined) return;
    matrix[first][second] = bond.order;
    matrix[second][first] = bond.order;
  });
  return matrix;
}

function sameStructure(drawn, expected) {
  if (drawn.nodes.length !== expected.nodes.length || drawn.bonds.length !== expected.bonds.length) return false;
  const drawnMatrix = graphMatrix(drawn);
  const expectedMatrix = graphMatrix(expected);
  const signatures = (graph, matrix) => graph.nodes.map((node, index) => {
    const neighbors = matrix[index]
      .map((bondOrder, neighborIndex) => bondOrder ? `${graph.nodes[neighborIndex].element}:${bondOrder}` : '')
      .filter(Boolean)
      .sort();
    return `${node.element}:${neighbors.join(',')}`;
  });
  const drawnSignatures = signatures(drawn, drawnMatrix);
  const expectedSignatures = signatures(expected, expectedMatrix);
  const expectedCounts = new Map();
  expectedSignatures.forEach((signature) => expectedCounts.set(signature, (expectedCounts.get(signature) ?? 0) + 1));
  const order = drawn.nodes.map((node, index) => index)
    .sort((left, right) => expectedCounts.get(drawnSignatures[left]) - expectedCounts.get(drawnSignatures[right]));
  if (order.some((index) => !expectedCounts.has(drawnSignatures[index]))) return false;

  const mapping = Array(drawn.nodes.length).fill(-1);
  const used = Array(expected.nodes.length).fill(false);
  function match(depth) {
    if (depth === order.length) return true;
    const sourceIndex = order[depth];
    for (let targetIndex = 0; targetIndex < expected.nodes.length; targetIndex += 1) {
      if (used[targetIndex] || drawnSignatures[sourceIndex] !== expectedSignatures[targetIndex]) continue;
      let compatible = true;
      for (let previous = 0; previous < depth; previous += 1) {
        const previousSource = order[previous];
        const previousTarget = mapping[previousSource];
        if (drawnMatrix[sourceIndex][previousSource] !== expectedMatrix[targetIndex][previousTarget]) {
          compatible = false;
          break;
        }
      }
      if (!compatible) continue;
      mapping[sourceIndex] = targetIndex;
      used[targetIndex] = true;
      if (match(depth + 1)) return true;
      mapping[sourceIndex] = -1;
      used[targetIndex] = false;
    }
    return false;
  }
  return match(0);
}

function expectedStructure(item) {
  const nodes = item.atoms.map((atom, index) => ({ id: index + 1, element: atom.element }));
  const bonds = item.bonds.map((bond) => ({ a: bond.a + 1, b: bond.b + 1, order: bond.order }));
  const valences = Array(item.atoms.length).fill(0);
  item.bonds.forEach((bond) => {
    valences[bond.a] += bond.order;
    valences[bond.b] += bond.order;
  });
  let id = nodes.length + 1;
  valences.forEach((valence, index) => {
    const element = item.atoms[index].element;
    const maximumValence = element === 'C' ? 4 : element === 'O' ? 2 : element === 'N' ? 3 : 1;
    const hydrogenCount = Math.max(0, maximumValence - valence);
    for (let count = 0; count < hydrogenCount; count += 1) {
      nodes.push({ id, element: 'H' });
      bonds.push({ a: index + 1, b: id, order: 1 });
      id += 1;
    }
  });
  return { nodes, bonds };
}

function drawDrawerCanvas() {
  drawerContext.clearRect(0, 0, drawerCanvas.width, drawerCanvas.height);
  drawerContext.save();
  drawerContext.translate(drawerCanvas.width / 2 + cameraX, drawerCanvas.height / 2 + cameraY);
  drawerContext.scale(zoomLevel, zoomLevel);
  drawerContext.translate(-drawerZoomFocus.x, -drawerZoomFocus.y);
  drawerContext.lineCap = 'round';
  drawerContext.lineJoin = 'round';
  drawerBonds.forEach((bond) => {
    const first = drawerNodes.find((node) => node.id === bond.a);
    const second = drawerNodes.find((node) => node.id === bond.b);
    if (!first || !second) return;
    const dx = second.x - first.x;
    const dy = second.y - first.y;
    const length = Math.hypot(dx, dy) || 1;
    const offsetX = (-dy / length) * 4;
    const offsetY = (dx / length) * 4;
    const navigationBondSelected = selectedNavigationBond !== null &&
      ((bond.a === selectedNavigationBond.a && bond.b === selectedNavigationBond.b) ||
       (bond.a === selectedNavigationBond.b && bond.b === selectedNavigationBond.a));
    drawerContext.strokeStyle = navigationBondSelected ? '#ff806d' : darkDrawing ? '#f4f1e8' : '#263733';
    drawerContext.lineWidth = navigationBondSelected ? 3 : 2;
    for (let line = 0; line < bond.order; line += 1) {
      const offset = line - (bond.order - 1) / 2;
      drawerContext.beginPath();
      drawerContext.moveTo(first.x + offsetX * offset, first.y + offsetY * offset);
      drawerContext.lineTo(second.x + offsetX * offset, second.y + offsetY * offset);
      drawerContext.stroke();
    }
  });
  drawerNodes.forEach((node) => {
    const radius = atomRadius(node.element);
    drawerContext.beginPath();
    const selected = selectedDrawerNodeId === node.id;
    const gradient = drawerContext.createRadialGradient(
      node.x - radius * 0.35,
      node.y - radius * 0.4,
      radius * 0.12,
      node.x,
      node.y,
      radius,
    );
    const baseColor = elementColors[node.element] ?? '#878b91';
    gradient.addColorStop(0, darkDrawing ? '#ffffff' : '#ffffff');
    gradient.addColorStop(0.18, baseColor);
    gradient.addColorStop(0.55, baseColor);
    gradient.addColorStop(1, '#252a30');
    drawerContext.arc(node.x, node.y, radius, 0, Math.PI * 2);
    drawerContext.fillStyle = gradient;
    drawerContext.fill();
    if (selected) {
      drawerContext.strokeStyle = '#ff806d';
      drawerContext.lineWidth = 2.5;
      drawerContext.stroke();
    }
    drawerContext.fillStyle = '#ffffff';
    drawerContext.font = `600 ${Math.max(9, Math.min(14, radius * 0.9))}px "DM Mono", monospace`;
    drawerContext.textAlign = 'center';
    drawerContext.textBaseline = 'middle';
    drawerContext.fillText(node.element, node.x, node.y + 1);
  });
  drawerContext.restore();
  const bondLines = drawerBonds.reduce((total, bond) => total + bond.order, 0);
  drawerCounts.textContent = `${drawerNodes.length} atoms / ${bondLines} bond lines`;
}

function drawerPoint(event) {
  const rect = drawerCanvas.getBoundingClientRect();
  const canvasX = (event.clientX - rect.left) * (drawerCanvas.width / rect.width);
  const canvasY = (event.clientY - rect.top) * (drawerCanvas.height / rect.height);
  return {
    x: (canvasX - drawerCanvas.width / 2 - cameraX) / zoomLevel + drawerZoomFocus.x,
    y: (canvasY - drawerCanvas.height / 2 - cameraY) / zoomLevel + drawerZoomFocus.y,
  };
}

function parseDrawerFormula(value) {
  const input = value.trim();
  const match = /^([A-Z][a-z]?)(?:H([1-9]\d*)?)?$/.exec(input);
  if (!match || !elementData.has(match[1])) return null;
  const hasHydrogenCount = input.slice(match[1].length).startsWith('H');
  const hydrogenCount = match[2] ? Number(match[2]) : hasHydrogenCount ? 1 : null;
  if (hydrogenCount !== null && (!Number.isSafeInteger(hydrogenCount) || hydrogenCount > 99)) return null;
  if (match[1] === 'H' && hydrogenCount !== null) return null;
  return { element: match[1], hydrogenCount };
}

function formatDrawerFormula({ element, hydrogenCount }) {
  if (hydrogenCount === null) return element;
  const subscript = String(hydrogenCount).replace(/[0-9]/g, (digit) => '₀₁₂₃₄₅₆₇₈₉'[Number(digit)]);
  return `${element}H${hydrogenCount === 1 ? '' : subscript}`;
}

function addDrawerNode(point, element, selectAfterPlace = false) {
  const node = { id: nextDrawerNodeId, element, x: point.x, y: point.y };
  drawerNodes.push(node);
  if (selectAfterPlace) {
    selectedDrawerNodeId = node.id;
    selectedBondMode = 'add';
  }
  nextDrawerNodeId += 1;
  return node;
}

function addHydrogenBranches(center, hydrogenCount) {
  const addedHydrogens = [];
  for (let index = 0; index < hydrogenCount; index += 1) {
    const angle = -Math.PI / 2 + (2 * Math.PI * index) / hydrogenCount;
    const distance = atomRadius(center.element) + atomRadius('H') + atomClearance;
    const point = { x: center.x + Math.cos(angle) * distance, y: center.y + Math.sin(angle) * distance };
    if (!isInsideDrawerCanvas(point, 'H') || !makeRoomForDrawerAtom(point, 'H', center.id)) {
      const addedIds = new Set(addedHydrogens.map((hydrogen) => hydrogen.id));
      drawerNodes = drawerNodes.filter((node) => !addedIds.has(node.id));
      drawerBonds = drawerBonds.filter((bond) => !addedIds.has(bond.a) && !addedIds.has(bond.b));
      return false;
    }
    const hydrogen = addDrawerNode(point, 'H');
    drawerBonds.push({ a: center.id, b: hydrogen.id, order: 1 });
    addedHydrogens.push(hydrogen);
  }
  return true;
}

function isInsideDrawerCanvas(point, element) {
  const radius = atomRadius(element);
  const visibleLeft = drawerZoomFocus.x + (-drawerCanvas.width / 2 - cameraX) / zoomLevel;
  const visibleRight = drawerZoomFocus.x + (drawerCanvas.width / 2 - cameraX) / zoomLevel;
  const visibleTop = drawerZoomFocus.y + (-drawerCanvas.height / 2 - cameraY) / zoomLevel;
  const visibleBottom = drawerZoomFocus.y + (drawerCanvas.height / 2 - cameraY) / zoomLevel;
  return point.x >= visibleLeft + radius + 4 &&
    point.x <= visibleRight - radius - 4 &&
    point.y >= visibleTop + radius + 4 &&
    point.y <= visibleBottom - radius - 4;
}

function isFreeDrawerPosition(point, element) {
  if (!isInsideDrawerCanvas(point, element)) return false;
  const radius = atomRadius(element);
  return drawerNodes.every((node) =>
    Math.hypot(node.x - point.x, node.y - point.y) + placementTolerance >=
      atomRadius(node.element) + radius + atomClearance);
}

function findNearestOpenDrawerPosition(target, element) {
  if (isFreeDrawerPosition(target, element)) return target;
  for (let distance = 12; distance <= 180; distance += 12) {
    for (let index = 0; index < 24; index += 1) {
      const angle = (2 * Math.PI * index) / 24;
      const candidate = {
        x: target.x + Math.cos(angle) * distance,
        y: target.y + Math.sin(angle) * distance,
      };
      if (isFreeDrawerPosition(candidate, element)) return candidate;
    }
  }
  return null;
}

function connectedDrawerComponent(startId, excludedId) {
  const component = new Set([startId]);
  const queue = [startId];
  while (queue.length) {
    const currentId = queue.shift();
    drawerBonds.forEach((bond) => {
      if (bond.a === excludedId || bond.b === excludedId) return;
      const neighborId = bond.a === currentId ? bond.b : bond.b === currentId ? bond.a : null;
      if (neighborId !== null && !component.has(neighborId)) {
        component.add(neighborId);
        queue.push(neighborId);
      }
    });
  }
  return component;
}

function findComponentTranslation(component, target, targetElement) {
  const componentNodes = drawerNodes.filter((node) => component.has(node.id));
  const stationaryNodes = drawerNodes.filter((node) => !component.has(node.id));
  const angleCount = 24;
  for (let distance = 8; distance <= 360; distance += 8) {
    for (let index = 0; index < angleCount; index += 1) {
      const angle = (2 * Math.PI * index) / angleCount;
      const offsetX = Math.cos(angle) * distance;
      const offsetY = Math.sin(angle) * distance;
      const shifted = componentNodes.map((node) => ({
        x: node.x + offsetX,
        y: node.y + offsetY,
        radius: atomRadius(node.element),
        element: node.element,
      }));
      if (shifted.some((node) => !isInsideDrawerCanvas(node, node.element))) continue;
      const collidesWithStationary = shifted.some((node) => stationaryNodes.some((stationary) =>
        Math.hypot(node.x - stationary.x, node.y - stationary.y) + placementTolerance <
          node.radius + atomRadius(stationary.element) + atomClearance));
      const collidesWithNewAtom = shifted.some((node) =>
        Math.hypot(node.x - target.x, node.y - target.y) + placementTolerance <
          node.radius + atomRadius(targetElement) + atomClearance);
      if (!collidesWithStationary && !collidesWithNewAtom) return { x: offsetX, y: offsetY };
    }
  }
  return null;
}

function makeRoomForDrawerAtom(target, element, anchorId) {
  const targetRadius = atomRadius(element);
  const blockers = drawerNodes.filter((node) =>
    node.id !== anchorId &&
    Math.hypot(node.x - target.x, node.y - target.y) + placementTolerance <
      atomRadius(node.element) + targetRadius + atomClearance);
  const components = [];
  blockers.forEach((blocker) => {
    const component = connectedDrawerComponent(blocker.id, anchorId);
    if (!components.some((existing) => [...component].some((id) => existing.has(id)))) {
      components.push(component);
    }
  });

  for (const component of components) {
    const translation = findComponentTranslation(component, target, element);
    if (!translation) return false;
    drawerNodes.forEach((node) => {
      if (!component.has(node.id)) return;
      node.x += translation.x;
      node.y += translation.y;
    });
  }
  return isFreeDrawerPosition(target, element);
}

function handleDrawerAtomClick(node, shiftKey) {
  if (selectedDrawerNodeId === null) {
    selectedDrawerNodeId = node.id;
    lastNavigationNodeId = null;
    selectedNavigationBond = null;
    selectedBondMode = shiftKey ? 'remove' : 'add';
    drawerStatus.textContent = selectedBondMode === 'remove'
      ? 'Shift-click another atom to remove one bond.'
      : 'Click another atom to bond it. Press Backspace to delete this atom.';
    drawDrawerCanvas();
    return;
  }
  if (selectedDrawerNodeId === node.id) {
    cancelDrawerBondSelection();
    return;
  }
  if (selectedBondMode === 'remove' || shiftKey) {
    drawerStatus.textContent = removeOneDrawerBond(selectedDrawerNodeId, node.id);
  } else {
    drawerStatus.textContent = addOrIncreaseDrawerBond(selectedDrawerNodeId, node.id);
  }
  selectedDrawerNodeId = null;
  selectedBondMode = 'add';
  selectedNavigationBond = null;
  drawDrawerCanvas();
}

function nearestDrawerNode(point) {
  let closest = null;
  let closestDistance = Infinity;
  drawerNodes.forEach((node) => {
    const distance = Math.hypot(node.x - point.x, node.y - point.y);
    if (distance <= atomRadius(node.element) + 8 && distance < closestDistance) {
      closest = node;
      closestDistance = distance;
    }
  });
  return closest;
}

function closeDrawerPrompt() {
  drawerPrompt.hidden = true;
  pendingDrawerPoint = null;
  pendingEditNodeId = null;
  pendingSelectAfterPlace = false;
  placingElement = false;
  drawerPromptElement.value = '';
}

function showDrawerPrompt(point, existingNode = null, selectAfterPlace = false) {
  pendingDrawerPoint = point;
  pendingEditNodeId = existingNode?.id ?? null;
  pendingSelectAfterPlace = selectAfterPlace;
  const wrapRect = document.querySelector('#drawer-wrap').getBoundingClientRect();
  const canvasRect = drawerCanvas.getBoundingClientRect();
  const x = canvasRect.left - wrapRect.left + (point.x + cameraX) * canvasRect.width / drawerCanvas.width;
  const y = canvasRect.top - wrapRect.top + (point.y + cameraY) * canvasRect.height / drawerCanvas.height;
  drawerPrompt.style.left = `${Math.max(8, Math.min(x, wrapRect.width - 220))}px`;
  drawerPrompt.style.top = `${Math.max(8, Math.min(y, wrapRect.height - 105))}px`;
  drawerPromptElement.value = existingNode?.element ?? '';
  drawerPrompt.hidden = false;
  drawerPromptElement.focus();
}

function cancelDrawerBondSelection(message = 'Bond selection cancelled. Click an atom to begin a bond.') {
  selectedDrawerNodeId = null;
  selectedBondMode = 'add';
  selectedNavigationBond = null;
  drawerStatus.textContent = message;
  drawDrawerCanvas();
}

function addOrIncreaseDrawerBond(firstId, secondId) {
  const index = drawerBonds.findIndex((bond) =>
    (bond.a === firstId && bond.b === secondId) || (bond.a === secondId && bond.b === firstId));
  if (index < 0) {
    drawerBonds.push({ a: firstId, b: secondId, order: 1 });
    selectedNavigationBond = null;
    return 'Single bond added.';
  }
  if (drawerBonds[index].order < 6) {
    drawerBonds[index].order += 1;
    selectedNavigationBond = null;
    return `Bond order ${drawerBonds[index].order}.`;
  }
  return 'Maximum bond order is 6.';
}

function removeOneDrawerBond(firstId, secondId) {
  const index = drawerBonds.findIndex((bond) =>
    (bond.a === firstId && bond.b === secondId) || (bond.a === secondId && bond.b === firstId));
  if (index < 0) return 'There is no bond between those atoms.';
  selectedNavigationBond = null;
  if (drawerBonds[index].order > 1) {
    drawerBonds[index].order -= 1;
    return `Bond order ${drawerBonds[index].order}.`;
  }
  drawerBonds.splice(index, 1);
  return 'Bond removed.';
}

function cancelArrowListen() {
  if (arrowTimer !== null) clearTimeout(arrowTimer);
  arrowTimer = null;
  arrowDirections.clear();
  arrowOriginId = null;
  forceNewAtomOnArrow = false;
  drawerArrowListen.hidden = true;
  drawerArrowListen.classList.remove('is-listening');
}

function findFreeDrawerPosition(origin, dx, dy, element) {
  const desiredAngle = Math.atan2(dy, dx);
  const minimumDistance = atomRadius(origin.element) + atomRadius(element) + atomClearance;
  const visibleLeft = drawerZoomFocus.x + (-drawerCanvas.width / 2 - cameraX) / zoomLevel;
  const visibleRight = drawerZoomFocus.x + (drawerCanvas.width / 2 - cameraX) / zoomLevel;
  const visibleTop = drawerZoomFocus.y + (-drawerCanvas.height / 2 - cameraY) / zoomLevel;
  const visibleBottom = drawerZoomFocus.y + (drawerCanvas.height / 2 - cameraY) / zoomLevel;
  const angleOffsets = [0];
  for (let offset = 15; offset <= 180; offset += 15) {
    angleOffsets.push((offset * Math.PI) / 180, (-offset * Math.PI) / 180);
  }
  for (let distance = minimumDistance; distance <= 360; distance += 12) {
    for (const angleOffset of angleOffsets) {
      const angle = desiredAngle + angleOffset;
      const candidate = {
        x: origin.x + Math.cos(angle) * distance,
        y: origin.y + Math.sin(angle) * distance,
      };
      const candidateRadius = atomRadius(element);
      if (
        candidate.x < visibleLeft + candidateRadius + 4 ||
        candidate.x > visibleRight - candidateRadius - 4 ||
        candidate.y < visibleTop + candidateRadius + 4 ||
        candidate.y > visibleBottom - candidateRadius - 4
      ) continue;
      if (drawerNodes.every((node) =>
        Math.hypot(node.x - candidate.x, node.y - candidate.y) + placementTolerance >=
          atomRadius(node.element) + candidateRadius + atomClearance)) {
        return candidate;
      }
    }
  }
  return null;
}

function drawerPositionAlongDirection(origin, dx, dy, element) {
  const distance = atomRadius(origin.element) + atomRadius(element) + atomClearance;
  return {
    x: origin.x + dx * distance,
    y: origin.y + dy * distance,
  };
}

function findDirectionalDrawerNeighbor(origin, dx, dy) {
  const bondedIds = new Set(drawerBonds.flatMap((bond) => {
    if (bond.a === origin.id) return [bond.b];
    if (bond.b === origin.id) return [bond.a];
    return [];
  }));
  const candidates = drawerNodes.map((node) => {
    const deltaX = node.x - origin.x;
    const deltaY = node.y - origin.y;
    const distance = Math.hypot(deltaX, deltaY) || 1;
    const alignment = (deltaX * dx + deltaY * dy) / distance;
    return {
      node,
      projection: deltaX * dx + deltaY * dy,
      perpendicular: Math.abs(deltaX * dy - deltaY * dx),
      alignment,
      distance,
    };
  }).filter((candidate) => bondedIds.has(candidate.node.id) && candidate.projection > 0 && candidate.alignment > 0.15);
  candidates.sort((left, right) => right.alignment - left.alignment || left.distance - right.distance);
  return candidates[0] ?? null;
}

function finishDrawerArrowListen() {
  const origin = drawerNodes.find((node) => node.id === arrowOriginId);
  const combined = [...arrowDirections].reduce((vector, direction) => ({
    x: vector.x + direction[0],
    y: vector.y + direction[1],
  }), { x: 0, y: 0 });
  const forcePlacement = forceNewAtomOnArrow;
  cancelArrowListen();
  if (!origin || (combined.x === 0 && combined.y === 0)) return;
  const length = Math.hypot(combined.x, combined.y);
  const dx = combined.x / length;
  const dy = combined.y / length;
  const candidate = forcePlacement ? null : findDirectionalDrawerNeighbor(origin, dx, dy);
  if (candidate) {
    const neighbor = candidate.node;
    lastNavigationNodeId = origin.id;
    selectedNavigationBond = { a: origin.id, b: neighbor.id };
    selectedDrawerNodeId = neighbor.id;
    selectedBondMode = 'add';
    drawerStatus.textContent = `${neighbor.element} selected.`;
    drawDrawerCanvas();
    return;
  }
  const position = forcePlacement
    ? drawerPositionAlongDirection(origin, dx, dy, 'C')
    : findFreeDrawerPosition(origin, dx, dy, 'C');
  if (!position || !isInsideDrawerCanvas(position, 'C')) {
    drawerStatus.textContent = 'No room in that direction. Try another direction or clear space.';
    return;
  }
  lastNavigationNodeId = origin.id;
  selectedNavigationBond = null;
  drawerStatus.textContent = forcePlacement
    ? 'Enter an element or group to add it in that direction.'
    : 'No atom there. Enter a symbol to place one in that direction.';
  showDrawerPrompt(position, null, true);
}

function listenForDrawerDirection(key, forceNewAtom) {
  const direction = directionKeys[key];
  if (!direction || selectedDrawerNodeId === null) return;
  if (arrowTimer === null) {
    arrowOriginId = selectedDrawerNodeId;
    arrowDirections = new Set();
    forceNewAtomOnArrow = false;
    drawerArrowListen.hidden = false;
  }
  forceNewAtomOnArrow ||= forceNewAtom;
  arrowDirections.add(direction);
  drawerArrowListen.classList.remove('is-listening');
  void drawerArrowListen.offsetWidth;
  drawerArrowListen.classList.add('is-listening');
  if (arrowTimer !== null) clearTimeout(arrowTimer);
  arrowTimer = setTimeout(finishDrawerArrowListen, 250);
}

function finishDrawingCheck(correct) {
  if (locked) {
    feedback.textContent = 'This round is already scored. Skip when ready for the next question.';
    feedback.className = 'feedback good';
    return;
  }
  if (!answeredThisRound) {
    answered += 1;
    answeredThisRound = true;
  }
  if (correct) {
    locked = true;
    score += 1;
    streak += 1;
    feedback.textContent = streak > 1 ? `Correct drawing. ${streak} in a row.` : 'Correct. The structural formula matches.';
    feedback.className = 'feedback good';
    note.textContent = `Correct structural formula for ${current.name}.`;
    advanceTimer = setTimeout(nextQuestion, 1900);
  } else {
    streak = 0;
    feedback.textContent = 'Not yet. Check the atom count, connections, and bond orders. You can edit and retry.';
    feedback.className = 'feedback bad';
    drawerStatus.textContent = 'Keep editing the drawing, then check it again.';
    note.textContent = 'Include each atom and every bond, including the hydrogens, then check again.';
  }
  updateStats();
}

function checkDrawing() {
  finishDrawingCheck(sameStructure(
    { nodes: drawerNodes, bonds: drawerBonds },
    expectedStructure(current),
  ));
}

function toggleQuestionView() {
  answerMode = answerMode === 'name' ? 'draw' : answerMode === 'draw' ? 'count' : 'name';
  skeletalView.hidden = answerMode === 'draw';
  answerForm.hidden = answerMode !== 'name';
  atomCountForm.hidden = answerMode !== 'count';
  drawingView.hidden = answerMode !== 'draw';
  if (answerMode === 'draw') {
    diagramViewHint.textContent = 'Structural drawing · same compound and round';
    drawerCanvas.focus();
  } else if (answerMode === 'count') {
    diagramViewHint.textContent = 'Atom-count question · enter each element count';
    atomCountFields.querySelector('input')?.focus();
  } else {
    diagramViewHint.textContent = 'Skeletal question · press Tab to draw the structural formula';
    diagram.focus();
  }
}

answerForm.addEventListener('submit', (event) => {
  event.preventDefault();
  submitAnswer(answerEntry.value);
});

atomCountForm.addEventListener('submit', (event) => {
  event.preventDefault();
  submitAtomCounts();
});

typeCheckboxes.forEach((checkbox) => {
  let shiftClick = false;
  checkbox.addEventListener('click', (event) => {
    shiftClick = event.shiftKey;
  });
  checkbox.addEventListener('change', (event) => {
    if (shiftClick) {
      shiftClick = false;
      typeCheckboxes.forEach((option) => {
        option.checked = option === checkbox;
      });
    } else if (![...typeCheckboxes].some((option) => option.checked)) {
      event.target.checked = true;
      feedback.textContent = 'Select at least one practice set.';
      return;
    }
    lastQuestionName = '';
    nextQuestion();
  });
});

skipButton.addEventListener('click', nextQuestion);

diagramThemeToggle.addEventListener('click', () => {
  const darkMode = diagramFrame.classList.toggle('diagram-dark');
  diagramThemeToggle.setAttribute('aria-pressed', String(darkMode));
  diagramThemeToggle.textContent = darkMode ? 'Light diagram' : 'Dark diagram';
});

zoomInButton.addEventListener('click', () => setZoom(1));
zoomOutButton.addEventListener('click', () => setZoom(-1));

drawerCanvas.addEventListener('click', (event) => {
  if (event.button === 1) return;
  cancelArrowListen();
  const point = drawerPoint(event);
  const node = nearestDrawerNode(point);
  if (placingElement) {
    lastNavigationNodeId = null;
    showDrawerPrompt(point, node, true);
    return;
  }
  if (!node) {
    if (selectedDrawerNodeId !== null) cancelDrawerBondSelection();
    return;
  }
  handleDrawerAtomClick(node, event.shiftKey);
});

drawerCanvas.addEventListener('contextmenu', (event) => {
  event.preventDefault();
  cancelArrowListen();
  lastNavigationNodeId = null;
  selectedNavigationBond = null;
  const point = drawerPoint(event);
  showDrawerPrompt(point, nearestDrawerNode(point), true);
});

drawerCanvas.addEventListener('mousedown', (event) => {
  if (event.button !== 1) return;
  event.preventDefault();
  const rect = drawerCanvas.getBoundingClientRect();
  panStart = {
    clientX: event.clientX,
    clientY: event.clientY,
    cameraX,
    cameraY,
    scaleX: drawerCanvas.width / rect.width,
    scaleY: drawerCanvas.height / rect.height,
  };
  document.querySelector('#drawer-wrap').classList.add('is-panning');
});

drawerCanvas.addEventListener('auxclick', (event) => {
  if (event.button === 1) event.preventDefault();
});

window.addEventListener('mousemove', (event) => {
  if (!panStart) return;
  cameraX = panStart.cameraX + (event.clientX - panStart.clientX) * panStart.scaleX;
  cameraY = panStart.cameraY + (event.clientY - panStart.clientY) * panStart.scaleY;
  drawDrawerCanvas();
});

window.addEventListener('mouseup', (event) => {
  if (event.button !== 1 || !panStart) return;
  panStart = null;
  document.querySelector('#drawer-wrap').classList.remove('is-panning');
  drawerStatus.textContent = 'Camera moved.';
});

drawerPrompt.addEventListener('submit', (event) => {
  event.preventDefault();
  const formula = parseDrawerFormula(drawerPromptElement.value);
  if (!formula) {
    drawerStatus.textContent = 'Enter a case-correct element symbol, optionally followed by H and a count (for example, C or CH3).';
    drawerPromptElement.focus();
    return;
  }
  const { element, hydrogenCount } = formula;
  const selectAfterPlace = pendingSelectAfterPlace;
  const editedExisting = pendingEditNodeId !== null;
  const bondFromNavigation = selectAfterPlace && !editedExisting && lastNavigationNodeId !== null;
  let centralNode = null;
  if (pendingEditNodeId !== null) {
    centralNode = drawerNodes.find((item) => item.id === pendingEditNodeId) ?? null;
    if (centralNode) {
      centralNode.element = element;
      if (hydrogenCount !== null) {
        const attachedHydrogenIds = new Set(drawerBonds
          .filter((bond) => (bond.a === centralNode.id || bond.b === centralNode.id))
          .map((bond) => bond.a === centralNode.id ? bond.b : bond.a)
          .filter((id) => drawerNodes.find((node) => node.id === id)?.element === 'H'));
        drawerNodes = drawerNodes.filter((node) => !attachedHydrogenIds.has(node.id));
        drawerBonds = drawerBonds.filter((bond) => !attachedHydrogenIds.has(bond.a) && !attachedHydrogenIds.has(bond.b));
      }
      if (selectAfterPlace) {
        selectedDrawerNodeId = centralNode.id;
        selectedBondMode = 'add';
      }
    }
  } else if (pendingDrawerPoint) {
    let placementPoint = pendingDrawerPoint;
    if (bondFromNavigation) {
      const origin = drawerNodes.find((node) => node.id === lastNavigationNodeId);
      if (origin) {
        const dx = pendingDrawerPoint.x - origin.x;
        const dy = pendingDrawerPoint.y - origin.y;
        const distance = Math.hypot(dx, dy) || 1;
        const bondLength = atomRadius(origin.element) + atomRadius(element) + atomClearance;
        placementPoint = {
          x: origin.x + (dx / distance) * bondLength,
          y: origin.y + (dy / distance) * bondLength,
        };
        if (!isInsideDrawerCanvas(placementPoint, element) ||
          !makeRoomForDrawerAtom(placementPoint, element, origin.id)) {
          drawerStatus.textContent = `There is not enough room to place ${element} there. Try another direction or pan the canvas.`;
          return;
        }
      }
    } else {
      const adjustedPosition = findNearestOpenDrawerPosition(placementPoint, element);
      if (!adjustedPosition) {
        drawerStatus.textContent = `There is not enough clear canvas space to place ${element}. Pan the canvas or choose another placement.`;
        return;
      }
      placementPoint = adjustedPosition;
    }
    centralNode = addDrawerNode(placementPoint, element, selectAfterPlace);
    if (bondFromNavigation) {
      drawerBonds.push({ a: lastNavigationNodeId, b: centralNode.id, order: 1 });
    }
  }
  if (centralNode && hydrogenCount !== null && !addHydrogenBranches(centralNode, hydrogenCount)) {
    if (!editedExisting) {
      drawerNodes = drawerNodes.filter((node) => node.id !== centralNode.id);
      drawerBonds = drawerBonds.filter((bond) => bond.a !== centralNode.id && bond.b !== centralNode.id);
      selectedDrawerNodeId = null;
    }
    closeDrawerPrompt();
    drawerStatus.textContent = 'There is not enough clear canvas space for all the hydrogen atoms. Pan the canvas or choose another placement.';
    drawDrawerCanvas();
    drawerCanvas.focus();
    return;
  }
  closeDrawerPrompt();
  const atomDescription = formatDrawerFormula(formula);
  if (bondFromNavigation) {
    drawerStatus.textContent = `${atomDescription} placed and single-bonded to the selected atom.`;
  } else {
    drawerStatus.textContent = `${atomDescription} placed${selectAfterPlace ? ' and selected' : ''}.`;
  }
  drawDrawerCanvas();
  drawerCanvas.focus();
});

drawerPromptCancel.addEventListener('click', () => {
  if (pendingSelectAfterPlace) lastNavigationNodeId = null;
  closeDrawerPrompt();
  drawerCanvas.focus();
});

drawerPromptElement.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (pendingSelectAfterPlace) lastNavigationNodeId = null;
  closeDrawerPrompt();
});

drawerPlaceButton.addEventListener('click', () => {
  placingElement = true;
  drawerStatus.textContent = 'Click the canvas where you want to place an atom.';
  drawerCanvas.focus();
});

drawerClearButton.addEventListener('click', () => {
  drawerNodes = [];
  drawerBonds = [];
  selectedDrawerNodeId = null;
  selectedBondMode = 'add';
  selectedNavigationBond = null;
  lastNavigationNodeId = null;
  cancelArrowListen();
  closeDrawerPrompt();
  drawDrawerCanvas();
  drawerStatus.textContent = 'Canvas cleared.';
  drawerCanvas.focus();
});

drawerThemeToggle.addEventListener('click', () => {
  darkDrawing = !darkDrawing;
  document.querySelector('#drawer-wrap').classList.toggle('drawing-dark', darkDrawing);
  drawerThemeToggle.setAttribute('aria-pressed', String(darkDrawing));
  drawerThemeToggle.textContent = darkDrawing ? 'Light drawing' : 'Dark drawing';
  drawDrawerCanvas();
});

drawerCheckButton.addEventListener('click', checkDrawing);

document.addEventListener('keydown', (event) => {
  const target = event.target;
  if (!drawerPrompt.hidden) return;
  if (
    event.key === 'Tab' &&
    !event.ctrlKey &&
    !event.altKey &&
    !event.metaKey &&
    (target === diagram || target === drawerCanvas || target === answerEntry || atomCountFields.contains(target))
  ) {
    event.preventDefault();
    toggleQuestionView();
    return;
  }

  if (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement ||
    (target instanceof HTMLElement && target.isContentEditable)
  ) return;
  if (event.key === '+' || (event.key === '=' && event.shiftKey) || event.code === 'NumpadAdd') {
    event.preventDefault();
    setZoom(1);
    return;
  }
  if (event.key === '-' || event.code === 'NumpadSubtract') {
    event.preventDefault();
    setZoom(-1);
    return;
  }
  if (event.key.toLowerCase() === 'n' && !event.ctrlKey && !event.altKey && !event.metaKey) {
    event.preventDefault();
    if (!event.repeat) nextQuestion();
    return;
  }
  if (drawingView.hidden === false && event.key === 'Backspace' && selectedDrawerNodeId !== null) {
    event.preventDefault();
    const deletedNodeId = selectedDrawerNodeId;
    drawerNodes = drawerNodes.filter((node) => node.id !== deletedNodeId);
    drawerBonds = drawerBonds.filter((bond) => bond.a !== deletedNodeId && bond.b !== deletedNodeId);
    selectedDrawerNodeId = null;
    selectedBondMode = 'add';
    selectedNavigationBond = null;
    if (lastNavigationNodeId === deletedNodeId) lastNavigationNodeId = null;
    drawerStatus.textContent = 'Selected atom deleted.';
    drawDrawerCanvas();
    return;
  }
  if ((event.key === '.' || event.code === 'NumpadDecimal') && drawingView.hidden === false && selectedDrawerNodeId !== null) {
    event.preventDefault();
    if (lastNavigationNodeId === null || lastNavigationNodeId === selectedDrawerNodeId || !drawerNodes.some((node) => node.id === lastNavigationNodeId)) {
      drawerStatus.textContent = 'Navigate from another atom first to create a return bond.';
      return;
    }
    drawerStatus.textContent = addOrIncreaseDrawerBond(selectedDrawerNodeId, lastNavigationNodeId);
    drawDrawerCanvas();
    return;
  }
  if (event.key === ',' && drawingView.hidden === false && selectedDrawerNodeId !== null) {
    event.preventDefault();
    if (lastNavigationNodeId === null || lastNavigationNodeId === selectedDrawerNodeId || !drawerNodes.some((node) => node.id === lastNavigationNodeId)) {
      drawerStatus.textContent = 'Navigate from another atom first to remove a return bond.';
      return;
    }
    drawerStatus.textContent = removeOneDrawerBond(selectedDrawerNodeId, lastNavigationNodeId);
    drawDrawerCanvas();
    return;
  }
  if (directionKeys[event.key] && drawingView.hidden === false && selectedDrawerNodeId !== null && !event.repeat) {
    event.preventDefault();
    listenForDrawerDirection(event.key, event.shiftKey);
  }
});

nextQuestion();