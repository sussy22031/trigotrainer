function makeLinearQuestion({ family, name, carbonCount, aliases = [], doubleBonds = [], branches = [], hydroxylAt = null, acid = false }) {
  const atoms = makeChainPositions(carbonCount).map((position) => ({ element: 'C', ...position }));
  const bonds = Array.from({ length: carbonCount - 1 }, (_, index) => ({
    a: index,
    b: index + 1,
    order: doubleBonds.includes(index + 1) ? 2 : 1,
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

  if (acid) {
    const acidCarbonIndex = carbonCount - 1;
    const attachment = atoms[acidCarbonIndex];
    const carbonylIndex = atoms.length;
    atoms.push({ element: 'O', label: 'O', x: attachment.x, y: attachment.y - 100 });
    bonds.push({ a: acidCarbonIndex, b: carbonylIndex, order: 2 });
    const hydroxylIndex = atoms.length;
    atoms.push({ element: 'O', label: 'OH', x: attachment.x + 80, y: attachment.y - 45 });
    bonds.push({ a: acidCarbonIndex, b: hydroxylIndex, order: 1 });
  }

  return { family, name, aliases, atoms, bonds, carbons: atoms.filter((atom) => atom.element === 'C').length };
}

function makeCycloalkane(carbons) {
  return {
    family: 'cycloalkanes',
    name: `cyclo${['', '', '', 'propane', 'butane', 'pentane', 'hexane', 'heptane', 'octane', 'nonane', 'decane'][carbons]}`,
    aliases: [],
    atoms: makeRingPositions(carbons).map((position) => ({ element: 'C', ...position })),
    bonds: Array.from({ length: carbons }, (_, index) => ({ a: index, b: (index + 1) % carbons, order: 1 })),
    carbons,
  };
}

const questionBank = {
  alkanes: [2, 3, 4, 5, 6, 7, 8, 9, 10].map((carbons) => makeLinearQuestion({
    family: 'alkanes',
    name: ['ethane', 'propane', 'butane', 'pentane', 'hexane', 'heptane', 'octane', 'nonane', 'decane'][carbons - 2],
    carbonCount: carbons,
  })),
  branchedAlkanes: [
    makeLinearQuestion({ family: 'branchedAlkanes', name: '2-methylpropane', carbonCount: 3, branches: [{ at: 2, length: 1, side: -1 }] }),
    makeLinearQuestion({ family: 'branchedAlkanes', name: '2-methylbutane', carbonCount: 4, branches: [{ at: 2, length: 1, side: -1 }] }),
    makeLinearQuestion({ family: 'branchedAlkanes', name: '3-methylpentane', carbonCount: 5, branches: [{ at: 3, length: 1, side: 1 }] }),
    makeLinearQuestion({ family: 'branchedAlkanes', name: '2,2-dimethylpropane', carbonCount: 3, branches: [{ at: 2, length: 1, side: -1 }, { at: 2, length: 1, side: 1 }] }),
    makeLinearQuestion({ family: 'branchedAlkanes', name: '4-ethyl-3-methylheptane', carbonCount: 7, branches: [{ at: 3, length: 1, side: 1 }, { at: 4, length: 2, side: -1 }] }),
  ],
  alkenes: [
    makeLinearQuestion({ family: 'alkenes', name: 'ethene', carbonCount: 2, doubleBonds: [1] }),
    makeLinearQuestion({ family: 'alkenes', name: 'propene', aliases: ['prop-1-ene'], carbonCount: 3, doubleBonds: [1] }),
    makeLinearQuestion({ family: 'alkenes', name: 'but-1-ene', aliases: ['1-butene'], carbonCount: 4, doubleBonds: [1] }),
    makeLinearQuestion({ family: 'alkenes', name: 'but-2-ene', aliases: ['2-butene'], carbonCount: 4, doubleBonds: [2] }),
    makeLinearQuestion({ family: 'alkenes', name: '3-methylbut-1-ene', carbonCount: 4, doubleBonds: [1], branches: [{ at: 3, length: 1, side: 1 }] }),
  ],
  alkanols: [
    makeLinearQuestion({ family: 'alkanols', name: 'methanol', carbonCount: 1, hydroxylAt: 1 }),
    makeLinearQuestion({ family: 'alkanols', name: 'ethanol', carbonCount: 2, hydroxylAt: 2 }),
    makeLinearQuestion({ family: 'alkanols', name: 'propan-1-ol', aliases: ['1-propanol'], carbonCount: 3, hydroxylAt: 1 }),
    makeLinearQuestion({ family: 'alkanols', name: 'propan-2-ol', aliases: ['2-propanol'], carbonCount: 3, hydroxylAt: 2 }),
    makeLinearQuestion({ family: 'alkanols', name: '2-methylpropan-2-ol', aliases: ['2-methyl-2-propanol'], carbonCount: 3, hydroxylAt: 2, branches: [{ at: 2, length: 1, side: -1 }] }),
  ],
  alkanoicAcids: [
    makeLinearQuestion({ family: 'alkanoicAcids', name: 'methanoic acid', carbonCount: 1, acid: true }),
    makeLinearQuestion({ family: 'alkanoicAcids', name: 'ethanoic acid', aliases: ['acetic acid'], carbonCount: 2, acid: true }),
    makeLinearQuestion({ family: 'alkanoicAcids', name: 'propanoic acid', aliases: ['propionic acid'], carbonCount: 3, acid: true }),
    makeLinearQuestion({ family: 'alkanoicAcids', name: 'butanoic acid', carbonCount: 4, acid: true }),
    makeLinearQuestion({ family: 'alkanoicAcids', name: '2-methylpropanoic acid', carbonCount: 3, branches: [{ at: 2, length: 1, side: -1 }], acid: true }),
  ],
  cycloalkanes: [3, 4, 5, 6, 7, 8, 9, 10].map(makeCycloalkane),
  aromatics: [],
};

const elements = new Set(['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca', 'Sc', 'Ti', 'V', 'Cr', 'Mn', 'Fe', 'Co', 'Ni', 'Cu', 'Zn', 'Ga', 'Ge', 'As', 'Se', 'Br', 'Kr', 'Rb', 'Sr', 'Y', 'Zr', 'Nb', 'Mo', 'Tc', 'Ru', 'Rh', 'Pd', 'Ag', 'Cd', 'In', 'Sn', 'Sb', 'Te', 'I', 'Xe', 'Cs', 'Ba', 'La', 'Ce', 'Pr', 'Nd', 'Pm', 'Sm', 'Eu', 'Gd', 'Tb', 'Dy', 'Ho', 'Er', 'Tm', 'Yb', 'Lu', 'Hf', 'Ta', 'W', 'Re', 'Os', 'Ir', 'Pt', 'Au', 'Hg', 'Tl', 'Pb', 'Bi', 'Po', 'At', 'Rn', 'Fr', 'Ra', 'Ac', 'Th', 'Pa', 'U', 'Np', 'Pu', 'Am', 'Cm', 'Bk', 'Cf', 'Es', 'Fm', 'Md', 'No', 'Lr', 'Rf', 'Db', 'Sg', 'Bh', 'Hs', 'Mt', 'Ds', 'Rg', 'Cn', 'Nh', 'Fl', 'Mc', 'Lv', 'Ts', 'Og']);

const canvas = document.querySelector('#structure-canvas');
const context = canvas.getContext('2d');
const canvasWrap = document.querySelector('#canvas-wrap');
const atomPrompt = document.querySelector('#atom-prompt');
const elementSymbol = document.querySelector('#element-symbol');
const status = document.querySelector('#canvas-status');
const counts = document.querySelector('#drawing-counts');
const feedback = document.querySelector('#feedback');
const skeletalDiagram = document.querySelector('#skeletal-diagram');
const arrowListen = document.querySelector('#arrow-listen');
const categoryLabel = document.querySelector('#question-category');
const syllabus = document.querySelector('#syllabus-selector');
const drawingThemeToggle = document.querySelector('#drawing-theme-toggle');
const nameAnswerForm = document.querySelector('#name-answer-form');
const compoundNameEntry = document.querySelector('#compound-name-entry');
const skipQuestionButton = document.querySelector('#skip-question');
const skeletalZoomIn = document.querySelector('#skeletal-zoom-in');
const skeletalZoomOut = document.querySelector('#skeletal-zoom-out');

const familyLabels = {
  alkanes: 'Chain alkane',
  branchedAlkanes: 'Branched alkane',
  alkenes: 'Alkene',
  alkanols: 'Alkanol',
  alkanoicAcids: 'Alkanoic acid',
  cycloalkanes: 'Cycloalkane',
  aromatics: 'Aromatic hydrocarbon',
};
const directionKeys = {
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
};

let question;
let previousQuestionName = '';
let score = 0;
let streak = 0;
let answered = 0;
let roundNumber = 0;
let nextNodeId = 1;
let selectedAtomId = null;
let selectedBondMode = 'add';
let lastNavigationAtomId = null;
let pendingAtomPosition = null;
let pendingEditAtomId = null;
let pendingSelectAfterPlace = false;
let placingAtom = false;
let locked = false;
let nodes = [];
let bonds = [];
let arrowTimer = null;
let arrowDirections = new Set();
let arrowOriginId = null;
let cameraX = 0;
let cameraY = 0;
let panStart = null;
let skeletalViewBox = null;
let skeletalZoom = 1;

function shuffled(items) {
  return [...items].sort(() => Math.random() - 0.5);
}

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

function makeAromaticQuestion(name, substituentPositions) {
  const bonds = Array.from({ length: 6 }, (_, index) => ({ a: index, b: (index + 1) % 6, order: index % 2 === 0 ? 2 : 1 }));
  const atoms = makeRingPositions(6, 105).map((position) => ({ element: 'C', ...position }));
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

questionBank.aromatics = [
  makeAromaticQuestion('benzene', []),
  makeAromaticQuestion('methylbenzene', [0]),
  makeAromaticQuestion('1,2-dimethylbenzene', [0, 1]),
  makeAromaticQuestion('1,3-dimethylbenzene', [0, 2]),
  makeAromaticQuestion('1,4-dimethylbenzene', [0, 3]),
];

function updateSkeletalViewBox() {
  if (!skeletalViewBox) return;
  const width = skeletalViewBox.width / skeletalZoom;
  const height = skeletalViewBox.height / skeletalZoom;
  const x = skeletalViewBox.x + (skeletalViewBox.width - width) / 2;
  const y = skeletalViewBox.y + (skeletalViewBox.height - height) / 2;
  skeletalDiagram.setAttribute('viewBox', `${x} ${y} ${width} ${height}`);
}

function drawSkeletalFormula(item) {
  const segments = item.bonds.map((bond) => {
    const first = item.atoms[bond.a];
    const second = item.atoms[bond.b];
    const dx = second.x - first.x;
    const dy = second.y - first.y;
    const length = Math.hypot(dx, dy) || 1;
    const offsetX = (-dy / length) * 5;
    const offsetY = (dx / length) * 5;
    const lines = bond.order === 1 ? [0] : Array.from({ length: bond.order }, (_, index) => index - (bond.order - 1) / 2);
    return lines.map((offset) => `<line x1="${first.x + offsetX * offset}" y1="${first.y + offsetY * offset}" x2="${second.x + offsetX * offset}" y2="${second.y + offsetY * offset}"/>`).join('');
  }).join('');
  const labels = item.atoms.map((atom) => atom.element === 'C' ? '' : `<text class="skeletal-label" x="${atom.x}" y="${atom.y + 5}">${atom.label ?? atom.element}</text>`).join('');
  skeletalDiagram.innerHTML = `<g class="skeletal-bonds">${segments}</g><g class="skeletal-labels">${labels}</g>`;
  const padding = 80;
  const minX = Math.min(...item.atoms.map((atom) => atom.x)) - padding;
  const maxX = Math.max(...item.atoms.map((atom) => atom.x)) + padding;
  const minY = Math.min(...item.atoms.map((atom) => atom.y)) - padding;
  const maxY = Math.max(...item.atoms.map((atom) => atom.y)) + padding;
  skeletalViewBox = { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
  skeletalZoom = 1;
  updateSkeletalViewBox();
  const category = familyLabels[item.family].toLowerCase();
  const article = /^[aeiou]/.test(category) ? 'an' : 'a';
  skeletalDiagram.setAttribute('aria-label', `Skeletal formula for ${article} ${category} with ${item.carbons} carbon${item.carbons === 1 ? '' : 's'}`);
  categoryLabel.textContent = familyLabels[item.family];
}

function makeExpectedStructure(item) {
  const expectedNodes = item.atoms.map((atom, index) => ({ id: index + 1, element: atom.element }));
  const expectedBonds = item.bonds.map((bond) => ({ a: bond.a + 1, b: bond.b + 1, order: bond.order }));
  const valences = Array(item.atoms.length).fill(0);
  item.bonds.forEach((bond) => {
    valences[bond.a] += bond.order;
    valences[bond.b] += bond.order;
  });

  let id = item.atoms.length + 1;
  valences.forEach((valence, carbonIndex) => {
    const maximumValence = item.atoms[carbonIndex].element === 'O' ? 2 : 4;
    const hydrogenCount = Math.max(0, maximumValence - valence);
    for (let count = 0; count < hydrogenCount; count += 1) {
      expectedNodes.push({ id, element: 'H' });
      expectedBonds.push({ a: carbonIndex + 1, b: id, order: 1 });
      id += 1;
    }
  });

  return { nodes: expectedNodes, bonds: expectedBonds };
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

function nodeSignature(node, matrix) {
  const orders = matrix[node.index].filter(Boolean).sort((left, right) => left - right);
  return `${node.element}:${orders.length}:${orders.join(',')}`;
}

function sameStructure(drawn, expected) {
  if (drawn.nodes.length !== expected.nodes.length || drawn.bonds.length !== expected.bonds.length) return false;
  const drawnMatrix = graphMatrix(drawn);
  const expectedMatrix = graphMatrix(expected);
  const expectedIndexed = expected.nodes.map((node, index) => ({ ...node, index }));
  const expectedSignatures = expectedIndexed.map((node) => nodeSignature(node, expectedMatrix));
  const signatureCounts = new Map();
  expectedSignatures.forEach((signature) => signatureCounts.set(signature, (signatureCounts.get(signature) ?? 0) + 1));
  const sourceOrder = drawn.nodes.map((node, index) => ({ ...node, index, signature: nodeSignature({ ...node, index }, drawnMatrix) }))
    .sort((left, right) => signatureCounts.get(left.signature) - signatureCounts.get(right.signature));
  if (sourceOrder.some((node) => !signatureCounts.has(node.signature))) return false;

  const mapping = Array(drawn.nodes.length).fill(-1);
  const used = Array(expected.nodes.length).fill(false);
  function match(depth) {
    if (depth === sourceOrder.length) return true;
    const source = sourceOrder[depth];
    for (let targetIndex = 0; targetIndex < expectedIndexed.length; targetIndex += 1) {
      if (used[targetIndex] || expectedSignatures[targetIndex] !== source.signature) continue;
      let compatible = true;
      for (let previousDepth = 0; previousDepth < depth; previousDepth += 1) {
        const previous = sourceOrder[previousDepth];
        const mappedIndex = mapping[previous.index];
        if (drawnMatrix[source.index][previous.index] !== expectedMatrix[targetIndex][mappedIndex]) {
          compatible = false;
          break;
        }
      }
      if (!compatible) continue;
      mapping[source.index] = targetIndex;
      used[targetIndex] = true;
      if (match(depth + 1)) return true;
      mapping[source.index] = -1;
      used[targetIndex] = false;
    }
    return false;
  }
  return match(0);
}

function getAtomAt(x, y) {
  let closest = null;
  let closestDistance = 29;
  nodes.forEach((node) => {
    const distance = Math.hypot(node.x - x, node.y - y);
    if (distance < closestDistance) {
      closest = node;
      closestDistance = distance;
    }
  });
  return closest;
}

function getCanvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width) - cameraX,
    y: (event.clientY - rect.top) * (canvas.height / rect.height) - cameraY,
  };
}

function drawCanvas() {
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.save();
  context.translate(cameraX, cameraY);
  context.lineCap = 'round';
  context.lineJoin = 'round';
  const darkDrawing = document.body.classList.contains('drawing-dark');
  bonds.forEach((bond) => {
    const first = nodes.find((node) => node.id === bond.a);
    const second = nodes.find((node) => node.id === bond.b);
    if (!first || !second) return;
    const dx = second.x - first.x;
    const dy = second.y - first.y;
    const length = Math.hypot(dx, dy) || 1;
    const offsetX = (-dy / length) * 4;
    const offsetY = (dx / length) * 4;
    context.strokeStyle = darkDrawing ? '#f4f1e8' : '#263733';
    context.lineWidth = 2.5;
    for (let line = 0; line < bond.order; line += 1) {
      const offset = line - (bond.order - 1) / 2;
      context.beginPath();
      context.moveTo(first.x + offsetX * offset, first.y + offsetY * offset);
      context.lineTo(second.x + offsetX * offset, second.y + offsetY * offset);
      context.stroke();
    }
  });

  nodes.forEach((node) => {
    const selected = selectedAtomId === node.id;
    context.beginPath();
    context.arc(node.x, node.y, selected ? 20 : 17, 0, Math.PI * 2);
    context.fillStyle = selected ? 'rgba(255,128,109,.16)' : darkDrawing ? '#151a19' : '#f4f1e8';
    context.fill();
    context.strokeStyle = selected ? '#ff806d' : 'transparent';
    context.lineWidth = 2;
    context.stroke();
    context.fillStyle = darkDrawing ? '#ffffff' : (node.element === 'C' ? '#263733' : '#087d75');
    context.font = '600 21px "DM Mono", monospace';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(node.element, node.x, node.y + 1);
  });
  context.restore();
  const bondLines = bonds.reduce((total, bond) => total + bond.order, 0);
  counts.textContent = `${nodes.length} atoms / ${bondLines} bond lines`;
}

function cancelArrowListen() {
  if (arrowTimer !== null) clearTimeout(arrowTimer);
  arrowTimer = null;
  arrowDirections.clear();
  arrowOriginId = null;
  arrowListen.hidden = true;
  arrowListen.classList.remove('is-listening');
}

function closeAtomPrompt() {
  atomPrompt.hidden = true;
  pendingAtomPosition = null;
  pendingEditAtomId = null;
  pendingSelectAfterPlace = false;
  placingAtom = false;
  elementSymbol.value = '';
}

function openAtomPrompt(point, editNode = null, selectAfterPlace = false) {
  pendingAtomPosition = point;
  pendingEditAtomId = editNode?.id ?? null;
  pendingSelectAfterPlace = selectAfterPlace;
  const rect = canvasWrap.getBoundingClientRect();
  const canvasRect = canvas.getBoundingClientRect();
  const x = canvasRect.left - rect.left + (point.x + cameraX) * (canvasRect.width / canvas.width);
  const y = canvasRect.top - rect.top + (point.y + cameraY) * (canvasRect.height / canvas.height);
  atomPrompt.style.left = `${Math.max(8, Math.min(x, canvasWrap.clientWidth - 220))}px`;
  atomPrompt.style.top = `${Math.max(8, Math.min(y, canvasWrap.clientHeight - 105))}px`;
  atomPrompt.hidden = false;
  elementSymbol.value = editNode?.element ?? '';
  elementSymbol.focus();
}

function normaliseElement(value) {
  const symbol = value.trim().toLowerCase();
  if (!/^[a-z]{1,2}$/.test(symbol)) return null;
  const normalised = symbol[0].toUpperCase() + symbol.slice(1);
  return elements.has(normalised) ? normalised : null;
}

function cancelBondSelection(message = 'Bond selection cancelled. Click an atom to begin a bond.') {
  selectedAtomId = null;
  selectedBondMode = 'add';
  status.textContent = message;
  drawCanvas();
}

function handleAtomClick(atom, shiftKey) {
  if (selectedAtomId === null) {
    selectedAtomId = atom.id;
    lastNavigationAtomId = null;
    selectedBondMode = shiftKey ? 'remove' : 'add';
    status.textContent = selectedBondMode === 'remove' ? 'Shift-click another atom to remove one bond.' : 'Click another atom to bond it. Press Backspace to delete this atom.';
    drawCanvas();
    return;
  }
  if (selectedAtomId === atom.id) {
    cancelBondSelection();
    return;
  }

  const existingIndex = bonds.findIndex((bond) => (bond.a === selectedAtomId && bond.b === atom.id) || (bond.a === atom.id && bond.b === selectedAtomId));
  if (selectedBondMode === 'remove' || shiftKey) {
    if (existingIndex >= 0) {
      if (bonds[existingIndex].order > 1) bonds[existingIndex].order -= 1;
      else bonds.splice(existingIndex, 1);
      status.textContent = 'Removed one bond.';
    } else {
      status.textContent = 'There is no bond between those atoms.';
    }
  } else {
    status.textContent = addOrIncreaseBond(selectedAtomId, atom.id);
  }
  selectedAtomId = null;
  selectedBondMode = 'add';
  drawCanvas();
}

function addOrIncreaseBond(firstId, secondId) {
  const existingIndex = bonds.findIndex((bond) => (bond.a === firstId && bond.b === secondId) || (bond.a === secondId && bond.b === firstId));
  if (existingIndex < 0) {
    bonds.push({ a: firstId, b: secondId, order: 1 });
    return 'Single bond added.';
  }
  if (bonds[existingIndex].order < 6) {
    bonds[existingIndex].order += 1;
    return `Bond order ${bonds[existingIndex].order}.`;
  }
  return 'Maximum bond order is 6.';
}

function removeOneBondBetween(firstId, secondId) {
  const existingIndex = bonds.findIndex((bond) => (bond.a === firstId && bond.b === secondId) || (bond.a === secondId && bond.b === firstId));
  if (existingIndex < 0) return 'There is no bond to remove.';
  if (bonds[existingIndex].order > 1) {
    bonds[existingIndex].order -= 1;
    return `Bond order ${bonds[existingIndex].order}.`;
  }
  bonds.splice(existingIndex, 1);
  return 'Bond removed.';
}

function addAtomAt(position, symbol, selectAfterPlace = false) {
  const node = { id: nextNodeId, element: symbol, x: position.x, y: position.y };
  nextNodeId += 1;
  nodes.push(node);
  if (selectAfterPlace) {
    selectedAtomId = node.id;
    selectedBondMode = 'add';
  }
  return node;
}

function findFreePosition(origin, dx, dy) {
  for (let distance = 105; distance <= 315; distance += 24) {
    const candidate = { x: origin.x + dx * distance, y: origin.y + dy * distance };
    if (candidate.x < cameraX + 48 || candidate.x > cameraX + canvas.width - 48 || candidate.y < cameraY + 48 || candidate.y > cameraY + canvas.height - 48) continue;
    const clear = nodes.every((node) => Math.hypot(node.x - candidate.x, node.y - candidate.y) >= 68);
    if (clear) return candidate;
  }
  return null;
}

function findDirectionalNeighbor(origin, dx, dy) {
  const bondedIds = new Set(bonds.flatMap((bond) => {
    if (bond.a === origin.id) return [bond.b];
    if (bond.b === origin.id) return [bond.a];
    return [];
  }));
  const candidates = nodes.map((node) => {
    const deltaX = node.x - origin.x;
    const deltaY = node.y - origin.y;
    return { node, projection: deltaX * dx + deltaY * dy, perpendicular: Math.abs(deltaX * dy - deltaY * dx) };
  }).filter((candidate) => bondedIds.has(candidate.node.id) && candidate.projection >= 38 && candidate.perpendicular <= 50);
  candidates.sort((left, right) => left.projection - right.projection);
  return candidates[0]?.node ?? null;
}

function finishArrowListen() {
  const origin = nodes.find((node) => node.id === arrowOriginId);
  const combined = [...arrowDirections].reduce((vector, direction) => ({ x: vector.x + direction[0], y: vector.y + direction[1] }), { x: 0, y: 0 });
  cancelArrowListen();
  if (!origin || (combined.x === 0 && combined.y === 0)) return;
  const length = Math.hypot(combined.x, combined.y);
  const dx = combined.x / length;
  const dy = combined.y / length;
  const neighbor = findDirectionalNeighbor(origin, dx, dy);
  if (neighbor) {
    lastNavigationAtomId = origin.id;
    selectedAtomId = neighbor.id;
    selectedBondMode = 'add';
    status.textContent = `${neighbor.element} selected.`;
    drawCanvas();
    return;
  }

  const position = findFreePosition(origin, dx, dy);
  if (!position) {
    status.textContent = 'No room in that direction. Try another direction or clear space.';
    return;
  }
  lastNavigationAtomId = origin.id;
  status.textContent = 'No atom there. Enter a symbol to place one in that direction.';
  openAtomPrompt(position, null, true);
}

function listenForDirection(key) {
  const direction = directionKeys[key];
  if (!direction || selectedAtomId === null) return;
  if (arrowTimer === null) {
    arrowOriginId = selectedAtomId;
    arrowDirections = new Set();
    arrowListen.hidden = false;
  }
  arrowDirections.add(direction);
  arrowListen.classList.remove('is-listening');
  void arrowListen.offsetWidth;
  arrowListen.classList.add('is-listening');
  if (arrowTimer !== null) clearTimeout(arrowTimer);
  arrowTimer = setTimeout(finishArrowListen, 250);
}

function nextQuestion() {
  const enabledFamilies = [...syllabus.querySelectorAll('input:checked')].map((input) => input.value);
  let choices = enabledFamilies.flatMap((family) => questionBank[family]);
  if (choices.length > 1) choices = choices.filter((item) => item.name !== previousQuestionName);
  question = shuffled(choices)[0];
  previousQuestionName = question.name;
  drawSkeletalFormula(question);
  roundNumber += 1;
  document.querySelector('#round-label').textContent = `round ${String(roundNumber).padStart(2, '0')}`;
  cameraX = 0;
  cameraY = 0;
  nodes = [];
  bonds = [];
  selectedAtomId = null;
  selectedBondMode = 'add';
  lastNavigationAtomId = null;
  locked = false;
  feedback.textContent = '';
  feedback.className = 'drawing-feedback';
  compoundNameEntry.value = '';
  status.textContent = 'Right-click the canvas to place an atom.';
  drawCanvas();
  skeletalDiagram.focus();
}

canvas.addEventListener('contextmenu', (event) => {
  event.preventDefault();
  cancelArrowListen();
  lastNavigationAtomId = null;
  const point = getCanvasPoint(event);
  openAtomPrompt(point, getAtomAt(point.x, point.y), true);
});

canvas.addEventListener('mousedown', (event) => {
  if (event.button !== 1) return;
  event.preventDefault();
  const rect = canvas.getBoundingClientRect();
  panStart = {
    clientX: event.clientX,
    clientY: event.clientY,
    cameraX,
    cameraY,
    scaleX: canvas.width / rect.width,
    scaleY: canvas.height / rect.height,
  };
  canvasWrap.classList.add('is-panning');
});

canvas.addEventListener('auxclick', (event) => {
  if (event.button === 1) event.preventDefault();
});

window.addEventListener('mousemove', (event) => {
  if (!panStart) return;
  cameraX = panStart.cameraX + (event.clientX - panStart.clientX) * panStart.scaleX;
  cameraY = panStart.cameraY + (event.clientY - panStart.clientY) * panStart.scaleY;
  drawCanvas();
});

window.addEventListener('mouseup', (event) => {
  if (event.button !== 1 || !panStart) return;
  panStart = null;
  canvasWrap.classList.remove('is-panning');
  status.textContent = 'Camera moved.';
});

canvas.addEventListener('click', (event) => {
  if (event.button === 1) return;
  cancelArrowListen();
  const point = getCanvasPoint(event);
  const atom = getAtomAt(point.x, point.y);
  if (placingAtom) {
    lastNavigationAtomId = null;
    openAtomPrompt(point, atom, true);
    return;
  }
  if (!atom) {
    if (selectedAtomId !== null) cancelBondSelection();
    return;
  }
  handleAtomClick(atom, event.shiftKey);
});

document.addEventListener('keydown', (event) => {
  const target = event.target;
  if (!atomPrompt.hidden) return;
  if (event.key === 'Tab' && (target === skeletalDiagram || target === canvas)) {
    event.preventDefault();
    (target === skeletalDiagram ? canvas : skeletalDiagram).focus();
    return;
  }
  if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target.isContentEditable) return;
  if (event.key.toLowerCase() === 'n' && !event.ctrlKey && !event.altKey && !event.metaKey) {
    event.preventDefault();
    if (!event.repeat) nextQuestion();
    return;
  }
  if (event.key === 'Backspace' && selectedAtomId !== null) {
    event.preventDefault();
    const deletedAtomId = selectedAtomId;
    nodes = nodes.filter((node) => node.id !== deletedAtomId);
    bonds = bonds.filter((bond) => bond.a !== deletedAtomId && bond.b !== deletedAtomId);
    selectedAtomId = null;
    selectedBondMode = 'add';
    if (lastNavigationAtomId === deletedAtomId) lastNavigationAtomId = null;
    status.textContent = 'Selected atom deleted.';
    drawCanvas();
    return;
  }
  if ((event.key === '.' || event.code === 'NumpadDecimal') && selectedAtomId !== null) {
    event.preventDefault();
    if (lastNavigationAtomId === null || lastNavigationAtomId === selectedAtomId || !nodes.some((node) => node.id === lastNavigationAtomId)) {
      status.textContent = 'Navigate from another atom first to create a return bond.';
      return;
    }
    status.textContent = addOrIncreaseBond(selectedAtomId, lastNavigationAtomId);
    drawCanvas();
    return;
  }
  if (event.key === ',' && selectedAtomId !== null) {
    event.preventDefault();
    if (lastNavigationAtomId === null || lastNavigationAtomId === selectedAtomId || !nodes.some((node) => node.id === lastNavigationAtomId)) {
      status.textContent = 'Navigate from another atom first to remove a return bond.';
      return;
    }
    status.textContent = removeOneBondBetween(selectedAtomId, lastNavigationAtomId);
    drawCanvas();
    return;
  }
  if (directionKeys[event.key] && selectedAtomId !== null) {
    event.preventDefault();
    if (!event.repeat) listenForDirection(event.key);
  }
});

document.querySelector('#add-element-mode').addEventListener('click', () => {
  placingAtom = true;
  status.textContent = 'Click the canvas where you want to place an atom.';
});

atomPrompt.addEventListener('submit', (event) => {
  event.preventDefault();
  const symbol = normaliseElement(elementSymbol.value);
  if (!symbol || !pendingAtomPosition) {
    status.textContent = 'Enter a valid element symbol.';
    return;
  }
  let placed;
  const selectedAfterPlace = pendingSelectAfterPlace;
  const editedExisting = pendingEditAtomId !== null;
  const bondFromNavigation = selectedAfterPlace && !editedExisting && lastNavigationAtomId !== null;
  if (pendingEditAtomId !== null) {
    placed = nodes.find((node) => node.id === pendingEditAtomId);
    if (placed) {
      placed.element = symbol;
      if (selectedAfterPlace) {
        selectedAtomId = placed.id;
        selectedBondMode = 'add';
      }
    }
  } else {
    placed = addAtomAt(pendingAtomPosition, symbol, selectedAfterPlace);
    if (bondFromNavigation) {
      bonds.push({ a: lastNavigationAtomId, b: placed.id, order: 1 });
      status.textContent = `${symbol} placed, single-bonded, and selected.`;
    }
  }
  closeAtomPrompt();
  if (!bondFromNavigation) status.textContent = selectedAfterPlace ? `${symbol} placed and selected.` : `${symbol} atom placed.`;
  drawCanvas();
});

document.querySelector('#cancel-atom-prompt').addEventListener('click', () => {
  if (pendingSelectAfterPlace) lastNavigationAtomId = null;
  closeAtomPrompt();
});
elementSymbol.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (pendingSelectAfterPlace) lastNavigationAtomId = null;
    closeAtomPrompt();
  }
});

document.querySelector('#clear-structure').addEventListener('click', () => {
  nodes = [];
  bonds = [];
  selectedAtomId = null;
  selectedBondMode = 'add';
  cancelArrowListen();
  closeAtomPrompt();
  status.textContent = 'Canvas cleared.';
  drawCanvas();
});

drawingThemeToggle.addEventListener('click', () => {
  const darkDrawing = document.body.classList.toggle('drawing-dark');
  drawingThemeToggle.setAttribute('aria-pressed', String(darkDrawing));
  drawingThemeToggle.textContent = darkDrawing ? 'Light drawing' : 'Dark drawing';
  drawCanvas();
});

syllabus.addEventListener('change', (event) => {
  if (!syllabus.querySelector('input:checked')) {
    event.target.checked = true;
    status.textContent = 'Keep at least one question type selected.';
    return;
  }
  nextQuestion();
});

document.querySelector('#check-structure').addEventListener('click', () => {
  const roundAlreadyScored = locked;
  const expected = makeExpectedStructure(question);
  if (!roundAlreadyScored) answered += 1;
  if (sameStructure({ nodes, bonds }, expected)) {
    if (!roundAlreadyScored) {
      locked = true;
      score += 1;
      streak += 1;
    }
    feedback.textContent = roundAlreadyScored
      ? 'Correct. Structure matches. This round was already scored.'
      : streak > 1 ? `Correct. ${streak} in a row. Skip when ready for the next question.` : 'Correct. Structure matches. Skip when ready for the next question.';
    feedback.className = 'drawing-feedback good';
  } else {
    if (!roundAlreadyScored) streak = 0;
    const composition = expected.nodes.reduce((totals, node) => {
      totals[node.element] = (totals[node.element] ?? 0) + 1;
      return totals;
    }, {});
    const formula = ['C', 'H', 'O'].filter((element) => composition[element]).map((element) => `${element}${composition[element] === 1 ? '' : composition[element]}`).join('');
    feedback.textContent = `Not yet. ${question.name} is ${formula}; check atom count, connections, and bond orders.${roundAlreadyScored ? ' This round was already scored.' : ''}`;
    feedback.className = 'drawing-feedback bad';
    status.textContent = 'You can keep editing, then check again.';
  }
  if (!roundAlreadyScored) {
    document.querySelector('#score').textContent = score;
    document.querySelector('#streak').textContent = streak;
    document.querySelector('#accuracy').textContent = `${Math.round((score / answered) * 100)}%`;
  }
});

nameAnswerForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const roundAlreadyScored = locked;
  if (!roundAlreadyScored) answered += 1;
  const normaliseName = (name) => name.trim().toLowerCase().replace(/[\s-]/g, '');
  const submittedName = normaliseName(compoundNameEntry.value);
  const acceptedNames = [question.name, ...(question.aliases ?? [])].map(normaliseName);
  if (acceptedNames.includes(submittedName)) {
    if (!roundAlreadyScored) {
      locked = true;
      score += 1;
      streak += 1;
    }
    feedback.textContent = roundAlreadyScored
      ? 'Correct compound name. This round was already scored.'
      : streak > 1 ? `Correct name. ${streak} in a row. Skip when ready for the next question.` : 'Correct compound name. Skip when ready for the next question.';
    feedback.className = 'drawing-feedback good';
  } else {
    if (!roundAlreadyScored) streak = 0;
    feedback.textContent = `Not quite. The compound is ${question.name}. You can retry or skip.`;
    feedback.className = 'drawing-feedback bad';
  }
  if (!roundAlreadyScored) {
    document.querySelector('#score').textContent = score;
    document.querySelector('#streak').textContent = streak;
    document.querySelector('#accuracy').textContent = `${Math.round((score / answered) * 100)}%`;
  }
});

skipQuestionButton.addEventListener('click', nextQuestion);
skeletalZoomIn.addEventListener('click', () => {
  skeletalZoom = Math.min(3, skeletalZoom * 1.25);
  updateSkeletalViewBox();
});
skeletalZoomOut.addEventListener('click', () => {
  skeletalZoom = Math.max(0.65, skeletalZoom / 1.25);
  updateSkeletalViewBox();
});

nextQuestion();