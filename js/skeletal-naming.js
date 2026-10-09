import { alkanes, pick as pickQuestion } from './hydrocarbon-randomizer.js';
import { shuffle } from './random-utils.js';
import { polymerPairs } from './polymer-pairs.js';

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
  alkadiene: 'Alkadiene',
  cycloalkene: 'Cycloalkene',
  monocyclicArene: 'Monocyclic arene',
  polycyclicArene: 'Polycyclic arene',
  oxirane: 'Oxirane',
  tetrahydrofuran: 'Tetrahydrofuran',
  piperidine: 'Piperidine',
  dihydropyran: 'Dihydropyran',
  pyrroline: 'Pyrroline',
  pyridine: 'Pyridine',
  pyrimidine: 'Pyrimidine and diazines',
  furan: 'Furan',
  pyrrole: 'Pyrrole',
  thiophene: 'Thiophene',
  indole: 'Indole',
  quinoline: 'Quinoline and isoquinoline',
  purine: 'Purine',
  imines: 'Imine',
  sulfides: 'Sulfide',
  sulfonicAcids: 'Sulfonic acid',
  haloarenes: 'Haloarene',
  organolithium: 'Organolithium',
  grignard: 'Grignard reagent',
  silanes: 'Silane',
  phosphines: 'Phosphine',
  boranes: 'Borane',
  monosaccharides: 'Monosaccharide',
  oligosaccharides: 'Oligosaccharide',
  polysaccharides: 'Polysaccharide',
  peptides: 'Peptide',
  proteins: 'Protein',
  nucleosides: 'Nucleoside',
  nucleotides: 'Nucleotide',
  nucleicAcids: 'Nucleic acid',
  lipids: 'Lipid',
  steroids: 'Steroid',
  terpenes: 'Terpene',
  alkaloids: 'Alkaloid',
  structurePolymers: 'Structure-based polymer',
  sourcePolymers: 'Source-based polymer',
  spiro: 'Spiro compound',
  bridged: 'Von Baeyer bridged compound',
  cyclophanes: 'Cyclophane',
  crownEthers: 'Crown ether',
  cryptands: 'Cryptand',
  fullerene: 'Fullerene and nanocarbon',
  coordinationComplexes: 'Coordination complex',
  organometallicClusters: 'Organometallic cluster',
  polyoxometalates: 'Polyoxometalate',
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
  const branchLocant = Math.min(branchLength + 1, 11);
  const parentRoot = parentRoots[parentCarbons - 1];
  return makeLinearQuestion({
    family: 'branchedAlkanes',
    name: `${branchLocant}-methyl${parentRoot}ane`,
    carbonCount: 12,
    branches: [{ at: 2, length: branchLength, side: -1, direction: -1 }],
  });
});

const questionBank = {
  alkanes: alkanes.map(({ name, carbons }) => makeLinearQuestion({ family: 'alkanes', name, carbonCount: carbons })),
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

const additionalStructuralQuestions = {
  alkynes: [
    ['pent-1-yne', 5, 1], ['pent-2-yne', 5, 2], ['hex-1-yne', 6, 1],
    ['hex-2-yne', 6, 2], ['hex-3-yne', 6, 3],
  ].map(([name, carbonCount, locant]) => makeLinearQuestion({
    family: 'alkynes', name, carbonCount, tripleBonds: [locant],
  })),
  alcohols: [
    ['butan-1-ol', 4, 1], ['butan-2-ol', 4, 2], ['pentan-1-ol', 5, 1],
    ['pentan-2-ol', 5, 2], ['pentan-3-ol', 5, 3],
  ].map(([name, carbonCount, locant]) => makeLinearQuestion({
    family: 'alcohols', name, carbonCount, hydroxylAt: locant,
  })),
  acids: [
    ['pentanoic acid', 5], ['hexanoic acid', 6], ['heptanoic acid', 7],
    ['octanoic acid', 8], ['nonanoic acid', 9],
  ].map(([name, carbonCount]) => makeLinearQuestion({ family: 'acids', name, carbonCount, acid: true })),
  amines: [
    ['butan-1-amine', 4, 1], ['butan-2-amine', 4, 2], ['pentan-1-amine', 5, 1],
    ['pentan-2-amine', 5, 2], ['pentan-3-amine', 5, 3],
  ].map(([name, carbonCount, locant]) => makeLinearQuestion({
    family: 'amines', name, carbonCount, amineAt: locant,
  })),
  cycloalkanes: [9, 10, 11, 12].map((carbons) => makeCycloalkane(carbons)),
  aromatics: [
    makeAromaticQuestion('1,2,3-trimethylbenzene', [0, 1, 2]),
    makeAromaticQuestion('1,2,4-trimethylbenzene', [0, 1, 3]),
    makeAromaticQuestion('1,3,5-trimethylbenzene', [0, 2, 4]),
    makeAromaticQuestion('1,2,3,4-tetramethylbenzene', [0, 1, 2, 3]),
    makeAromaticQuestion('1,2,3,5-tetramethylbenzene', [0, 1, 2, 4]),
    makeAromaticQuestion('1,2,4,5-tetramethylbenzene', [0, 1, 3, 4]),
    makeAromaticQuestion('pentamethylbenzene', [0, 1, 2, 3, 4]),
    makeAromaticQuestion('hexamethylbenzene', [0, 1, 2, 3, 4, 5]),
  ],
};
Object.entries(additionalStructuralQuestions).forEach(([family, questions]) => {
  questionBank[family].push(...questions);
});

Object.assign(categoryNames, {
  ethers: 'Ether',
  esters: 'Ester',
  amides: 'Amide',
  nitriles: 'Nitrile',
  thiols: 'Thiol',
  phenols: 'Phenol',
  acylHalides: 'Acyl halide',
  acidAnhydrides: 'Acid anhydride',
  nitroCompounds: 'Nitro compound',
  heterocycles: 'Heterocycle',
  aminoAcids: 'Amino acid',
  carbohydrates: 'Carbohydrate',
  additionPolymers: 'Addition polymer',
  condensationPolymers: 'Condensation polymer',
  monomerNames: 'Monomer naming',
  polymerNames: 'Polymer naming',
  ionicCompounds: 'Ionic compound',
  molecularCompounds: 'Molecular compound',
  oxoacids: 'Oxoacid',
  hydrates: 'Hydrate',
  peroxides: 'Peroxide',
  inorganicHydrides: 'Inorganic hydride',
  oxosalts: 'Oxoanion and salt',
  coordination: 'Coordination compound',
  coordinationIsomerism: 'Coordination isomerism',
  organometallics: 'Organometallic compound',
});

const namingCues = {
  alkanes: 'Choose the longest carbon chain; use the -ane ending.',
  branchedAlkanes: 'Number the longest parent chain and alphabetize alkyl substituents.',
  multiplicativePrefixes: 'Add locants and di-, tri-, or other multiplicative prefixes.',
  alkenes: 'Include the C=C bond in the parent and use -ene with its locant.',
  alkynes: 'Include the C≡C bond in the parent and use -yne with its locant.',
  alcohols: 'Use the -ol suffix and give the hydroxyl group the lowest locant.',
  acids: 'Use the -oic acid suffix; the carboxyl carbon is C1.',
  aldehydes: 'Use the -al suffix; the aldehyde carbon is C1.',
  ketones: 'Use the -one suffix and number the carbonyl position.',
  amines: 'Use -amine as a suffix or amino- as a prefix when subordinate.',
  ethers: 'Name as an alkoxy substituent or use an accepted retained name.',
  esters: 'Name the alcohol-derived alkyl group first, then the -oate.',
  amides: 'Use the -amide suffix; identify substituents on nitrogen with N-.',
  nitriles: 'Use the -nitrile suffix; include the nitrile carbon in the parent.',
  haloalkanes: 'Use fluoro-, chloro-, bromo-, or iodo- prefixes with locants.',
  cycloalkanes: 'Use cyclo- with the ring parent and number substituents for lowest locants.',
  cycloalkene: 'Number the ring double bond first, then the substituents.',
  aromatics: 'Use benzene or another accepted aromatic parent and number substituents.',
  monocyclicArene: 'Use the aromatic ring parent; apply the lowest locant set.',
  polycyclicArene: 'Use the retained fused-ring parent name and its standard numbering.',
  imines: 'Use imine naming; specify the C=N position or N-substituents when needed.',
  sulfides: 'Name the sulfur-linked groups as substituents or use the accepted sulfide name.',
  sulfonicAcids: 'Use the -sulfonic acid ending and identify its attachment locant.',
  thiols: 'Use -thiol as the suffix or mercapto-/sulfanyl- as a prefix.',
  phenols: 'Use phenol as the retained parent and number the ring substituents.',
  acylHalides: 'Name the acyl group followed by the halide (for example, ethanoyl chloride).',
  acidAnhydrides: 'Name the corresponding acid-derived anhydride.',
  nitroCompounds: 'Use nitro- as a substituent prefix with its locant.',
  oxoacids: 'Use the accepted oxoacid name and oxidation-state convention.',
  peroxides: 'Identify the peroxide linkage and name the attached groups.',
  organolithium: 'Name the organic group attached to lithium.',
  grignard: 'Name the alkyl or aryl group followed by magnesium halide.',
  silanes: 'Use silane as the parent and number attached substituents.',
  phosphines: 'Name the groups attached to phosphorus; use phosphine as the parent.',
  boranes: 'Use borane or the appropriate polyborane parent and its numbering.',
  monosaccharides: 'Use the sugar family name and specify stereochemistry where shown.',
  oligosaccharides: 'Name sugar residues and their glycosidic linkage positions.',
  polysaccharides: 'Use the accepted polysaccharide name and identify its sugar unit.',
  carbohydrates: 'Use the accepted carbohydrate name; include linkage and stereochemical details.',
  peptides: 'Name the amino-acid residues in sequence, ending with the C-terminal residue.',
  proteins: 'Use the accepted protein name or sequence convention.',
  aminoAcids: 'Use the amino-acid parent name and indicate stereochemistry where needed.',
  nucleosides: 'Name the nitrogenous base and sugar, including attachment position.',
  nucleotides: 'Name the nucleoside and phosphate position(s).',
  nucleicAcids: 'Use sequence notation or the accepted nucleic-acid name.',
  lipids: 'Use the lipid class and name its fatty-acid or head-group components.',
  steroids: 'Use the steroid parent framework and standard ring numbering.',
  terpenes: 'Use the accepted terpene parent name and substituent locants.',
  alkaloids: 'Use the accepted natural-product name or its systematic heterocyclic parent.',
  structurePolymers: 'Use poly(parent monomer) for structure-based polymer names.',
  sourcePolymers: 'Use poly(source-derived name) or the accepted retained polymer name.',
  monomerNames: 'Given a polymer, identify a monomer that forms its repeating unit.',
  polymerNames: 'Given the monomer, name its polymer using the accepted systematic or retained name.',
  additionPolymers: 'Use poly(monomer name), except for established retained names.',
  condensationPolymers: 'Use the accepted polyamide/polyester name or the reactant-based name.',
  ionicCompounds: 'Name the cation first, then the anion; use Roman numerals when needed.',
  molecularCompounds: 'Use element names and numerical prefixes for molecular compounds.',
  hydrates: 'Name the compound followed by the hydrate prefix and water count.',
  inorganicHydrides: 'Name the element and hydride using the appropriate ionic or molecular convention.',
  oxosalts: 'Name the cation and oxoanion; account for charge and oxidation state.',
  coordinationComplexes: 'Name ligands alphabetically, then the metal and its oxidation state.',
  coordination: 'Name ligands alphabetically before the central metal; include its charge state.',
  coordinationIsomerism: 'Distinguish the coordination isomer by which ligands bind each centre.',
  organometallicClusters: 'Name the metal framework, bridging ligands, and overall charge.',
  organometallics: 'Name the organic ligand(s) and metal centre with oxidation state.',
  polyoxometalates: 'Use the accepted polyoxoanion framework and its metal/oxo count.',
  spiro: 'Use spiro[a.b]alkane numbering for the two rings.',
  bridged: 'Use von Baeyer numbering for the bicyclic or polycyclic framework.',
  cyclophanes: 'Use the accepted cyclophane parent and bridge locants.',
  crownEthers: 'Use the crown-ether ring size and heteroatom count.',
  cryptands: 'Use the cryptand framework and bridge-length descriptors.',
  fullerene: 'Use the fullerene cage designation or accepted carbon-cluster name.',
};

const namingTypeReference = document.querySelector('#naming-type-reference');
Object.entries(categoryNames).forEach(([family, label]) => {
  const row = document.createElement('tr');
  const typeCell = document.createElement('th');
  typeCell.scope = 'row';
  typeCell.textContent = label;
  const cueCell = document.createElement('td');
  cueCell.textContent = namingCues[family] ?? 'Use the recognized retained name or identify the parent framework, substituents, and locants.';
  row.append(typeCell, cueCell);
  namingTypeReference.append(row);
});

function makeTextPool(family, entries) {
  return entries.map(([prompt, answer, aliases = []]) => ({
    family,
    promptType: 'text',
    prompt,
    name: answer,
    aliases,
    atoms: [],
    bonds: [],
    carbons: 0,
  }));
}

const textQuestionBank = {
  ethers: makeTextPool('ethers', [
    ['Name CH3OCH3.', 'methoxymethane', ['dimethyl ether']],
    ['Name CH3OCH2CH3.', 'methoxyethane', ['ethyl methyl ether']],
    ['Name CH3OCH2CH2CH3.', '1-methoxypropane'],
    ['Name CH3OCH(CH3)2.', '2-methoxypropane'],
    ['Name CH3CH2OCH2CH3.', 'ethoxyethane', ['diethyl ether']],
    ['Name CH3CH2OCH2CH2CH3.', '1-ethoxypropane'],
    ['Name CH3CH2OCH(CH3)2.', '2-ethoxypropane'],
    ['Name CH3OCH2CH2CH2CH3.', '1-methoxybutane'],
    ['Name CH3OCH(CH3)CH2CH3.', '2-methoxybutane'],
    ['Name CH3CH2OCH2CH2CH2CH3.', '1-ethoxybutane'],
  ]),
  esters: makeTextPool('esters', [
    ['Name HCOOCH3.', 'methyl methanoate'],
    ['Name HCOOCH2CH3.', 'ethyl methanoate'],
    ['Name CH3COOCH3.', 'methyl ethanoate', ['methyl acetate']],
    ['Name CH3COOCH2CH3.', 'ethyl ethanoate', ['ethyl acetate']],
    ['Name CH3CH2COOCH3.', 'methyl propanoate'],
    ['Name CH3CH2COOCH2CH3.', 'ethyl propanoate'],
    ['Name CH3CH2CH2COOCH2CH2CH3.', 'propyl butanoate'],
    ['Name CH3CH2CH2COOCH2CH3.', 'ethyl butanoate'],
    ['Name CH3CH2CH2COOCH3.', 'methyl butanoate'],
    ['Name CH3CH2COOCH2CH2CH3.', 'propyl propanoate'],
  ]),
  amides: makeTextPool('amides', [
    ['Name HCONH2.', 'methanamide', ['formamide']],
    ['Name CH3CONH2.', 'ethanamide', ['acetamide']],
    ['Name CH3CH2CONH2.', 'propanamide'],
    ['Name CH3CH2CH2CONH2.', 'butanamide'],
    ['Name CH3CH2CH2CH2CONH2.', 'pentanamide'],
    ['Name CH3CH2CH2CH2CH2CONH2.', 'hexanamide'],
    ['Name CH3CH2CONHCH3.', 'N-methylpropanamide'],
    ['Name CH3CH2CON(CH3)2.', 'N,N-dimethylpropanamide'],
    ['Name CH3CONHCH3.', 'N-methylethanamide'],
    ['Name CH3CON(CH3)2.', 'N,N-dimethylethanamide'],
  ]),
  nitriles: makeTextPool('nitriles', [
    ['Name H-C≡N.', 'hydrogen cyanide', ['methanenitrile']],
    ['Name CH3CN.', 'ethanenitrile', ['acetonitrile']],
    ['Name CH3CH2CN.', 'propanenitrile', ['propionitrile']],
    ['Name CH3CH2CH2CN.', 'butanenitrile'],
    ['Name CH3CH2CH2CH2CN.', 'pentanenitrile'],
    ['Name CH3CH2CH2CH2CH2C≡N.', 'hexanenitrile'],
    ['Name CH3CH2CH(CH3)C≡N.', '2-methylbutanenitrile'],
    ['Name NCCH2CH2CH2CN.', 'pentanedinitrile'],
    ['Name NCCH2CN.', 'propanedinitrile', ['malononitrile']],
    ['Name NCCH2CH2CN.', 'butanedinitrile', ['succinonitrile']],
  ]),
  thiols: makeTextPool('thiols', [
    ['Name CH3SH.', 'methanethiol'],
    ['Name CH3CH2SH.', 'ethanethiol'],
    ['Name CH3CH2CH2SH.', 'propane-1-thiol'],
    ['Name CH3CH(SH)CH3.', 'propane-2-thiol'],
    ['Name CH3CH2CH2CH2SH.', 'butane-1-thiol'],
    ['Name CH3CH(SH)CH2CH3.', 'butane-2-thiol'],
    ['Name CH3CH2CH2CH2CH2SH.', 'pentane-1-thiol'],
    ['Name CH3CH2CH(SH)CH2CH3.', 'pentane-3-thiol'],
    ['Name HSCH2CH2CH2SH.', 'propane-1,3-dithiol'],
    ['Name HSCH2CH2SH.', 'ethane-1,2-dithiol'],
  ]),
  phenols: makeTextPool('phenols', [
    ['Name C6H5OH.', 'phenol'],
    ['Name o-CH3C6H4OH.', '2-methylphenol', ['o-cresol']],
    ['Name m-CH3C6H4OH.', '3-methylphenol', ['m-cresol']],
    ['Name p-CH3C6H4OH.', '4-methylphenol', ['p-cresol']],
    ['Name o-ClC6H4OH.', '2-chlorophenol'],
    ['Name m-ClC6H4OH.', '3-chlorophenol'],
    ['Name p-ClC6H4OH.', '4-chlorophenol'],
    ['Name o-O2NC6H4OH.', '2-nitrophenol'],
    ['Name m-O2NC6H4OH.', '3-nitrophenol'],
    ['Name p-O2NC6H4OH.', '4-nitrophenol'],
  ]),
  acylHalides: makeTextPool('acylHalides', [
    ['Name HCOCl.', 'methanoyl chloride', ['formyl chloride']],
    ['Name CH3COCl.', 'ethanoyl chloride', ['acetyl chloride']],
    ['Name CH3CH2COCl.', 'propanoyl chloride'],
    ['Name CH3CH2CH2COCl.', 'butanoyl chloride'],
    ['Name CH3CH2CH2CH2COCl.', 'pentanoyl chloride'],
    ['Name CH3COBr.', 'ethanoyl bromide', ['acetyl bromide']],
    ['Name CH3CH2COBr.', 'propanoyl bromide'],
    ['Name C6H5COCl.', 'benzoyl chloride'],
    ['Name (CH3)2CHCOCl.', '2-methylpropanoyl chloride'],
    ['Name ClCOCOCl.', 'oxalyl chloride', ['ethanedioyl dichloride']],
  ]),
  acidAnhydrides: makeTextPool('acidAnhydrides', [
    ['Name O=C1OC(=O)CCC1.', 'pentanedioic anhydride', ['glutaric anhydride']],
    ['Name (CH3CH2CO)2O.', 'propanoic anhydride'],
    ['Name CH3CH2CO-O-COCH2CH2CH3.', 'butanoic propanoic anhydride', ['propanoic butanoic anhydride']],
    ['Name (CH3CH2CH2CH2CO)2O.', 'pentanoic anhydride'],
    ['Name (HCO)2O.', 'methanoic anhydride', ['formic anhydride']],
    ['Name HCO-O-COCH3.', 'ethanoic methanoic anhydride', ['methanoic ethanoic anhydride']],
    ['Name CH3CH2CO-O-COCH3.', 'ethanoic propanoic anhydride'],
    ['Name (C6H5CO)2O.', 'benzoic anhydride'],
    ['Name (CH3CH2CH2CO)2O.', 'butanoic anhydride'],
    ['Name (CH3CO)2O.', 'ethanoic anhydride', ['acetic anhydride']],
  ]),
  nitroCompounds: makeTextPool('nitroCompounds', [
    ['Name CH3NO2.', 'nitromethane'],
    ['Name CH3CH2NO2.', 'nitroethane'],
    ['Name CH3CH2CH2NO2.', '1-nitropropane'],
    ['Name CH3CH(NO2)CH3.', '2-nitropropane'],
    ['Name CH3CH2CH2CH2NO2.', '1-nitrobutane'],
    ['Name CH3CH(NO2)CH2CH3.', '2-nitrobutane'],
    ['Name C6H5NO2.', 'nitrobenzene'],
    ['Name o-C6H4(NO2)2.', '1,2-dinitrobenzene'],
    ['Name m-C6H4(NO2)2.', '1,3-dinitrobenzene'],
    ['Name p-C6H4(NO2)2.', '1,4-dinitrobenzene'],
  ]),
  heterocycles: makeTextPool('heterocycles', [
    ['Name o1cccc1.', 'furan'],
    ['Name [nH]1cccc1.', '1H-pyrrole'],
    ['Name s1cccc1.', 'thiophene'],
    ['Name n1ccccc1.', 'pyridine'],
    ['Name O1CCCCC1.', 'oxane', ['tetrahydropyran']],
    ['Name O1CCCC1.', 'oxolane', ['tetrahydrofuran']],
    ['Name N1CCCCC1.', 'piperidine'],
    ['Name [NH]1CCCC1.', 'pyrrolidine'],
    ['Name c1ccc2[nH]ccc2c1.', '1H-indole'],
    ['Name c1ccc2ncccc2c1.', 'quinoline'],
  ]),
  aminoAcids: makeTextPool('aminoAcids', [
    ['Name NH2CH2COOH.', '2-aminoethanoic acid', ['glycine']],
    ['Name CH3CH(NH2)COOH.', '2-aminopropanoic acid', ['alanine']],
    ['Name (CH3)2CHCH(NH2)COOH.', '2-amino-3-methylbutanoic acid', ['valine']],
    ['Name HOOCCH(NH2)CH2CH2CH2CH2NH2.', '2,6-diaminohexanoic acid', ['lysine']],
    ['Name HOOCCH(NH2)CH2SH.', '2-amino-3-sulfanylpropanoic acid', ['cysteine']],
    ['Name HOOCCH(NH2)CH2OH.', '2-amino-3-hydroxypropanoic acid', ['serine']],
    ['Name HOOCCH(NH2)CH(OH)CH3.', '2-amino-3-hydroxybutanoic acid', ['threonine']],
    ['Name HOOCCH(NH2)CH2C6H5.', '2-amino-3-phenylpropanoic acid', ['phenylalanine']],
    ['Name HOOCCH(NH2)CH2COOH.', '2-aminobutanedioic acid', ['aspartic acid']],
    ['Name HOOCCH(NH2)CH2CH2COOH.', '2-aminopentanedioic acid', ['glutamic acid']],
  ]),
  carbohydrates: makeTextPool('carbohydrates', [
    ['Name β-D-Glcp (open-chain: O=CH[CH(OH)]4CH2OH).', 'glucose'],
    ['Name β-D-Fruf (open-chain: HOCH2C(=O)[CH(OH)]3CH2OH).', 'fructose'],
    ['Name β-D-Ribf (open-chain: O=CH[CH(OH)]3CH2OH).', 'ribose'],
    ['Name 2-deoxy-β-D-Ribf (open-chain: O=CHCH2[CH(OH)]2CH2OH).', '2-deoxyribose'],
    ['Name α-D-Glcp-(1→2)-β-D-Fruf.', 'sucrose'],
    ['Name β-D-Galp-(1→4)-D-Glcp.', 'lactose'],
    ['Name α-D-Glcp-(1→4)-D-Glcp.', 'maltose'],
    ['Name α-D-Glcp-(1→4)-α-D-Glcp-(1→4)-D-Glcp.', 'maltotriose'],
    ['Name β-D-Glcp-(1→4)-β-D-Glcp.', 'cellobiose'],
    ['Name α-D-Glcp-(1→1)-α-D-Glcp.', 'trehalose'],
  ]),
  additionPolymers: makeTextPool('additionPolymers', [
    ['Name –[CH2–CH2]n–.', 'poly(ethene)', ['polyethylene']],
    ['Name –[CH2–CH(CH3)]n–.', 'poly(propene)', ['polypropylene']],
    ['Name –[CH2–CH(Cl)]n–.', 'poly(chloroethene)', ['polyvinyl chloride', 'PVC']],
    ['Name –[CF2–CF2]n–.', 'poly(tetrafluoroethene)', ['PTFE', 'Teflon']],
    ['Name –[CH2–CH(C6H5)]n–.', 'poly(phenylethene)', ['polystyrene']],
    ['Name –[CH2–CH=CH–CH2]n–.', 'poly(buta-1,3-diene)', ['polybutadiene']],
    ['Name –[CH2–CH(CN)]n–.', 'poly(acrylonitrile)'],
    ['Name –[CH2–C(CH3)(COOCH3)]n–.', 'poly(methyl 2-methylprop-2-enoate)', ['PMMA', 'polymethyl methacrylate']],
    ['Name –[CH2–CH2]m–co–[CH2–CH(CH3)]n–.', 'poly(ethene-co-propene)'],
    ['Name –[CH2–CH(OCOCH3)]n–.', 'poly(vinyl acetate)'],
  ]),
  condensationPolymers: makeTextPool('condensationPolymers', [
    ['Name –[NH(CH2)6NHCO(CH2)4CO]n–.', 'nylon 6,6', ['poly(hexamethylene adipamide)']],
    ['Name –[NH(CH2)5CO]n–.', 'nylon 6', ['polycaprolactam']],
    ['Name –[OCH2CH2OCOC6H4CO]n– (para phenylene).', 'poly(ethylene terephthalate)', ['PET']],
    ['Name –[O(CH2)3OCOC6H4CO]n– (para phenylene).', 'poly(trimethylene terephthalate)', ['PTT']],
    ['Name network repeat fragment –[C6H3(OH)–CH2]n– (phenylene-methylene links).', 'phenol-methanal resin', ['phenol-formaldehyde resin', 'Bakelite']],
    ['Name network repeat fragment –[NH–CO–NH–CH2]n–.', 'urea-methanal resin', ['urea-formaldehyde resin']],
    ['Name network repeat fragment –[C3N3(NHCH2)n]–.', 'melamine-methanal resin', ['melamine-formaldehyde resin']],
    ['Name –[O(CH2)4OCOC6H4CO]n– (para phenylene).', 'poly(butylene terephthalate)', ['PBT']],
    ['Name –[OCH(CH3)CO]n–.', 'polylactide', ['PLA', 'poly(lactic acid)']],
    ['Name –[OCH2CO]n–.', 'polyglycolide', ['PGA', 'poly(glycolic acid)']],
  ]),
  ionicCompounds: makeTextPool('ionicCompounds', [
    ['Name NaCl.', 'sodium chloride'], ['Name MgO.', 'magnesium oxide'],
    ['Name CaF2.', 'calcium fluoride'], ['Name Al2O3.', 'aluminium oxide', ['aluminum oxide']],
    ['Name FeCl2.', 'iron(II) chloride'], ['Name FeCl3.', 'iron(III) chloride'],
    ['Name Cu2O.', 'copper(I) oxide'], ['Name CuO.', 'copper(II) oxide'],
    ['Name Na2S.', 'sodium sulfide', ['sodium sulphide']],
    ['Name Ca3N2.', 'calcium nitride'],
  ]),
  molecularCompounds: makeTextPool('molecularCompounds', [
    ['Name CO.', 'carbon monoxide'], ['Name CO2.', 'carbon dioxide'],
    ['Name N2O.', 'dinitrogen monoxide'], ['Name NO2.', 'nitrogen dioxide'],
    ['Name N2O5.', 'dinitrogen pentoxide'], ['Name PCl3.', 'phosphorus trichloride'],
    ['Name PCl5.', 'phosphorus pentachloride'], ['Name SF6.', 'sulfur hexafluoride', ['sulphur hexafluoride']],
    ['Name Cl2O7.', 'dichlorine heptoxide'], ['Name SiCl4.', 'silicon tetrachloride'],
  ]),
  oxoacids: makeTextPool('oxoacids', [
    ['Name HNO3(aq).', 'nitric acid'], ['Name HNO2(aq).', 'nitrous acid'],
    ['Name H2SO4(aq).', 'sulfuric acid', ['sulphuric acid']],
    ['Name H2SO3(aq).', 'sulfurous acid', ['sulphurous acid']],
    ['Name H3PO4(aq).', 'phosphoric acid'], ['Name H3PO3(aq).', 'phosphorous acid'],
    ['Name HClO(aq).', 'hypochlorous acid'], ['Name HClO2(aq).', 'chlorous acid'],
    ['Name HClO3(aq).', 'chloric acid'], ['Name HClO4(aq).', 'perchloric acid'],
  ]),
  hydrates: makeTextPool('hydrates', [
    ['Name CuSO4·5H2O.', 'copper(II) sulfate pentahydrate', ['copper(II) sulphate pentahydrate']],
    ['Name CoCl2·6H2O.', 'cobalt(II) chloride hexahydrate'],
    ['Name MgSO4·7H2O.', 'magnesium sulfate heptahydrate', ['magnesium sulphate heptahydrate']],
    ['Name Na2CO3·10H2O.', 'sodium carbonate decahydrate'],
    ['Name CaSO4·2H2O.', 'calcium sulfate dihydrate', ['calcium sulphate dihydrate']],
    ['Name BaCl2·2H2O.', 'barium chloride dihydrate'],
    ['Name FeSO4·7H2O.', 'iron(II) sulfate heptahydrate', ['iron(II) sulphate heptahydrate']],
    ['Name ZnSO4·7H2O.', 'zinc sulfate heptahydrate', ['zinc sulphate heptahydrate']],
    ['Name NiCl2·6H2O.', 'nickel(II) chloride hexahydrate'],
    ['Name Na2S2O3·5H2O.', 'sodium thiosulfate pentahydrate', ['sodium thiosulphate pentahydrate']],
  ]),
  peroxides: makeTextPool('peroxides', [
    ['Name H2O2.', 'hydrogen peroxide'], ['Name Na2O2.', 'sodium peroxide'],
    ['Name K2O2.', 'potassium peroxide'], ['Name Li2O2.', 'lithium peroxide'],
    ['Name MgO2.', 'magnesium peroxide'], ['Name CaO2.', 'calcium peroxide'],
    ['Name SrO2.', 'strontium peroxide'], ['Name BaO2.', 'barium peroxide'],
    ['Name ZnO2.', 'zinc peroxide'], ['Name CdO2.', 'cadmium peroxide'],
  ]),
  inorganicHydrides: makeTextPool('inorganicHydrides', [
    ['Name NaH.', 'sodium hydride'], ['Name KH.', 'potassium hydride'],
    ['Name CaH2.', 'calcium hydride'], ['Name MgH2.', 'magnesium hydride'],
    ['Name AlH3.', 'aluminium hydride', ['aluminum hydride']],
    ['Name LiAlH4.', 'lithium tetrahydridoaluminate', ['lithium aluminium hydride', 'lithium aluminum hydride']],
    ['Name NH3.', 'azane', ['ammonia']],
    ['Name PH3.', 'phosphane', ['phosphine']],
    ['Name H2S.', 'hydrogen sulfide', ['hydrogen sulphide']],
    ['Name SiH4.', 'silane'],
  ]),
  oxosalts: makeTextPool('oxosalts', [
    ['Name Na2SO4.', 'sodium sulfate', ['sodium sulphate']],
    ['Name KNO3.', 'potassium nitrate'],
    ['Name CaCO3.', 'calcium carbonate'],
    ['Name NaHCO3.', 'sodium hydrogen carbonate', ['sodium bicarbonate']],
    ['Name Na3PO4.', 'sodium phosphate', ['trisodium phosphate']],
    ['Name KMnO4.', 'potassium permanganate', ['potassium manganate(VII)']],
    ['Name K2Cr2O7.', 'potassium dichromate', ['potassium dichromate(VI)']],
    ['Name NaClO.', 'sodium hypochlorite', ['sodium chlorate(I)']],
    ['Name NaClO3.', 'sodium chlorate'],
    ['Name CuSO4.', 'copper(II) sulfate', ['copper(II) sulphate']],
  ]),
  coordination: makeTextPool('coordination', [
    ['Name [Co(NH3)6]Cl3.', 'hexaamminecobalt(III) chloride'],
    ['Name [Cu(NH3)4]SO4.', 'tetraamminecopper(II) sulfate', ['tetraamminecopper(II) sulphate']],
    ['Name K4[Fe(CN)6].', 'potassium hexacyanidoferrate(II)'],
    ['Name K3[Fe(CN)6].', 'potassium hexacyanidoferrate(III)'],
    ['Name [Ag(NH3)2]Cl.', 'diamminesilver(I) chloride'],
    ['Name [Pt(NH3)2Cl2].', 'diamminedichloridoplatinum(II)'],
    ['Name [Cr(H2O)6]Cl3.', 'hexaaquachromium(III) chloride'],
    ['Name Na2[Zn(OH)4].', 'sodium tetrahydroxidozincate(II)'],
    ['Name [Ni(CO)4].', 'tetracarbonylnickel(0)'],
    ['Name [CoCl4]2−.', 'tetrachloridocobaltate(II)'],
  ]),
  coordinationIsomerism: makeTextPool('coordinationIsomerism', [
    ['Name cis-[Pt(NH3)2Cl2].', 'cis-diamminedichloridoplatinum(II)'],
    ['Name trans-[Pt(NH3)2Cl2].', 'trans-diamminedichloridoplatinum(II)'],
    ['Name Δ-[Co(en)3]Cl3.', 'tris(ethane-1,2-diamine)cobalt(III) chloride'],
    ['Name Λ-[Co(en)3]Cl3.', 'tris(ethane-1,2-diamine)cobalt(III) chloride'],
    ['Name [Co(NH3)5Cl]Cl2.', 'pentaamminechloridocobalt(III) chloride'],
    ['Name [Co(NH3)4Cl2]Cl.', 'tetraamminedichloridocobalt(III) chloride'],
    ['Name K4[Fe(CN)6].', 'potassium hexacyanidoferrate(II)'],
    ['Name K3[Fe(CN)6].', 'potassium hexacyanidoferrate(III)'],
    ['Name [Ag(NH3)2]NO3.', 'diamminesilver(I) nitrate'],
    ['Name [Cr(H2O)6]Cl3.', 'hexaaquachromium(III) chloride'],
  ]),
  organometallics: makeTextPool('organometallics', [
    ['Name Fe(η5-C5H5)2.', 'bis(η5-cyclopentadienyl)iron(II)', ['ferrocene']],
    ['Name Ni(CO)4.', 'tetracarbonylnickel(0)', ['nickel tetracarbonyl']],
    ['Name Fe(CO)5.', 'pentacarbonyliron(0)', ['iron pentacarbonyl']],
    ['Name Cr(CO)6.', 'hexacarbonylchromium(0)', ['chromium hexacarbonyl']],
    ['Name Mo(CO)6.', 'hexacarbonylmolybdenum(0)', ['molybdenum hexacarbonyl']],
    ['Name W(CO)6.', 'hexacarbonyltungsten(0)', ['tungsten hexacarbonyl']],
    ['Name Mn2(CO)10.', 'decacarbonyldimanganese(0)'],
    ['Name Co2(CO)8.', 'octacarbonyldicobalt(0)'],
    ['Name Ti(η5-C5H5)2.', 'bis(η5-cyclopentadienyl)titanium(II)', ['titanocene']],
    ['Name Ni(η5-C5H5)2.', 'bis(η5-cyclopentadienyl)nickel(II)', ['nickelocene']],
  ]),
};
Object.assign(questionBank, textQuestionBank);
Object.entries(textQuestionBank).forEach(([family, pool]) => {
  questionBank[family] = pool.map((item) => ({
    ...item,
    diagram: item.prompt.replace(/^Name\s*/, '').replace(/\.$/, ''),
  }));
});

function makeNamingTextPool(family, examples, { representation = 'condensed formula' } = {}) {
  if (!Array.isArray(examples)) throw new Error(`No naming examples for "${family}".`);
  return examples.map(([structure, name, , aliases = []]) => ({
    family,
    promptType: 'text',
    prompt: `Name ${structure} (${representation}).`,
    name,
    aliases,
    diagram: structure,
    atoms: [],
    bonds: [],
    carbons: 0,
  }));
}

function makeDirectTextPool(family, entries) {
  return entries.map(([prompt, answer, aliases = []]) => ({
    family, promptType: 'text', prompt, name: answer, aliases, atoms: [], bonds: [], carbons: 0,
  }));
}

function makeDihydropyranExamples(entries) {
  const hydroLocantsByDoubleBond = new Map([
    [3, [5, 6]],
    [4, [3, 6]],
    [5, [3, 4]],
  ]);
  const substituentNames = new Map([[1, 'methyl'], [2, 'ethyl']]);

  return entries.map(({ structure, formula, aliases = [], substituents = [] }) => {
    const parsed = parseLineNotation(structure);
    const oxygenIndex = parsed?.atoms.findIndex((atom) => atom.element === 'O') ?? -1;
    if (!parsed || oxygenIndex < 0) throw new Error(`Invalid dihydropyran structure: ${structure}`);

    const neighbors = parsed.atoms.map(() => []);
    parsed.bonds.forEach((bond) => {
      neighbors[bond.a].push(bond.b);
      neighbors[bond.b].push(bond.a);
    });
    const ringPaths = [];
    function findRingPaths(path) {
      const current = path[path.length - 1];
      neighbors[current].forEach((neighbor) => {
        if (neighbor === oxygenIndex) {
          if (path.length === 6) ringPaths.push(path);
          return;
        }
        if (path.length < 6 && !path.includes(neighbor)) findRingPaths([...path, neighbor]);
      });
    }
    findRingPaths([oxygenIndex]);

    function getSubstituents(path) {
      const ringAtoms = new Set(path);
      const visited = new Set();
      const result = [];
      path.slice(1).forEach((ringAtom, ringIndex) => {
        neighbors[ringAtom].filter((neighbor) => !ringAtoms.has(neighbor) && !visited.has(neighbor)).forEach((root) => {
          const branch = [];
          const pending = [root];
          visited.add(root);
          while (pending.length) {
            const atomIndex = pending.pop();
            branch.push(atomIndex);
            neighbors[atomIndex].forEach((neighbor) => {
              if (!ringAtoms.has(neighbor) && !visited.has(neighbor)) {
                visited.add(neighbor);
                pending.push(neighbor);
              }
            });
          }
          if (branch.some((atomIndex) => parsed.atoms[atomIndex].element !== 'C') || branch.length > 2) {
            throw new Error(`Unsupported dihydropyran substituent: ${structure}`);
          }
          result.push({ locant: ringIndex + 2, carbonCount: branch.length });
        });
      });
      return result.sort((left, right) =>
        left.locant - right.locant || left.carbonCount - right.carbonCount);
    }

    const numberings = ringPaths.filter((path) => {
      if (path.length !== 6 || path.slice(1).some((atomIndex) => parsed.atoms[atomIndex].element !== 'C')) return false;
      const c2 = path[1];
      const hasSingleBond = (first, second) => parsed.bonds.find((bond) =>
        (bond.a === first && bond.b === second) || (bond.a === second && bond.b === first),
      )?.order === 1;
      return hasSingleBond(c2, path[0]) && hasSingleBond(c2, path[2]) && hasSingleBond(path[5], path[0]);
    }).map((path) => {
      const locants = [];
      for (let ringIndex = 1; ringIndex < 5; ringIndex += 1) {
        const first = path[ringIndex];
        const second = path[ringIndex + 1];
        const bond = parsed.bonds.find((candidate) =>
          (candidate.a === first && candidate.b === second) || (candidate.a === second && candidate.b === first),
        );
        if (bond?.order === 2) locants.push(ringIndex + 1);
      }
      return {
        path,
        locants,
        hydroLocants: locants.length === 1 ? hydroLocantsByDoubleBond.get(locants[0]) : null,
        substituents: getSubstituents(path),
      };
    // O1 is fixed; select the direction with the lowest double-bond locants before hydro locants.
    }).sort((left, right) => {
      for (let index = 0; index < Math.max(left.locants.length, right.locants.length); index += 1) {
        const difference = (left.locants[index] ?? Infinity) - (right.locants[index] ?? Infinity);
        if (difference) return difference;
      }
      const leftHydroLocants = left.hydroLocants ?? [Infinity];
      const rightHydroLocants = right.hydroLocants ?? [Infinity];
      for (let index = 0; index < Math.max(leftHydroLocants.length, rightHydroLocants.length); index += 1) {
        const difference = (leftHydroLocants[index] ?? Infinity) - (rightHydroLocants[index] ?? Infinity);
        if (difference) return difference;
      }
      for (let index = 0; index < Math.max(left.substituents.length, right.substituents.length); index += 1) {
        const difference =
          (left.substituents[index]?.locant ?? Infinity) - (right.substituents[index]?.locant ?? Infinity);
        if (difference) return difference;
      }
      return 0;
    });
    const numbering = numberings[0];
    if (!numbering || numbering.locants.length !== 1 || !numbering.hydroLocants) {
      throw new Error(`Dihydropyran must have saturated C2 and one valid ring double bond: ${structure}`);
    }

    const actualSubstituents = numbering.substituents;
    const expectedSubstituents = [...substituents].sort((left, right) =>
      left.locant - right.locant || left.carbonCount - right.carbonCount);
    if (JSON.stringify(actualSubstituents) !== JSON.stringify(expectedSubstituents)) {
      throw new Error(`Dihydropyran substituents do not match their locants: ${structure}`);
    }

    const substituentPrefixes = expectedSubstituents.map(({ locant, carbonCount }) => {
      const groupName = substituentNames.get(carbonCount);
      if (!groupName) throw new Error(`Unsupported dihydropyran substituent size: ${structure}`);
      return { locant, carbonCount, groupName };
    }).sort((left, right) => left.groupName.localeCompare(right.groupName) || left.locant - right.locant);
    const substituentGroups = [];
    substituentPrefixes.forEach((substituent) => {
      let group = substituentGroups.find((candidate) => candidate.groupName === substituent.groupName);
      if (!group) {
        group = { groupName: substituent.groupName, locants: [] };
        substituentGroups.push(group);
      }
      group.locants.push(substituent.locant);
    });
    const multiplicativePrefixes = new Map([[1, ''], [2, 'di'], [3, 'tri'], [4, 'tetra']]);
    const prefix = substituentGroups.length
      ? `${substituentGroups.map(({ groupName, locants }) => {
        const multiplier = multiplicativePrefixes.get(locants.length);
        if (multiplier === undefined) throw new Error(`Too many dihydropyran substituents: ${structure}`);
        return `${locants.join(',')}-${multiplier}${groupName}`;
      }).join('-')}-`
      : '';
    const name = `${prefix}${numbering.hydroLocants.join(',')}-dihydro-2H-pyran`;
    return [structure, name, formula, aliases];
  });
}

const leafExamples = {
  alkadienes: [
    ['CH2=CHCH=CH2', 'buta-1,3-diene'], ['CH2=C=CH2', 'propa-1,2-diene'],
    ['CH2=CHCH2CH=CH2', 'penta-1,4-diene'], ['CH2=CHCH=CHCH3', 'penta-1,3-diene'],
    ['CH3CH=C=CHCH3', 'penta-2,3-diene'],
    ['CH2=CHCH2CH2CH=CH2', 'hexa-1,5-diene'],
    ['CH2=CHCH=CHCH2CH3', 'hexa-1,3-diene'],
    ['CH3CH=CHCH=CHCH3', 'hexa-2,4-diene'],
    ['CH2=C(CH3)CH=CHCH3', '2-methylpenta-1,3-diene'],
    ['CH2=CHCH(CH3)CH=CH2', '3-methylpenta-1,4-diene'],
  ],
  cycloalkenes: [
    ['C1=CCCCC1', 'cyclohexene', 'C6H10'], ['C1=CCCC1', 'cyclopentene', 'C5H8'],
    ['C1=CCCCCC1', 'cycloheptene', 'C7H12'], ['C1=CCCCCCC1', 'cyclooctene', 'C8H14'],
    ['C1=CCC1', 'cyclobutene', 'C4H6'],
  ],
  polycyclicArenes: [
    ['c1ccc2ccccc2c1', 'naphthalene', 'C10H8'], ['c1ccc2cc3ccccc3cc2c1', 'anthracene', 'C14H10'],
    ['c1ccc2c(c1)ccc1ccccc12', 'phenanthrene', 'C14H10'], ['c1ccc2cc3cc4ccccc4cc3cc2c1', 'tetracene', 'C18H12'],
    ['c1ccc2cc3cc4cc5ccccc5cc4cc3cc2c1', 'pentacene', 'C22H14'],
  ],
  oxirane: [
    ['C1CO1', 'oxirane', 'C2H4O'], ['CC1CO1', '2-methyloxirane', 'C3H6O'],
    ['CCC1CO1', '2-ethyloxirane', 'C4H8O'],
    ['CC1(C)CO1', '2,2-dimethyloxirane', 'C4H8O'],
    ['CC1OC1C', '2,3-dimethyloxirane', 'C4H8O'],
  ],
  tetrahydrofuran: [
    ['O1CCCC1', 'oxolane', 'C4H8O', ['tetrahydrofuran', 'THF']],
    ['CC1CCCO1', '2-methyloxolane', 'C5H10O', ['2-methyltetrahydrofuran']],
    ['CC1COCC1', '3-methyloxolane', 'C5H10O', ['3-methyltetrahydrofuran']],
    ['CCC1CCCO1', '2-ethyloxolane', 'C6H12O'],
    ['CC1CCC(C)O1', '2,5-dimethyloxolane', 'C6H12O'],
  ],
  piperidine: [
    ['N1CCCCC1', 'piperidine', 'C5H11N'],
    ['CC1CCCCN1', '2-methylpiperidine', 'C6H13N'],
    ['CC1CCCNC1', '3-methylpiperidine', 'C6H13N'],
    ['CC1CCNCC1', '4-methylpiperidine', 'C6H13N'],
    ['CC1CCCC(C)N1', '2,6-dimethylpiperidine', 'C7H15N'],
  ],
  dihydropyran: makeDihydropyranExamples([
    {
      structure: 'O1C=CCCC1',
      formula: 'C5H8O',
      aliases: ['2,3-dihydro-4H-pyran'],
    },
    {
      structure: 'O1CC=CCC1',
      formula: 'C5H8O',
      aliases: ['3,6-dihydro-2H-pyran', '3,4-dihydro-4H-pyran'],
    },
  ]),
  pyrroline: [
    ['N1=CCCC1', '1-pyrroline', 'C4H7N'],
    ['N1C=CCC1', '2-pyrroline', 'C4H7N'],
    ['N1CC=CC1', '3-pyrroline', 'C4H7N'],
    ['N1=C(C)CCC1', '2-methyl-1-pyrroline', 'C5H9N'],
    ['N1C(C)=CCC1', '2-methyl-2-pyrroline', 'C5H9N'],
  ],
  pyridine: [
    ['n1ccccc1', 'pyridine', 'C5H5N'],
    ['n1c(C)cccc1', '2-methylpyridine', 'C6H7N'],
    ['n1cc(C)ccc1', '3-methylpyridine', 'C6H7N'],
    ['n1ccc(C)cc1', '4-methylpyridine', 'C6H7N'],
    ['n1c(C)cccc1C', '2,6-dimethylpyridine', 'C7H9N'],
  ],
  pyrimidine: [
    ['n1cnccc1', 'pyrimidine', 'C4H4N2'],
    ['n1c(C)nc(C)cc1', '2,4-dimethylpyrimidine', 'C6H8N2'],
    ['n1cnc(C)cc1C', '4,6-dimethylpyrimidine', 'C6H8N2'],
    ['n1c(N)nccc1', '2-aminopyrimidine', 'C4H5N3'],
    ['n1cncc(Br)c1', '5-bromopyrimidine', 'C4H3BrN2'],
  ],
  furan: [
    ['o1cccc1', 'furan', 'C4H4O'],
    ['o1c(C)ccc1', '2-methylfuran', 'C5H6O'], ['o1cc(C)cc1', '3-methylfuran', 'C5H6O'],
    ['o1c(C)ccc1C', '2,5-dimethylfuran', 'C6H8O'],
    ['o1c(CC)ccc1', '2-ethylfuran', 'C6H8O'],
  ],
  pyrrole: [
    ['[nH]1cccc1', '1H-pyrrole', 'C4H5N'],
    ['N1(C)C=CC=C1', '1-methyl-1H-pyrrole', 'C5H7N'],
    ['[nH]1c(C)ccc1', '2-methyl-1H-pyrrole', 'C5H7N'],
    ['[nH]1cc(C)cc1', '3-methyl-1H-pyrrole', 'C5H7N'],
    ['[nH]1c(C)ccc1C', '2,5-dimethyl-1H-pyrrole', 'C6H9N'],
  ],
  thiophene: [
    ['s1cccc1', 'thiophene', 'C4H4S'],
    ['s1c(C)ccc1', '2-methylthiophene', 'C5H6S'],
    ['s1cc(C)cc1', '3-methylthiophene', 'C5H6S'],
    ['s1c(C)ccc1C', '2,5-dimethylthiophene', 'C6H8S'],
    ['s1c(CC)ccc1', '2-ethylthiophene', 'C6H8S'],
  ],
  indole: [
    ['c1ccc2[nH]ccc2c1', '1H-indole', 'C8H7N'],
    ['c1ccc2n(C)ccc2c1', '1-methyl-1H-indole', 'C9H9N'],
    ['c1ccc2[nH]c(C)cc2c1', '2-methyl-1H-indole', 'C9H9N'],
    ['c1ccc2[nH]cc(C)c2c1', '3-methyl-1H-indole', 'C9H9N'],
    ['Cc1ccc2[nH]ccc2c1', '5-methyl-1H-indole', 'C9H9N'],
  ],
  quinoline: [
    ['c1ccc2ncccc2c1', 'quinoline', 'C9H7N'],
    ['c1ccc2cnccc2c1', 'isoquinoline', 'C9H7N'],
    ['c1ccc2ncc(C)cc2c1', '2-methylquinoline', 'C10H9N'],
    ['c1ccc2cnc(C)cc2c1', '3-methylisoquinoline', 'C10H9N'],
    ['c1ccc2nccc(C)c2c1', '4-methylquinoline', 'C10H9N'],
    ['Cc1ccc2ncccc2c1', '6-methylquinoline', 'C10H9N'],
  ],
  purine: [
    ['c1ncc2[nH]cnc2n1', 'purine', 'C5H4N4'],
    ['Nc1ncnc2[nH]cnc12', 'adenine', 'C5H5N5'],
    ['O=c1[nH]cnc2[nH]cnc12', 'hypoxanthine', 'C5H4N4O'],
    ['O=c1[nH]c(=O)c2[nH]cnc2n1', 'xanthine', 'C5H4N4O2'],
    ['O=c1[nH]c(=O)c2[nH]c(=O)[nH]c12', 'uric acid', 'C5H4N4O3'],
  ],
  imines: [
    ['CH2=NH', 'methanimine', 'CH3N'], ['CH3CH=NH', 'ethanimine', 'C2H5N'],
    ['CH3CH2CH=NH', 'propan-1-imine', 'C3H7N'], ['(CH3)2C=NH', 'propan-2-imine', 'C3H7N'],
    ['CH3CH2CH2CH=NH', 'butan-1-imine', 'C4H9N'],
  ],
  sulfides: [
    ['CH3SCH3', 'dimethyl sulfide', 'C2H6S'], ['CH3SCH2CH3', 'ethyl methyl sulfide', 'C3H8S'],
    ['CH3CH2SCH2CH3', 'diethyl sulfide', 'C4H10S'], ['CH3SCH2CH2CH3', 'methyl propyl sulfide', 'C4H10S'],
    ['C6H5SCH3', 'methyl phenyl sulfide', 'C7H8S'],
  ],
  sulfonicAcids: [
    ['CH3SO3H', 'methanesulfonic acid', 'CH4O3S'], ['CH3CH2SO3H', 'ethanesulfonic acid', 'C2H6O3S'],
    ['CH3CH2CH2SO3H', 'propanesulfonic acid', 'C3H8O3S'], ['C6H5SO3H', 'benzenesulfonic acid', 'C6H6O3S'],
    ['p-CH3C6H4SO3H', '4-methylbenzenesulfonic acid', 'C7H8O3S'],
  ],
  haloarenes: [
    ['C6H5F', 'fluorobenzene', 'C6H5F'], ['C6H5Cl', 'chlorobenzene', 'C6H5Cl'],
    ['C6H5Br', 'bromobenzene', 'C6H5Br'], ['C6H5I', 'iodobenzene', 'C6H5I'],
    ['1,4-dichlorobenzene', '1,4-dichlorobenzene', 'C6H4Cl2'],
  ],
  organolithium: [
    ['CH3Li', 'methyllithium', 'CH3Li'], ['CH3CH2Li', 'ethyllithium', 'C2H5Li'],
    ['(CH3)2CHLi', 'isopropyllithium', 'C3H7Li'], ['(CH3)3CLi', 'tert-butyllithium', 'C4H9Li'],
    ['C6H5Li', 'phenyllithium', 'C6H5Li'],
  ],
  grignard: [
    ['CH3MgBr', 'methylmagnesium bromide', 'CH3MgBr'], ['CH3CH2MgBr', 'ethylmagnesium bromide', 'C2H5MgBr'],
    ['(CH3)2CHMgBr', 'isopropylmagnesium bromide', 'C3H7MgBr'],
    ['C6H5MgBr', 'phenylmagnesium bromide', 'C6H5MgBr'],
    ['CH2=CHCH2MgCl', 'allylmagnesium chloride', 'C3H5MgCl'],
  ],
  silanes: [
    ['SiH4', 'silane', 'SiH4'], ['CH3SiH3', 'methylsilane', 'CH6Si'],
    ['(CH3)2SiH2', 'dimethylsilane', 'C2H8Si'], ['(CH3)3SiH', 'trimethylsilane', 'C3H10Si'],
    ['C6H5SiH3', 'phenylsilane', 'C6H8Si'],
  ],
  phosphines: [
    ['PH3', 'phosphane', 'PH3'], ['CH3PH2', 'methylphosphane', 'CH5P'],
    ['(CH3)2PH', 'dimethylphosphane', 'C2H7P'], ['(CH3)3P', 'trimethylphosphane', 'C3H9P'],
    ['P(C6H5)3', 'triphenylphosphane', 'C18H15P'],
  ],
  boranes: [
    ['BH3', 'borane', 'BH3'], ['B2H6', 'diborane(6)', 'B2H6'],
    ['B(CH3)3', 'trimethylborane', 'C3H9B'], ['B(C2H5)3', 'triethylborane', 'C6H15B'],
    ['BH2Cl', 'chloroborane', 'BH2Cl'],
  ],
  monosaccharides: [
    ['β-D-Glcp', 'glucose', 'C6H12O6'],
    ['β-D-Fruf', 'fructose', 'C6H12O6'],
    ['β-D-Galp', 'galactose', 'C6H12O6'],
    ['β-D-Ribf', 'ribose', 'C5H10O5'],
    ['β-D-2-deoxyribofuranose', '2-deoxyribose', 'C5H10O4'],
  ],
  oligosaccharides: [
    ['α-D-Glcp-(1→2)-β-D-Fruf', 'sucrose', 'C12H22O11'],
    ['β-D-Galp-(1→4)-D-Glcp', 'lactose', 'C12H22O11'],
    ['α-D-Glcp-(1→4)-D-Glcp', 'maltose', 'C12H22O11'],
    ['β-D-Glcp-(1→4)-D-Glcp', 'cellobiose', 'C12H22O11'],
    ['α-D-Glcp-(1→1)-α-D-Glcp', 'trehalose', 'C12H22O11'],
  ],
  polysaccharides: [
    ['[→4)-α-D-Glcp-(1→]n with α-D-Glcp-(1→6) branches', 'starch', '(C6H10O5)n'],
    ['[→4)-α-D-Glcp-(1→]n', 'amylose', '(C6H10O5)n'],
    ['[→4)-α-D-Glcp-(1→]n with frequent α-D-Glcp-(1→6) branches', 'amylopectin', '(C6H10O5)n'],
    ['[→4)-β-D-Glcp-(1→]n', 'cellulose', '(C6H10O5)n'],
    ['[→4)-α-D-Glcp-(1→]n with very frequent α-D-Glcp-(1→6) branches', 'glycogen', '(C6H10O5)n'],
  ],
  lipids: [
    ['CH3(CH2)14COOH', 'hexadecanoic acid (palmitic acid)', 'C16H32O2'],
    ['CH3(CH2)16COOH', 'octadecanoic acid (stearic acid)', 'C18H36O2'],
    ['cis-CH3(CH2)7CH=CH(CH2)7COOH', '(9Z)-octadec-9-enoic acid (oleic acid)', 'C18H34O2'],
    ['CH2(OCOC15H31)-CH(OCOC15H31)-CH2(OCOC15H31)', 'tripalmitin', 'C51H98O6'],
    ['CH2(OCOC17H35)-CH(OCOC17H35)-CH2(OCOC17H35)', 'tristearin', 'C57H110O6'],
  ],
  steroids: [
    ['gon-5-en-3β-ol nucleus; C17-(CH(CH3)CH2CH2CH(CH3)2); C27H46O', 'cholesterol', 'C27H46O'],
    ['3,11,20-trioxopregn-4-en-17,21-diol; C21H28O5', 'cortisone', 'C21H28O5'],
    ['17β-hydroxyandrost-4-en-3-one; C19H28O2', 'testosterone', 'C19H28O2'],
    ['estra-1,3,5(10)-triene-3,17β-diol; C18H24O2', 'estradiol', 'C18H24O2'],
    ['pregn-4-ene-3,20-dione; 17-acetyl side chain; C21H30O2', 'progesterone', 'C21H30O2'],
  ],
  terpenes: [
    ['CH2=CH-C(=CH2)-CH2-CH2-CH=C(CH3)-CH3', 'myrcene', 'C10H16'],
    ['1-methyl-4-(1-methylethenyl)cyclohex-1-ene', 'limonene', 'C10H16'],
    ['2,6,6-trimethylbicyclo[3.1.1]hept-2-ene', 'α-pinene', 'C10H16'],
    ['(3E,6E)-7,11-dimethyldodeca-1,3,6,10-tetraene', 'farnesene', 'C15H24'],
    ['HOCH2CH=C(CH3)CH2CH2CH=C(CH3)CH2CH2CH=C(CH3)CH3', 'farnesol', 'C15H26O'],
  ],
  alkaloids: [
    ['1,3,7-trimethylpurine-2,6-dione', 'caffeine', 'C8H10N4O2'],
    ['(5α,6α)-7,8-didehydro-4,5-epoxy-17-methylmorphinan-3,6-diol', 'morphine', 'C17H19NO3'],
    ['3-[(2S)-1-methylpyrrolidin-2-yl]pyridine', 'nicotine', 'C10H14N2'],
    ['(R)-[(6-methoxyquinolin-4-yl)]-[(2S,4S,5R)-5-vinylquinuclidin-2-yl]methanol', 'quinine', 'C20H24N2O2'],
    ['C6H5CH(OH)CH(CH3)NHCH3', 'ephedrine', 'C10H15NO'],
  ],
  crownEthers: [
    ['cyclic –(CH2CH2–O)6– ring; C12H24O6', '18-crown-6', 'C12H24O6'],
    ['cyclic –(CH2CH2–O)5– ring; C10H20O5', '15-crown-5', 'C10H20O5'],
    ['cyclic –(CH2CH2–O)4– ring; C8H16O4', '12-crown-4', 'C8H16O4'],
    ['cyclic –(CH2CH2–O)7– ring; C14H28O7', '21-crown-7', 'C14H28O7'],
    ['cyclic –(CH2CH2–O)8– ring; C16H32O8', '24-crown-8', 'C16H32O8'],
  ],
  fullerene: [
    ['C60⟨P12,H20⟩', 'buckminsterfullerene (C60)', 'C60'],
    ['C70⟨P12,H25⟩', 'fullerene C70', 'C70'],
    ['C76⟨P12,H26⟩', 'fullerene C76', 'C76'],
    ['C84⟨P12,H30⟩', 'fullerene C84', 'C84'],
    ['C(n,m)', 'carbon nanotube', 'Cn'],
  ],
};

const advancedPools = {
  peptides: makeDirectTextPool('peptides', [
    ['Name H2NCH2CONHCH(CH3)COOH.', 'glycylalanine'],
    ['Name H2NCH(CH3)CONHCH2COOH.', 'alanylglycine'],
    ['Name H2NCH2CONHCH2COOH.', 'glycylglycine'],
    ['Name H2NCH2CONHCH(CH3)CONHCH(CH2OH)COOH.', 'glycylalanylserine'],
    ['Name H2NCH(CH3)CONHCH2CONHCH(CH(CH3)2)COOH.', 'alanylglycylvaline'],
    ['Name H2NCH(CH2SH)CONHCH2COOH.', 'cysteinylglycine'],
    ['Name H2NCH2CONHCH(CH2OH)COOH.', 'glycylserine'],
    ['Name H2NCH(CH3)CONHCH(CH3)COOH.', 'alanylalanine'],
    ['Name H2NCH(CH2C6H5)CONHCH2COOH.', 'phenylalanylglycine'],
    ['Name H2NCH2CONHCH(CH2COOH)COOH.', 'glycylaspartic acid'],
  ]),
  proteins: makeDirectTextPool('proteins', [
    ['Name H2N-Gly-Ala-Ser-Val-COOH.', 'glycylalanylserylvaline'],
    ['Name H2N-Ala-Gly-Leu-COOH.', 'alanylglycylleucine'],
    ['Name H2N-Met-Gly-Ser-COOH.', 'methionylglycylserine'],
    ['Name H2N-Phe-Gly-Ala-COOH.', 'phenylalanylglycylalanine'],
    ['Name H2N-Val-Leu-Gly-COOH.', 'valylleucylglycine'],
    ['Name H2N-Lys-Ala-Gly-COOH.', 'lysylalanylglycine'],
    ['Name H2N-Ser-Thr-Gly-COOH.', 'serylthreonylglycine'],
    ['Name H2N-Cys-Gly-Ala-COOH.', 'cysteinylglycylalanine'],
    ['Name H2N-Asp-Gly-Val-COOH.', 'aspartylglycylvaline'],
    ['Name H2N-Trp-Ala-Gly-COOH.', 'tryptophylalanylglycine'],
  ]),
  nucleosides: makeDirectTextPool('nucleosides', [
    ['Name adenine-N9-C1′-β-D-ribofuranoside.', 'adenosine'],
    ['Name guanine-N9-C1′-β-D-ribofuranoside.', 'guanosine'],
    ['Name cytosine-N1-C1′-β-D-ribofuranoside.', 'cytidine'],
    ['Name uracil-N1-C1′-β-D-ribofuranoside.', 'uridine'],
    ['Name thymine-N1-C1′-β-D-2-deoxyribofuranoside.', 'thymidine', ['deoxythymidine']],
    ['Name adenine-N9-C1′-β-D-ribofuranoside with 2′-OCH3.', '2′-O-methyladenosine'],
    ['Name 5-methylcytosine-N1-C1′-β-D-ribofuranoside.', '5-methylcytidine'],
    ['Name adenine-N9-C1′-β-D-2-deoxyribofuranoside.', '2-deoxyadenosine', ['deoxyadenosine']],
    ['Name guanine-N9-C1′-β-D-2-deoxyribofuranoside.', '2-deoxyguanosine', ['deoxyguanosine']],
    ['Name cytosine-N1-C1′-β-D-2-deoxyribofuranoside.', '2-deoxycytidine', ['deoxycytidine']],
  ]),
  nucleotides: makeDirectTextPool('nucleotides', [
    ['Name adenine–N9–β-D-ribofuranose–5′-O-PO3H2.', 'adenosine 5′-monophosphate', ['AMP']],
    ['Name adenine–N9–β-D-ribofuranose–5′-O-P(O)(OH)-O-P(O)(OH)2.', 'adenosine diphosphate', ['ADP']],
    ['Name adenine–N9–β-D-ribofuranose–5′-O-P(O)(OH)-O-P(O)(OH)-O-P(O)(OH)2.', 'adenosine triphosphate', ['ATP']],
    ['Name guanine–N9–β-D-ribofuranose–5′-triphosphate.', 'guanosine triphosphate', ['GTP']],
    ['Name cytosine–N1–β-D-ribofuranose–5′-triphosphate.', 'cytidine triphosphate', ['CTP']],
    ['Name uracil–N1–β-D-ribofuranose–5′-triphosphate.', 'uridine triphosphate', ['UTP']],
    ['Name adenine–N9–β-D-2-deoxyribofuranose–5′-O-PO3H2.', 'deoxyadenosine monophosphate', ['dAMP']],
    ['Name guanine–N9–β-D-2-deoxyribofuranose–5′-O-PO3H2.', 'deoxyguanosine monophosphate', ['dGMP']],
    ['Name adenine–N9–β-D-ribofuranose–3′,5′-cyclic phosphate.', 'adenosine 3′,5′-cyclic monophosphate', ['cAMP']],
    ['Name guanine–N9–β-D-ribofuranose–5′-O-PO3H2 (GMP).', 'guanosine 5′-monophosphate', ['GMP']],
  ]),
  nucleicAcids: makeDirectTextPool('nucleicAcids', [
    ['Name DNA 5′-d(ApTpGpCp)-3′.', 'DNA oligonucleotide d(ATGC)'],
    ['Name DNA 5′-d(GpCpApTp)-3′.', 'DNA oligonucleotide d(GCAT)'],
    ['Name DNA 5′-d(TpApApGpCp)-3′.', 'DNA oligonucleotide d(TAAGC)'],
    ['Name RNA 5′-ApUpGpCp-3′.', 'RNA oligonucleotide AUGC'],
    ['Name RNA 5′-GpCpUpAp-3′.', 'RNA oligonucleotide GCUA'],
    ['Name RNA 5′-UpUpCpGpAp-3′.', 'RNA oligonucleotide UUCGA', ['UUCGA']],
    ['Name the double strand 5′-d(ApTpGpCp)-3′ / 3′-d(TpApCpGp)-5′.', 'DNA duplex ATGC'],
    ['Name the double strand 5′-d(GpCpApTp)-3′ / 3′-d(CpGpTpAp)-5′.', 'DNA duplex GCAT'],
    ['Name RNA 5′-ApApApApAp-3′.', 'polyadenylic acid', ['poly(A)']],
    ['Name RNA 5′-UpUpUpUpUp-3′.', 'polyuridylic acid', ['poly(U)']],
  ]),
  sourcePolymers: makeDirectTextPool('sourcePolymers', [
    ['–[CH2–C(CH3)=CH–CH2]n– (cis configuration)', 'natural rubber', ['cis-1,4-polyisoprene']],
    ['–[→4)-β-D-Glcp-(1→]n–', 'rayon', ['regenerated cellulose']],
    ['–[Gly-Ala-Gly-Ala]n–', 'silk fibroin', ['silk']],
    ['–[Ala-Gly-Ser-Cys]n–', 'keratin'],
    ['–[O–CH(CH3)–CH2–CO]n–', 'poly(3-hydroxybutyrate)', ['PHB']],
    ['–[→4)-β-D-GlcN-(1→]n–', 'chitosan'],
    ['–[β-D-ManA-(1→4)-α-L-GulA]n–', 'alginate'],
    ['–[C9H10O2]n–', 'lignin'],
    ['–[NH-p-C6H4-NH-CO-p-C6H4-CO]n–', 'poly(p-phenylene terephthalamide)', ['PPTA', 'Kevlar']],
    ['–[→4)-α-D-Glcp-(1→]n–', 'amylose'],
  ]),
  spiro: makeDirectTextPool('spiro', [
    ['C1CCC2(C1)CCCC2', 'spiro[4.4]nonane'],
    ['C1CC2(C1)CCCC2', 'spiro[3.4]octane'],
    ['C1CC2(C1)CCC2', 'spiro[3.3]heptane'],
    ['C1C2(C1)CCC2', 'spiro[2.3]hexane'],
    ['C1CCC2(C1)CCCCC2', 'spiro[4.5]decane'],
    ['C1C2(C1)CCCCC2', 'spiro[2.5]octane'],
    ['C1CC2(C1)CCCCC2', 'spiro[3.5]nonane'],
    ['C1C2(C1)CCCC2', 'spiro[2.4]heptane'],
    ['C1CCCC2(C1)CCCCC2', 'spiro[5.5]undecane'],
    ['C1CCCC2(C1)CCCCCC2', 'spiro[5.6]dodecane'],
  ]),
  bridged: makeDirectTextPool('bridged', [
    ['C1CC2CCC1C2', 'bicyclo[2.2.1]heptane', ['norbornane']],
    ['C1CC2CCC1CC2', 'bicyclo[2.2.2]octane'],
    ['C1CCC2CCC1C2', 'bicyclo[3.2.1]octane'],
    ['C1CCC2CCC1CC2', 'bicyclo[3.2.2]nonane'],
    ['C1CCC2CCCC1CC2', 'bicyclo[3.3.1]nonane'],
    ['C1CCC2CCC1CCC2', 'bicyclo[3.3.2]decane'],
    ['C1CCCC2CCC1C2', 'bicyclo[4.2.1]nonane'],
    ['C1CCCC2CCCC1C2', 'bicyclo[4.3.1]decane'],
    ['C1CCCC2CCCC1CC2', 'bicyclo[4.3.2]undecane'],
    ['C1CCCC2CCCC1CCC2', 'bicyclo[4.4.2]dodecane'],
  ]),
  cyclophanes: makeDirectTextPool('cyclophanes', [
    ['[p-C6H4-(CH2)2]2', '[2.2]paracyclophane'],
    ['[CH3-p-C6H3-(CH2)2]2', '4,4′-dimethyl[2.2]paracyclophane'],
    ['Name [m-C6H4-(CH2)2]2.', '[2.2]metacyclophane'],
    ['Name [p-C6H4-(CH2)3]2.', '[3.3]paracyclophane'],
    ['[p-C6H4-(CH2)2]2-(CH2)3', '[2.2.3]paracyclophane'],
    ['Name [m-C6H4-(CH2)3]2.', '[3.3]metacyclophane'],
    ['Name [p-C6H4-(CH2)4]2.', '[4.4]paracyclophane'],
    ['Name [o-C6H4-(CH2)2]2.', '[2.2]orthocyclophane'],
    ['[p-C6H4-(CH2)2][p-C6H4-(CH2)3]', '[2.3]paracyclophane'],
    ['[4-Br-p-C6H3-(CH2)2]2', '4,4′-dibromo[2.2]paracyclophane'],
  ]),
  cryptands: makeDirectTextPool('cryptands', [
    ['N[(CH2CH2O)2]3N', '[2.2.2]cryptand'],
    ['N[(CH2CH2O)3]2[(CH2CH2O)2]N', '[3.3.2]cryptand'],
    ['N[(CH2CH2O)2][(CH2CH2O)1]2N', '[2.1.1]cryptand'],
    ['N[(CH2CH2O)2]2[(CH2CH2O)1]N', '[2.2.1]cryptand'],
    ['N[(CH2CH2O)3]3N', '[3.3.3]cryptand'],
    ['N[(CH2CH2O)4]2[(CH2CH2O)2]N', '[4.4.2]cryptand'],
    ['N[(CH2CH2O)4]3N', '[4.4.4]cryptand'],
    ['N[(CH2CH2O)1]2[(CH2CH2O)2]N', '[1.1.2]cryptand'],
    ['N[(CH2CH2O)2][(CH2CH2O)1][(CH2CH2O)2]N', '[2.1.2]cryptand'],
    ['N[(CH2CH2O)3][(CH2CH2O)2]2N', '[3.2.2]cryptand'],
  ]),
  coordinationComplexes: makeDirectTextPool('coordinationComplexes', [
    ['Name [Co(NH3)6]Cl3.', 'hexaamminecobalt(III) chloride'],
    ['Name K4[Fe(CN)6].', 'potassium hexacyanidoferrate(II)'],
    ['Name K3[Fe(CN)6].', 'potassium hexacyanidoferrate(III)'],
    ['Name [Ag(NH3)2]Cl.', 'diamminesilver(I) chloride'],
    ['Name [Pt(NH3)2Cl2].', 'diamminedichloridoplatinum(II)'],
    ['Name [Cr(H2O)6]Cl3.', 'hexaaquachromium(III) chloride'],
    ['Name Na2[Zn(OH)4].', 'sodium tetrahydroxidozincate(II)'],
    ['Name [Co(NH3)5Cl]Cl2.', 'pentaamminechloridocobalt(III) chloride'],
    ['Name [Ni(H2O)6]Cl2.', 'hexaaquanickel(II) chloride'],
    ['Name K2[PtCl6].', 'potassium hexachloridoplatinate(IV)'],
  ]),
  organometallicClusters: makeDirectTextPool('organometallicClusters', [
    ['Name Fe2(CO)9.', 'nonacarbonyldiiron(0)'],
    ['Name Mn2(CO)10.', 'decacarbonyldimanganese(0)'],
    ['Name Co2(CO)8.', 'octacarbonyldicobalt(0)'],
    ['Name Ru3(CO)12.', 'triruthenium dodecacarbonyl'],
    ['Name Os3(CO)12.', 'triosmium dodecacarbonyl'],
    ['Name Fe3(CO)12.', 'triiron dodecacarbonyl'],
    ['Name [Rh4(CO)12].', 'tetrarhodium dodecacarbonyl'],
    ['Name [Rh6(CO)16].', 'hexarhodium hexadecacarbonyl'],
    ['Name [Ir4(CO)12].', 'tetrairidium dodecacarbonyl'],
    ['Name Ru6C(CO)17.', 'hexaruthenium carbido heptadecacarbonyl'],
  ]),
  polyoxometalates: makeDirectTextPool('polyoxometalates', [
    ['Name [PW12O40]3−.', 'phosphotungstate', ['Keggin phosphotungstate']],
    ['Name [PMo12O40]3−.', 'phosphomolybdate', ['Keggin phosphomolybdate']],
    ['Name [SiW12O40]4−.', 'silicotungstate', ['Keggin silicotungstate']],
    ['Name [SiMo12O40]4−.', 'silicomolybdate', ['Keggin silicomolybdate']],
    ['Name [V10O28]6−.', 'decavanadate'],
    ['Name [Mo6O19]2−.', 'hexamolybdate'],
    ['Name [W6O19]2−.', 'hexatungstate'],
    ['Name [Nb6O19]8−.', 'hexaniobate'],
    ['Name [Ta6O19]8−.', 'hexatantalate'],
    ['Name [H2W12O42]10−.', 'paratungstate'],
  ]),
};

leafExamples.additionPolymer = [
  ['–[CH2–CH2]n–', 'poly(ethene)', '(C2H4)n'],
  ['–[CH2–CH(CH3)]n–', 'poly(propene)', '(C3H6)n'],
  ['–[CH2–CHCl]n–', 'poly(chloroethene)', '(C2H3Cl)n'],
  ['–[CF2–CF2]n–', 'poly(tetrafluoroethene)', '(C2F4)n'],
  ['–[CH2–CH(C6H5)]n–', 'poly(phenylethene)', '(C8H8)n'],
];

const structurePolymerPool = makeDirectTextPool('structurePolymers', [
  ['Name –[CH2–CH2]n–.', 'poly(ethene)', ['polyethylene']],
  ['Name –[CH2–CH(CH3)]n–.', 'poly(propene)', ['polypropylene']],
  ['Name –[CH2–CHCl]n–.', 'poly(chloroethene)', ['PVC', 'polyvinyl chloride']],
  ['Name –[CF2–CF2]n–.', 'poly(tetrafluoroethene)', ['PTFE']],
  ['Name –[CH2–CH(C6H5)]n–.', 'poly(phenylethene)', ['polystyrene']],
  ['Name –[CH2–C(CH3)(COOCH3)]n–.', 'poly(methyl 2-methylprop-2-enoate)', ['PMMA']],
  ['Name –[CH2–CH(CN)]n–.', 'poly(acrylonitrile)', ['PAN']],
  ['Name –[CH2–CH(OCOCH3)]n–.', 'poly(vinyl acetate)'],
  ['Name –[CH2–CH(CH2CH3)]n–.', 'poly(but-1-ene)'],
  ['Name –[CH2–CH(CH2Cl)]n–.', 'poly(allyl chloride)'],
]);

const bankSources = {
  alkane: 'alkanes', alkene: 'alkenes', alkyne: 'alkynes', cycloalkane: 'cycloalkanes',
  monocyclicArene: 'aromatics', alcohol: 'alcohols', aldehyde: 'aldehydes',
  ketone: 'ketones', carboxylicAcid: 'acids', amine: 'amines', haloalkane: 'haloalkanes',
  phenol: 'phenols', ether: 'ethers', ester: 'esters', amide: 'amides',
  anhydride: 'acidAnhydrides', acylHalide: 'acylHalides', nitrile: 'nitriles',
  nitro: 'nitroCompounds', thiol: 'thiols',
};
Object.entries(bankSources).forEach(([leaf, source]) => {
  questionBank[leaf] = questionBank[source].map((item) => ({ ...item, family: leaf }));
});
Object.entries(leafExamples).forEach(([leaf, examples]) => {
  questionBank[leaf] = makeNamingTextPool(leaf, examples, {
    representation: leaf === 'dihydropyran' ? 'line notation' : 'condensed formula',
  });
});
Object.entries(advancedPools).forEach(([family, pool]) => {
  questionBank[family] = pool.map((item) => ({
    ...item,
    diagram: item.prompt.replace(/^Name\s*/, '').replace(/\.$/, ''),
  }));
});
questionBank.structurePolymers = structurePolymerPool.map((item) => ({
  ...item,
  diagram: item.prompt.replace(/^Name\s*/, '').replace(/\.$/, ''),
}));
questionBank.monomerNames = makeTextPool('monomerNames', polymerPairs.map((pair) => [
  `Name a monomer that forms ${pair.polymer}.`,
  pair.monomer,
  pair.monomerAliases,
])).map((item) => ({ ...item, diagram: item.prompt }));
questionBank.polymerNames = makeTextPool('polymerNames', polymerPairs.map((pair) => [
  `Name the polymer formed from ${pair.monomer}.`,
  pair.polymer,
  pair.polymerAliases,
])).map((item) => ({ ...item, diagram: item.prompt }));

const practiceTaxonomy = [
  { group: 'Hydrocarbons', subgroups: [
    { name: 'Acyclic · saturated', leaves: [['alkane', 'Alkane']] },
    { name: 'Acyclic · unsaturated', leaves: [['alkene', 'Alkene'], ['alkyne', 'Alkyne'], ['alkadiene', 'Alkadiene']] },
    { name: 'Cycloaliphatics', leaves: [['cycloalkane', 'Cycloalkane'], ['cycloalkene', 'Cycloalkene']] },
    { name: 'Arenes · monocyclic and polycyclic', leaves: [['monocyclicArene', 'Monocyclic arene'], ['polycyclicArene', 'Polycyclic arene']] },
  ] },
  { group: 'Heterocycles', subgroups: [
    { name: 'Alicyclic · saturated', leaves: [['oxirane', 'Oxirane'], ['tetrahydrofuran', 'Tetrahydrofuran (THF)'], ['piperidine', 'Piperidine']] },
    { name: 'Alicyclic · unsaturated', leaves: [['dihydropyran', 'Dihydropyran'], ['pyrroline', 'Pyrroline']] },
    { name: 'Heteroaromatics · monocyclic', leaves: [['pyridine', 'Pyridine'], ['pyrimidine', 'Pyrimidine / diazines'], ['furan', 'Furan'], ['pyrrole', 'Pyrrole'], ['thiophene', 'Thiophene']] },
    { name: 'Heteroaromatics · polycyclic / fused', leaves: [['indole', 'Indole'], ['quinoline', 'Quinoline'], ['purine', 'Purine']] },
  ] },
  { group: 'Functional', subgroups: [
    { name: 'Oxygen-containing', leaves: [['alcohol', 'Alcohol'], ['phenol', 'Phenol'], ['ether', 'Ether'], ['aldehyde', 'Aldehyde'], ['ketone', 'Ketone'], ['carboxylicAcid', 'Carboxylic acid'], ['ester', 'Ester'], ['anhydride', 'Anhydride'], ['acylHalide', 'Acyl halide']] },
    { name: 'Nitrogen-containing', leaves: [['amide', 'Amide'], ['amine', 'Amine'], ['nitrile', 'Nitrile'], ['nitro', 'Nitro compound'], ['imine', 'Imine']] },
    { name: 'Sulfur- and halogen-containing', leaves: [['thiol', 'Thiol'], ['sulfide', 'Sulfide'], ['sulfonicAcid', 'Sulfonic acid'], ['haloalkane', 'Haloalkane'], ['haloarene', 'Haloarene']] },
  ] },
  { group: 'Organometallic / main-group', subgroups: [
    { name: 'Main-group compounds and reagents', leaves: [['organolithium', 'Organolithium'], ['grignard', 'Grignard reagent'], ['silane', 'Silane'], ['phosphine', 'Phosphine'], ['borane', 'Borane']] },
  ] },
  { group: 'Biomolecules', subgroups: [
    { name: 'Carbohydrates', leaves: [['monosaccharide', 'Monosaccharide'], ['oligosaccharide', 'Oligosaccharide'], ['polysaccharide', 'Polysaccharide']] },
    { name: 'Amino acids, peptides, and proteins', leaves: [['aminoAcid', 'Amino acid'], ['peptide', 'Peptide'], ['protein', 'Protein']] },
    { name: 'Nucleosides, nucleotides, and nucleic acids', leaves: [['nucleoside', 'Nucleoside'], ['nucleotide', 'Nucleotide'], ['nucleicAcid', 'Nucleic acid']] },
    { name: 'Lipids and steroids', leaves: [['lipid', 'Lipid'], ['steroid', 'Steroid']] },
    { name: 'Terpenes and alkaloids', leaves: [['terpene', 'Terpene'], ['alkaloid', 'Alkaloid']] },
  ] },
  { group: 'Polymers', subgroups: [
    { name: 'Nomenclature approaches', leaves: [['structurePolymer', 'Structure-based'], ['sourcePolymer', 'Source-based']] },
    { name: 'Monomer and polymer names', leaves: [['monomerNames', 'Name the monomer'], ['polymerNames', 'Name the polymer']] },
  ] },
  { group: 'Specialized architectures', subgroups: [
    { name: 'Cages, rings, and host molecules', leaves: [['spiro', 'Spiro compounds'], ['bridged', 'Von Baeyer bridged systems'], ['cyclophane', 'Cyclophanes'], ['crownEther', 'Crown ethers'], ['cryptand', 'Cryptands']] },
    { name: 'Nanocarbons', leaves: [['fullerene', 'Fullerenes and nanocarbons']] },
  ] },
  { group: 'Inorganic / coordination', subgroups: [
    { name: 'Coordination and extended inorganic species', leaves: [['coordinationComplex', 'Coordination complexes'], ['organometallicCluster', 'Organometallic clusters'], ['polyoxometalate', 'Polyoxometalates']] },
  ] },
].map(({ group, subgroups }) => ({
  group,
  subgroups: subgroups.map(({ name, leaves }) => ({
    name,
    leaves: leaves.map(([id, label]) => ({ id, label })),
  })),
}));

const bankAliases = {
  alkadiene: 'alkadienes', cycloalkene: 'cycloalkenes', polycyclicArene: 'polycyclicArenes',
  oxirane: 'oxirane', tetrahydrofuran: 'tetrahydrofuran', piperidine: 'piperidine',
  dihydropyran: 'dihydropyran', pyrroline: 'pyrroline', pyridine: 'pyridine',
  pyrimidine: 'pyrimidine', furan: 'furan', pyrrole: 'pyrrole', thiophene: 'thiophene',
  indole: 'indole', quinoline: 'quinoline', purine: 'purine', imine: 'imines',
  sulfide: 'sulfides', sulfonicAcid: 'sulfonicAcids', haloarene: 'haloarenes',
  organolithium: 'organolithium', grignard: 'grignard', silane: 'silanes',
  phosphine: 'phosphines', borane: 'boranes', monosaccharide: 'monosaccharides',
  oligosaccharide: 'oligosaccharides', polysaccharide: 'polysaccharides',
  aminoAcid: 'aminoAcids', peptide: 'peptides', protein: 'proteins',
  nucleoside: 'nucleosides', nucleotide: 'nucleotides', nucleicAcid: 'nucleicAcids',
  lipid: 'lipids', steroid: 'steroids', terpene: 'terpenes', alkaloid: 'alkaloids',
  structurePolymer: 'structurePolymers', sourcePolymer: 'sourcePolymers',
  spiro: 'spiro', bridged: 'bridged', cyclophane: 'cyclophanes',
  crownEther: 'crownEthers', cryptand: 'cryptands', fullerene: 'fullerene',
  coordinationComplex: 'coordinationComplexes', organometallicCluster: 'organometallicClusters',
  polyoxometalate: 'polyoxometalates',
};
Object.entries(bankAliases).forEach(([leaf, poolKey]) => {
  questionBank[leaf] = (questionBank[poolKey] ?? makeNamingTextPool(leaf, leafExamples[poolKey])).map((item) => ({
    ...item, family: leaf,
  }));
});
Object.keys(questionBank).forEach((family) => {
  questionBank[family] = questionBank[family].map((item) => {
    const isTextPrompt = item.promptType === 'text';
    return {
      family: item.family,
      promptType: isTextPrompt ? 'text' : 'structure',
      prompt: item.prompt ?? null,
      name: item.name,
      aliases: item.aliases ?? [],
      carbonCount: item.carbons ?? 0,
      structure: {
        format: isTextPrompt ? 'line-notation-or-text' : 'atom-bond-graph',
        notation: item.diagram ?? null,
        atoms: item.atoms ?? [],
        bonds: item.bonds ?? [],
      },
    };
  });
});

practiceTaxonomy.forEach(({ subgroups }) => {
  subgroups.forEach(({ leaves }) => leaves.forEach(({ id: family, label }) => {
    categoryNames[family] = label;
    const pool = questionBank[family];
    const sourceExamples = leafExamples[family] ?? leafExamples[bankAliases[family]];
    const minimumQuestions = sourceExamples ? sourceExamples.length : 10;
    if (!pool || pool.length < minimumQuestions) {
      throw new Error(`Practice set "${family}" must have at least ${minimumQuestions} questions.`);
    }
    const exerciseKeys = pool.map((item) => item.promptType === 'text' ? item.prompt : item.name);
    if (new Set(exerciseKeys).size !== exerciseKeys.length) {
      throw new Error(`Practice set "${family}" contains duplicate exercises.`);
    }
    if (pool.some((item) =>
      !item.name ||
      item.promptType === 'text' && (!item.prompt || !item.structure.notation) ||
      item.promptType === 'structure' &&
        (item.prompt !== null || !item.structure.atoms.length || !Array.isArray(item.structure.bonds)))) {
      throw new Error(`Practice set "${family}" contains an incomplete question.`);
    }
  }));
});

const diagram = document.querySelector('#skeletal-diagram');
const feedback = document.querySelector('#feedback');
const note = document.querySelector('#question-note');
const answerForm = document.querySelector('#answer-form');
const answerEntry = document.querySelector('#answer-entry');
const atomCountForm = document.querySelector('#atom-count-form');
const atomCountFields = document.querySelector('#atom-count-fields');
const practiceSetList = document.querySelector('#practice-set-list');
const questionCategory = document.querySelector('#question-category');
const practiceGroupControls = [];
practiceTaxonomy.forEach(({ group, subgroups }) => {
  const section = document.createElement('section');
  section.className = 'practice-set-group';
  const heading = document.createElement('h3');
  heading.textContent = group;
  const groupCheckbox = document.createElement('input');
  groupCheckbox.type = 'checkbox';
  groupCheckbox.className = 'practice-group-checkbox';
  groupCheckbox.setAttribute('aria-label', `Select all ${group} practice sets`);
  const groupLabel = document.createElement('label');
  groupLabel.append(groupCheckbox, document.createTextNode('All'));
  const groupHeading = document.createElement('div');
  groupHeading.className = 'practice-set-heading';
  groupHeading.append(heading, groupLabel);
  section.append(groupHeading);
  const leafCheckboxes = [];
  subgroups.forEach(({ name, leaves }) => {
    const subgroup = document.createElement('div');
    subgroup.className = 'practice-set-subgroup';
    const subgroupHeading = document.createElement('h4');
    subgroupHeading.textContent = name;
    subgroup.append(subgroupHeading);
    leaves.forEach(({ id: value, label: labelText }) => {
      const label = document.createElement('label');
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'practice-set-leaf-checkbox';
      checkbox.value = value;
      checkbox.checked = true;
      leafCheckboxes.push(checkbox);
      label.append(checkbox, document.createTextNode(labelText));
      subgroup.append(label);
    });
    section.append(subgroup);
  });
  practiceSetList.append(section);
  practiceGroupControls.push({ checkbox: groupCheckbox, leaves: leafCheckboxes });
});
const typeCheckboxes = practiceSetList.querySelectorAll('.practice-set-leaf-checkbox');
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

function parseLineNotation(value) {
  if (/\s/.test(value)) return null;
  const atoms = [];
  const bonds = [];
  const branches = [];
  const ringClosures = new Map();
  let currentAtom = null;
  let bondOrder = 1;
  let index = 0;

  while (index < value.length) {
    const character = value[index];
    if (character === '(') {
      branches.push(currentAtom);
      index += 1;
      continue;
    }
    if (character === ')') {
      currentAtom = branches.pop();
      if (currentAtom === undefined) return null;
      index += 1;
      continue;
    }
    if (character === '=' || character === '#') {
      bondOrder = character === '=' ? 2 : 3;
      index += 1;
      continue;
    }
    if (character === '-') {
      bondOrder = 1;
      index += 1;
      continue;
    }
    if (/\d/.test(character)) {
      if (currentAtom === null) return null;
      if (ringClosures.has(character)) {
        const closure = ringClosures.get(character);
        bonds.push({ a: closure.atom, b: currentAtom, order: bondOrder === 1 ? closure.order : bondOrder });
        ringClosures.delete(character);
      } else {
        ringClosures.set(character, { atom: currentAtom, order: bondOrder });
      }
      bondOrder = 1;
      index += 1;
      continue;
    }

    let element;
    if (character === '[') {
      const closeIndex = value.indexOf(']', index + 1);
      if (closeIndex < 0) return null;
      element = value.slice(index + 1, closeIndex);
      index = closeIndex + 1;
    } else if (/[A-Z]/.test(character)) {
      element = character;
      index += 1;
      if (index < value.length && ['Br', 'Cl'].includes(character + value[index])) {
        element += value[index];
        index += 1;
      }
      if (element === 'H') return null;
    } else if (/[cnosp]/.test(character)) {
      element = character;
      index += 1;
    } else {
      return null;
    }

    const atomIndex = atoms.length;
    atoms.push({
      element,
      aromatic: /^[cnosp]/.test(element),
      aromaticPi: element === 'c' || element === 'n',
    });
    if (currentAtom !== null) {
      const aromaticBond = bondOrder === 1 && atoms[currentAtom].aromatic && atoms[atomIndex].aromatic;
      bonds.push({ a: currentAtom, b: atomIndex, order: aromaticBond ? 1.5 : bondOrder });
    }
    currentAtom = atomIndex;
    bondOrder = 1;
  }

  if (!atoms.length || ringClosures.size || branches.length || bonds.length < atoms.length - 1) return null;
  atoms.forEach((atom, atomIndex) => {
    const hasAliphaticSubstituent = bonds.some((bond) => {
      const neighbor = bond.a === atomIndex ? bond.b : bond.b === atomIndex ? bond.a : null;
      return neighbor !== null && !atoms[neighbor].aromatic;
    });
    if (atom.element === 'n' && hasAliphaticSubstituent) {
      atom.aromaticPi = false;
    }
  });
  const unmatchedAromaticAtoms = new Set(atoms.flatMap((atom, atomIndex) => atom.aromaticPi ? [atomIndex] : []));
  const aromaticBondIndexes = bonds.flatMap((bond, bondIndex) => bond.order === 1.5 ? [bondIndex] : []);
  const aromaticMatching = [];
  function matchAromaticAtoms(unmatched) {
    if (unmatched.size === 0) return true;
    let atomToMatch = null;
    let availableBonds = null;
    unmatched.forEach((atomIndex) => {
      const candidates = aromaticBondIndexes.filter((bondIndex) => {
        const bond = bonds[bondIndex];
        const neighbor = bond.a === atomIndex ? bond.b : bond.b === atomIndex ? bond.a : null;
        return neighbor !== null && unmatched.has(neighbor) && atoms[neighbor].aromaticPi;
      });
      if (availableBonds === null || candidates.length < availableBonds.length) {
        atomToMatch = atomIndex;
        availableBonds = candidates;
      }
    });
    if (!availableBonds?.length) return false;
    for (const bondIndex of availableBonds) {
      const bond = bonds[bondIndex];
      const neighbor = bond.a === atomToMatch ? bond.b : bond.a;
      const remaining = new Set(unmatched);
      remaining.delete(atomToMatch);
      remaining.delete(neighbor);
      aromaticMatching.push(bondIndex);
      if (matchAromaticAtoms(remaining)) return true;
      aromaticMatching.pop();
    }
    return false;
  }
  if (aromaticBondIndexes.length && !matchAromaticAtoms(unmatchedAromaticAtoms)) {
    const unmatched = new Set(unmatchedAromaticAtoms);
    while (unmatched.size) {
      let atomToMatch = null;
      let availableBonds = [];
      unmatched.forEach((atomIndex) => {
        const candidates = aromaticBondIndexes.filter((bondIndex) => {
          const bond = bonds[bondIndex];
          const neighbor = bond.a === atomIndex ? bond.b : bond.b === atomIndex ? bond.a : null;
          return neighbor !== null && unmatched.has(neighbor) && atoms[neighbor].aromaticPi;
        });
        if (atomToMatch === null || candidates.length < availableBonds.length) {
          atomToMatch = atomIndex;
          availableBonds = candidates;
        }
      });
      if (!availableBonds.length) {
        unmatched.delete(atomToMatch);
        continue;
      }
      const bondIndex = availableBonds[0];
      const bond = bonds[bondIndex];
      unmatched.delete(atomToMatch);
      unmatched.delete(bond.a === atomToMatch ? bond.b : bond.a);
      aromaticMatching.push(bondIndex);
    }
  }
  const doubleAromaticBonds = new Set(aromaticMatching);
  aromaticBondIndexes.forEach((bondIndex) => {
    bonds[bondIndex].order = doubleAromaticBonds.has(bondIndex) ? 2 : 1;
  });
  return { atoms, bonds };
}

function drawLineNotation(item, notation, category) {
  const structure = parseLineNotation(notation);
  if (!structure) return false;
  const { atoms, bonds } = structure;
  const positions = atoms.map((_, index) => {
    const angle = (2 * Math.PI * index) / atoms.length - Math.PI / 2;
    const radius = Math.max(65, Math.min(180, atoms.length * 10));
    return { x: 500 + radius * Math.cos(angle), y: 270 + radius * Math.sin(angle) };
  });

  for (let iteration = 0; iteration < 120; iteration += 1) {
    const forces = positions.map(() => ({ x: 0, y: 0 }));
    positions.forEach((position, firstIndex) => {
      positions.forEach((other, secondIndex) => {
        if (firstIndex === secondIndex) return;
        const dx = position.x - other.x;
        const dy = position.y - other.y;
        const distanceSquared = Math.max(100, (dx * dx) + (dy * dy));
        const scale = 950 / distanceSquared;
        forces[firstIndex].x += dx * scale;
        forces[firstIndex].y += dy * scale;
      });
    });
    bonds.forEach((bond) => {
      const first = positions[bond.a];
      const second = positions[bond.b];
      const dx = second.x - first.x;
      const dy = second.y - first.y;
      const distance = Math.max(1, Math.hypot(dx, dy));
      const scale = (distance - 76) * 0.012;
      forces[bond.a].x += dx * scale;
      forces[bond.a].y += dy * scale;
      forces[bond.b].x -= dx * scale;
      forces[bond.b].y -= dy * scale;
    });
    positions.forEach((position, atomIndex) => {
      position.x += Math.max(-3, Math.min(3, forces[atomIndex].x));
      position.y += Math.max(-3, Math.min(3, forces[atomIndex].y));
    });
  }

  const svgNamespace = 'http://www.w3.org/2000/svg';
  diagram.replaceChildren();
  const bondGroup = document.createElementNS(svgNamespace, 'g');
  bondGroup.setAttribute('class', 'skeletal-name-bonds');
  bonds.forEach((bond) => {
    const first = positions[bond.a];
    const second = positions[bond.b];
    const dx = second.x - first.x;
    const dy = second.y - first.y;
    const length = Math.max(1, Math.hypot(dx, dy));
    const offsetX = (-dy / length) * 4;
    const offsetY = (dx / length) * 4;
    const lineCount = bond.order;
    for (let lineIndex = 0; lineIndex < lineCount; lineIndex += 1) {
      const offset = lineIndex - ((lineCount - 1) / 2);
      const shortening = bond.order === 2 && lineIndex === 1 ? 0.16 : 0;
      const line = document.createElementNS(svgNamespace, 'line');
      line.setAttribute('x1', String(first.x + (dx * shortening) + (offsetX * offset)));
      line.setAttribute('y1', String(first.y + (dy * shortening) + (offsetY * offset)));
      line.setAttribute('x2', String(second.x - (dx * shortening) + (offsetX * offset)));
      line.setAttribute('y2', String(second.y - (dy * shortening) + (offsetY * offset)));
      bondGroup.append(line);
    }
  });
  diagram.append(bondGroup);
  atoms.forEach((atom, atomIndex) => {
    if (atom.element === 'C' || atom.element === 'c') return;
    const label = document.createElementNS(svgNamespace, 'text');
    label.setAttribute('class', 'skeletal-name-label');
    label.setAttribute('x', String(positions[atomIndex].x));
    label.setAttribute('y', String(positions[atomIndex].y + 5));
    label.textContent = atom.element.replace(/^([a-z])/, (letter) => letter.toUpperCase());
    diagram.append(label);
  });
  const padding = 70;
  const minX = Math.min(...positions.map((position) => position.x)) - padding;
  const maxX = Math.max(...positions.map((position) => position.x)) + padding;
  const minY = Math.min(...positions.map((position) => position.y)) - padding;
  const maxY = Math.max(...positions.map((position) => position.y)) + padding;
  diagramBaseViewBox = { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
  updateDiagramZoom();
  diagram.setAttribute('aria-label', `Skeletal structural diagram for ${category}: ${notation}`);
  diagramViewHint.textContent = 'Skeletal structure · press Tab to draw your answer';
  return true;
}

function drawQuestion(item) {
  const category = categoryNames[item.family].toLowerCase();
  const article = /^[aeiou]/.test(category) ? 'an' : 'a';
  questionCategory.textContent = categoryNames[item.family];
  questionCategory.classList.add('is-censored');
  questionCategory.setAttribute('aria-label', 'Reveal compound type');
  questionCategory.setAttribute('aria-pressed', 'false');
  if (item.promptType === 'text') {
    const notation = item.structure.notation ?? item.prompt;
    if (drawLineNotation(item, notation, category)) return;
    const displayNotation = notation.replace(/[0-9]/g, (digit) => '₀₁₂₃₄₅₆₇₈₉'[Number(digit)]);
    const words = displayNotation.split(/\s+/);
    const lines = [];
    let line = '';
    words.forEach((word) => {
      if (line && `${line} ${word}`.length > 38) {
        lines.push(line);
        line = word;
      } else {
        line = line ? `${line} ${word}` : word;
      }
    });
    if (line) lines.push(line);
    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttribute('class', 'skeletal-name-label nomenclature-prompt');
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('x', '500');
    text.setAttribute('y', String(270 - ((lines.length - 1) * 21)));
    lines.forEach((value, index) => {
      const span = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
      span.setAttribute('x', '500');
      if (index > 0) span.setAttribute('dy', '42');
      span.textContent = value;
      text.append(span);
    });
    diagram.replaceChildren(text);
    diagramBaseViewBox = { x: 20, y: 70, width: 960, height: 400 };
    updateDiagramZoom();
    diagram.setAttribute('aria-label', `${categoryNames[item.family]} prompt: ${notation}`);
    diagramViewHint.textContent = ['monomerNames', 'polymerNames'].includes(item.family)
      ? 'Naming prompt · enter the corresponding monomer or polymer name'
      : 'Displayed structural formula · enter the compound name or identity';
    return;
  }
  const segments = item.structure.bonds.map((bond) => {
    const first = item.structure.atoms[bond.a];
    const second = item.structure.atoms[bond.b];
    const dx = second.x - first.x;
    const dy = second.y - first.y;
    const length = Math.hypot(dx, dy) || 1;
    const offsetX = (-dy / length) * 5;
    const offsetY = (dx / length) * 5;
    const lines = Array.from({ length: bond.order }, (_, index) => index - (bond.order - 1) / 2);
    return lines.map((offset) => `<line x1="${first.x + offsetX * offset}" y1="${first.y + offsetY * offset}" x2="${second.x + offsetX * offset}" y2="${second.y + offsetY * offset}"/>`).join('');
  }).join('');
  const labels = item.structure.atoms.map((atom) => atom.element === 'C' ? '' : `<text class="skeletal-name-label" x="${atom.x}" y="${atom.y + 5}">${atom.label ?? atom.element}</text>`).join('');
  diagram.innerHTML = `<g class="skeletal-name-bonds">${segments}</g><g>${labels}</g>`;
  const padding = 80;
  const minX = Math.min(...item.structure.atoms.map((atom) => atom.x)) - padding;
  const maxX = Math.max(...item.structure.atoms.map((atom) => atom.x)) + padding;
  const minY = Math.min(...item.structure.atoms.map((atom) => atom.y)) - padding;
  const maxY = Math.max(...item.structure.atoms.map((atom) => atom.y)) + padding;
  diagramBaseViewBox = { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
  updateDiagramZoom();
  diagram.setAttribute(
    'aria-label',
    `Skeletal formula for ${article} ${category} with ${item.carbonCount} carbon${item.carbonCount === 1 ? '' : 's'}`,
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
  current = pickQuestion(pool, (item) => item.name, lastQuestionName);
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
  note.textContent = current.family === 'monomerNames'
    ? 'Use the polymer name to recall a monomer that forms it.'
    : current.family === 'polymerNames'
    ? 'Use the monomer name to recall the corresponding polymer.'
    : current.promptType === 'text'
    ? 'Identify the compound or chemical species represented in the diagram.'
    : current.family === 'multiplicativePrefixes'
    ? 'Repeated groups: di- = 2, tri- = 3; repeated double bonds use -diene, -triene, or -tetraene. Include every locant.'
    : 'Identify the parent chain, number it, then build the name.';
  answerEntry.placeholder = current.promptType === 'text'
    ? 'Enter the name or identity'
    : 'e.g. 3-methylbut-1-ene';
  answerEntry.value = '';
  locked = false;
  answeredThisRound = false;
  document.querySelector('#round-label').textContent = `round ${String(roundNumber).padStart(2, '0')}`;
  answerEntry.focus();
}

function normaliseName(value) {
  return value.trim().toLowerCase().replace(/[\s-]/g, '');
}

function countAtoms(question) {
  const counts = {};
  let hydrogens = 0;
  question.structure.atoms.forEach((atom, atomIndex) => {
    counts[atom.element] = (counts[atom.element] ?? 0) + 1;
    const labelledHydrogens = atom.label?.match(/H(\d*)/);
    if (labelledHydrogens) hydrogens += Number(labelledHydrogens[1] || 1);
    if (atom.element === 'C') {
      const bondOrder = question.structure.bonds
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
    advanceTimer = setTimeout(nextQuestion, 475);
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
    note.textContent = current.promptType === 'text'
      ? `Accepted response: ${current.name}.`
      : submittedName === normaliseName(current.name)
        ? `Systematic name: ${current.name}.`
        : `Accepted alternative. Systematic name: ${current.name}.`;
  } else {
    streak = 0;
    feedback.textContent = current.family === 'dihydropyran'
      ? `Incorrect. The correct name(s) for this structure: ${[current.name, ...current.aliases].join(' | ')}`
      : current.promptType === 'text'
        ? `Not quite. The accepted answer is ${current.name}.`
        : `Not quite. The systematic name is ${current.name}. Retry or press Tab to draw it.`;
    feedback.className = 'feedback bad';
    note.textContent = current.promptType === 'text'
      ? 'Check the nomenclature convention and answer format requested.'
      : 'Check the parent chain, locants, and suffix in the memory sheet.';
  }

  updateStats();
  if (correct) {
    advanceTimer = setTimeout(nextQuestion, 475);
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
  const nodes = item.structure.atoms.map((atom, index) => ({ id: index + 1, element: atom.element }));
  const bonds = item.structure.bonds.map((bond) => ({ a: bond.a + 1, b: bond.b + 1, order: bond.order }));
  const valences = Array(item.structure.atoms.length).fill(0);
  item.structure.bonds.forEach((bond) => {
    valences[bond.a] += bond.order;
    valences[bond.b] += bond.order;
  });
  let id = nodes.length + 1;
  valences.forEach((valence, index) => {
    const element = item.structure.atoms[index].element;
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
    advanceTimer = setTimeout(nextQuestion, 475);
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
  if (current.promptType === 'text') {
    answerMode = 'name';
    skeletalView.hidden = false;
    answerForm.hidden = false;
    atomCountForm.hidden = true;
    drawingView.hidden = true;
    diagramViewHint.textContent = 'Displayed structural formula · answer in the field below';
    answerEntry.focus();
    return;
  }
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

questionCategory.addEventListener('click', () => {
  const revealed = questionCategory.classList.toggle('is-censored') === false;
  questionCategory.setAttribute('aria-label', revealed
    ? `Hide compound type: ${questionCategory.textContent}`
    : 'Reveal compound type');
  questionCategory.setAttribute('aria-pressed', String(revealed));
});

atomCountForm.addEventListener('submit', (event) => {
  event.preventDefault();
  submitAtomCounts();
});

function updatePracticeGroupCheckboxes() {
  practiceGroupControls.forEach(({ checkbox, leaves }) => {
    const selectedLeaves = leaves.filter((leaf) => leaf.checked).length;
    checkbox.checked = selectedLeaves === leaves.length;
    checkbox.indeterminate = selectedLeaves > 0 && selectedLeaves < leaves.length;
  });
}

updatePracticeGroupCheckboxes();

function hasSelectedPracticeSet() {
  return [...typeCheckboxes].some((checkbox) => checkbox.checked);
}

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
      checkbox.checked = true;
      feedback.textContent = 'Select at least one practice set.';
      return;
    }
    updatePracticeGroupCheckboxes();
    lastQuestionName = '';
    nextQuestion();
  });
});

practiceGroupControls.forEach(({ checkbox, leaves }) => {
  let shiftClick = false;
  checkbox.addEventListener('click', (event) => {
    shiftClick = event.shiftKey;
  });
  checkbox.addEventListener('change', () => {
    if (shiftClick) {
      shiftClick = false;
      typeCheckboxes.forEach((option) => {
        option.checked = leaves.includes(option);
      });
      checkbox.checked = true;
    } else {
      leaves.forEach((leaf) => {
        leaf.checked = checkbox.checked;
      });
      if (!hasSelectedPracticeSet()) {
        leaves.forEach((leaf) => {
          leaf.checked = true;
        });
        feedback.textContent = 'Select at least one practice set.';
      }
    }
    updatePracticeGroupCheckboxes();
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