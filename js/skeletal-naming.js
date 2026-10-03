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
    ['Write the molecular formula of dimethyl ether.', 'C2H6O'],
    ['Write the molecular formula of methoxyethane.', 'C3H8O'],
    ['Write the molecular formula of 1-methoxypropane.', 'C4H10O'],
    ['Write the molecular formula of 2-methoxypropane.', 'C4H10O'],
    ['Write the molecular formula of ethoxyethane.', 'C4H10O'],
    ['Write the molecular formula of 1-ethoxypropane.', 'C5H12O'],
    ['Write the molecular formula of 2-ethoxypropane.', 'C5H12O'],
    ['Name the ether with condensed formula CH3OCH3.', 'methoxymethane', ['dimethyl ether']],
    ['Name the ether with condensed formula CH3OCH2CH3.', 'methoxyethane', ['ethyl methyl ether']],
    ['Name the ether with condensed formula CH3CH2OCH2CH3.', 'ethoxyethane', ['diethyl ether']],
  ]),
  esters: makeTextPool('esters', [
    ['Name HCOOCH3.', 'methyl methanoate'],
    ['Name HCOOCH2CH3.', 'ethyl methanoate'],
    ['Name CH3COOCH3.', 'methyl ethanoate', ['methyl acetate']],
    ['Name CH3COOCH2CH3.', 'ethyl ethanoate', ['ethyl acetate']],
    ['Name CH3CH2COOCH3.', 'methyl propanoate'],
    ['Name CH3CH2COOCH2CH3.', 'ethyl propanoate'],
    ['Name CH3CH2CH2COOCH3.', 'methyl butanoate'],
    ['Name CH3CH2CH2COOCH2CH3.', 'ethyl butanoate'],
    ['Write the molecular formula of methyl methanoate.', 'C2H4O2'],
    ['Write the molecular formula of ethyl ethanoate.', 'C4H8O2'],
  ]),
  amides: makeTextPool('amides', [
    ['Name HCONH2.', 'methanamide', ['formamide']],
    ['Name CH3CONH2.', 'ethanamide', ['acetamide']],
    ['Name CH3CH2CONH2.', 'propanamide'],
    ['Name CH3CH2CH2CONH2.', 'butanamide'],
    ['Name CH3CH2CH2CH2CONH2.', 'pentanamide'],
    ['Write the molecular formula of methanamide.', 'CH3NO'],
    ['Write the molecular formula of ethanamide.', 'C2H5NO'],
    ['Write the molecular formula of propanamide.', 'C3H7NO'],
    ['Name CH3CONHCH3.', 'N-methylethanamide'],
    ['Name CH3CON(CH3)2.', 'N,N-dimethylethanamide'],
  ]),
  nitriles: makeTextPool('nitriles', [
    ['Name HCN using the retained name.', 'hydrogen cyanide', ['methanenitrile']],
    ['Name CH3CN.', 'ethanenitrile', ['acetonitrile']],
    ['Name CH3CH2CN.', 'propanenitrile', ['propionitrile']],
    ['Name CH3CH2CH2CN.', 'butanenitrile'],
    ['Name CH3CH2CH2CH2CN.', 'pentanenitrile'],
    ['Write the molecular formula of ethanenitrile.', 'C2H3N'],
    ['Write the molecular formula of propanenitrile.', 'C3H5N'],
    ['Write the molecular formula of butanenitrile.', 'C4H7N'],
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
    ['Write the molecular formula of methanethiol.', 'CH4S'],
    ['Write the molecular formula of ethanethiol.', 'C2H6S'],
    ['Write the molecular formula of propane-1-thiol.', 'C3H8S'],
    ['Name HSCH2CH2SH.', 'ethane-1,2-dithiol'],
  ]),
  phenols: makeTextPool('phenols', [
    ['Give the retained IUPAC name for C6H5OH.', 'phenol'],
    ['Name a benzene ring bearing OH at C1 and methyl at C2.', '2-methylphenol', ['o-cresol']],
    ['Name a benzene ring bearing OH at C1 and methyl at C3.', '3-methylphenol', ['m-cresol']],
    ['Name a benzene ring bearing OH at C1 and methyl at C4.', '4-methylphenol', ['p-cresol']],
    ['Name a benzene ring bearing OH at C1 and chloro at C2.', '2-chlorophenol'],
    ['Name a benzene ring bearing OH at C1 and chloro at C3.', '3-chlorophenol'],
    ['Name a benzene ring bearing OH at C1 and chloro at C4.', '4-chlorophenol'],
    ['Name a benzene ring bearing OH at C1 and nitro at C2.', '2-nitrophenol'],
    ['Name a benzene ring bearing OH at C1 and nitro at C3.', '3-nitrophenol'],
    ['Name a benzene ring bearing OH at C1 and nitro at C4.', '4-nitrophenol'],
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
    ['Name (CH3CO)2O.', 'ethanoic anhydride', ['acetic anhydride']],
    ['Name (CH3CH2CO)2O.', 'propanoic anhydride'],
    ['Name (CH3CH2CH2CO)2O.', 'butanoic anhydride'],
    ['Name (CH3CH2CH2CH2CO)2O.', 'pentanoic anhydride'],
    ['Name (HCO)2O.', 'methanoic anhydride', ['formic anhydride']],
    ['Name HCO-O-COCH3.', 'ethanoic methanoic anhydride', ['methanoic ethanoic anhydride']],
    ['Name CH3CH2CO-O-COCH3.', 'ethanoic propanoic anhydride'],
    ['Name (C6H5CO)2O.', 'benzoic anhydride'],
    ['Write the molecular formula of butanoic anhydride.', 'C8H14O3'],
    ['Write the molecular formula of ethanoic anhydride.', 'C4H6O3'],
  ]),
  nitroCompounds: makeTextPool('nitroCompounds', [
    ['Name CH3NO2.', 'nitromethane'],
    ['Name CH3CH2NO2.', 'nitroethane'],
    ['Name CH3CH2CH2NO2.', '1-nitropropane'],
    ['Name CH3CH(NO2)CH3.', '2-nitropropane'],
    ['Name CH3CH2CH2CH2NO2.', '1-nitrobutane'],
    ['Name CH3CH(NO2)CH2CH3.', '2-nitrobutane'],
    ['Name C6H5NO2.', 'nitrobenzene'],
    ['Name a benzene ring with nitro groups at C1 and C2.', '1,2-dinitrobenzene'],
    ['Name a benzene ring with nitro groups at C1 and C3.', '1,3-dinitrobenzene'],
    ['Name a benzene ring with nitro groups at C1 and C4.', '1,4-dinitrobenzene'],
  ]),
  heterocycles: makeTextPool('heterocycles', [
    ['Give the retained name of the five-membered aromatic ring C4H4O.', 'furan'],
    ['Give the retained name of the five-membered aromatic ring C4H5N.', 'pyrrole'],
    ['Give the retained name of the five-membered aromatic ring C4H4S.', 'thiophene'],
    ['Give the retained name of the six-membered aromatic ring C5H5N.', 'pyridine'],
    ['Name the saturated six-membered ring containing one oxygen atom.', 'oxane', ['tetrahydropyran']],
    ['Name the saturated five-membered ring containing one oxygen atom.', 'oxolane', ['tetrahydrofuran']],
    ['Name the saturated six-membered ring containing one nitrogen atom.', 'piperidine'],
    ['Name the saturated five-membered ring containing one nitrogen atom.', 'pyrrolidine'],
    ['Give the retained name for the benzo[b]pyrrole fused-ring system.', 'indole'],
    ['Give the retained name for the benzo[b]pyridine fused-ring system.', 'quinoline'],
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
    ['What is the molecular formula of glucose?', 'C6H12O6'],
    ['What is the molecular formula of fructose?', 'C6H12O6'],
    ['What is the molecular formula of ribose?', 'C5H10O5'],
    ['What is the molecular formula of deoxyribose?', 'C5H10O4'],
    ['What is the molecular formula of sucrose?', 'C12H22O11'],
    ['What is the molecular formula of lactose?', 'C12H22O11'],
    ['What is the molecular formula of maltose?', 'C12H22O11'],
    ['Name the disaccharide made from glucose and fructose.', 'sucrose'],
    ['Name the disaccharide made from glucose and galactose.', 'lactose'],
    ['Name the storage polysaccharide in plants.', 'starch', ['amylose and amylopectin']],
  ]),
  additionPolymers: makeTextPool('additionPolymers', [
    ['Name the polymer formed from ethene.', 'poly(ethene)', ['polyethylene']],
    ['Name the polymer formed from propene.', 'poly(propene)', ['polypropylene']],
    ['Name the polymer formed from chloroethene.', 'poly(chloroethene)', ['polyvinyl chloride', 'PVC']],
    ['Name the polymer formed from tetrafluoroethene.', 'poly(tetrafluoroethene)', ['PTFE', 'Teflon']],
    ['Name the polymer formed from styrene (phenylethene).', 'poly(phenylethene)', ['polystyrene']],
    ['Name the polymer formed from buta-1,3-diene.', 'poly(buta-1,3-diene)', ['polybutadiene']],
    ['Name the polymer formed from acrylonitrile.', 'poly(acrylonitrile)'],
    ['Name the polymer formed from methyl 2-methylprop-2-enoate.', 'poly(methyl 2-methylprop-2-enoate)', ['PMMA', 'polymethyl methacrylate']],
    ['Name the polymer formed from ethene and propene.', 'poly(ethene-co-propene)'],
    ['Name the polymer formed from vinyl acetate.', 'poly(vinyl acetate)'],
  ]),
  condensationPolymers: makeTextPool('condensationPolymers', [
    ['Name the polyamide made from hexane-1,6-diamine and hexanedioic acid.', 'nylon 6,6', ['poly(hexamethylene adipamide)']],
    ['Name the polyamide made from caprolactam.', 'nylon 6', ['polycaprolactam']],
    ['Name the polyester made from ethane-1,2-diol and benzene-1,4-dicarboxylic acid.', 'poly(ethylene terephthalate)', ['PET']],
    ['Name the polyester made from propane-1,3-diol and benzene-1,4-dicarboxylic acid.', 'poly(trimethylene terephthalate)', ['PTT']],
    ['Name the condensation polymer made from phenol and methanal.', 'phenol-methanal resin', ['phenol-formaldehyde resin', 'Bakelite']],
    ['Name the condensation polymer made from urea and methanal.', 'urea-methanal resin', ['urea-formaldehyde resin']],
    ['Name the condensation polymer made from melamine and methanal.', 'melamine-methanal resin', ['melamine-formaldehyde resin']],
    ['Name the polyester made from butane-1,4-diol and benzene-1,4-dicarboxylic acid.', 'poly(butylene terephthalate)', ['PBT']],
    ['Name the biodegradable polyester formed from lactic acid units.', 'polylactide', ['PLA', 'poly(lactic acid)']],
    ['Name the biodegradable polyester formed from glycolic acid units.', 'polyglycolide', ['PGA', 'poly(glycolic acid)']],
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
    ['Name NH3 using its retained name.', 'azane', ['ammonia']],
    ['Name PH3 using its retained name.', 'phosphane', ['phosphine']],
    ['Name H2S(g) using its molecular-compound name.', 'hydrogen sulfide', ['hydrogen sulphide']],
    ['Name SiH4 using its retained name.', 'silane'],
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
    ['What type of isomerism distinguishes cis-[Pt(NH3)2Cl2] from trans-[Pt(NH3)2Cl2]?', 'geometrical isomerism', ['cis-trans isomerism']],
    ['What type of stereoisomerism is shown by [Co(en)3]3+?', 'optical isomerism'],
    ['In [Pt(NH3)2Cl2], what is the oxidation state of platinum?', '+2', ['2+']],
    ['In [Co(NH3)6]Cl3, what is the oxidation state of cobalt?', '+3', ['3+']],
    ['In K4[Fe(CN)6], what is the oxidation state of iron?', '+2', ['2+']],
    ['In K3[Fe(CN)6], what is the oxidation state of iron?', '+3', ['3+']],
    ['How many coordinate bonds are present in [Co(NH3)6]3+?', '6'],
    ['What is the coordination number of platinum in [PtCl6]2−?', '6'],
    ['What is the coordination number of silver in [Ag(NH3)2]+?', '2'],
    ['What is the ligand denticity of ethane-1,2-diamine (en)?', '2', ['bidentate']],
  ]),
  organometallics: makeTextPool('organometallics', [
    ['Give the IUPAC retained name of Fe(C5H5)2.', 'ferrocene', ['bis(η5-cyclopentadienyl)iron(II)']],
    ['Name Ni(CO)4.', 'tetracarbonylnickel(0)', ['nickel tetracarbonyl']],
    ['Name Fe(CO)5.', 'pentacarbonyliron(0)', ['iron pentacarbonyl']],
    ['Name Cr(CO)6.', 'hexacarbonylchromium(0)', ['chromium hexacarbonyl']],
    ['Name Mo(CO)6.', 'hexacarbonylmolybdenum(0)', ['molybdenum hexacarbonyl']],
    ['Name W(CO)6.', 'hexacarbonyltungsten(0)', ['tungsten hexacarbonyl']],
    ['Name Mn2(CO)10.', 'decacarbonyldimanganese(0)'],
    ['Name Co2(CO)8.', 'octacarbonyldicobalt(0)'],
    ['Give the common retained name of bis(η5-cyclopentadienyl)titanium(II).', 'titanocene'],
    ['Give the common retained name of bis(η5-cyclopentadienyl)nickel(II).', 'nickelocene'],
  ]),
};
Object.assign(questionBank, textQuestionBank);

function makePairedTextPool(family, examples, { representation = 'condensed formula' } = {}) {
  if (!Array.isArray(examples)) throw new Error(`No paired question examples for "${family}".`);
  return examples.flatMap(([structure, name, formula, aliases = []]) => [
    [`Name ${structure} (${representation}).`, name, aliases],
    [`${formula.includes(')n') ? 'Give the repeat-unit formula' : formula === 'Cn' ? 'Give the generic carbon composition notation' : 'Give the molecular formula'} of ${name}.`, formula, []],
  ]).map(([prompt, answer, aliases]) => ({
    family, promptType: 'text', prompt, name: answer, aliases, atoms: [], bonds: [], carbons: 0,
  }));
}

function makeDirectTextPool(family, entries) {
  return entries.map(([prompt, answer, aliases = []]) => ({
    family, promptType: 'text', prompt, name: answer, aliases, atoms: [], bonds: [], carbons: 0,
  }));
}

const leafExamples = {
  alkadienes: [
    ['CH2=CHCH=CH2', 'buta-1,3-diene', 'C4H6'], ['CH2=C=CH2', 'propa-1,2-diene', 'C3H4'],
    ['CH2=CHCH2CH=CH2', 'penta-1,4-diene', 'C5H8'], ['CH2=CHCH=CHCH3', 'penta-1,3-diene', 'C5H8'],
    ['CH3CH=C=CHCH3', 'penta-2,3-diene', 'C5H8'],
  ],
  cycloalkenes: [
    ['C6H10 ring with one C=C', 'cyclohexene', 'C6H10'], ['C5H8 ring with one C=C', 'cyclopentene', 'C5H8'],
    ['C7H12 ring with one C=C', 'cycloheptene', 'C7H12'], ['C8H14 ring with one C=C', 'cyclooctene', 'C8H14'],
    ['C4H6 ring with one C=C', 'cyclobutene', 'C4H6'],
  ],
  polycyclicArenes: [
    ['two fused benzene rings', 'naphthalene', 'C10H8'], ['three linearly fused benzene rings', 'anthracene', 'C14H10'],
    ['three angularly fused benzene rings', 'phenanthrene', 'C14H10'], ['four linearly fused benzene rings', 'tetracene', 'C18H12'],
    ['five linearly fused benzene rings', 'pentacene', 'C22H14'],
  ],
  oxirane: [
    ['C2H4O three-membered cyclic ether', 'oxirane', 'C2H4O'], ['CH3-substituted oxirane', '2-methyloxirane', 'C3H6O'],
    ['C2H5-substituted oxirane', '2-ethyloxirane', 'C4H8O'],
    ['oxirane ring with two methyl groups on the same carbon', '2,2-dimethyloxirane', 'C4H8O'],
    ['oxirane ring with one methyl group on each ring carbon', '2,3-dimethyloxirane', 'C4H8O'],
  ],
  tetrahydrofuran: [
    ['C4H8O saturated five-membered cyclic ether', 'oxolane', 'C4H8O', ['tetrahydrofuran', 'THF']],
    ['2-methyl-substituted oxolane', '2-methyloxolane', 'C5H10O', ['2-methyltetrahydrofuran']],
    ['3-methyl-substituted oxolane', '3-methyloxolane', 'C5H10O', ['3-methyltetrahydrofuran']],
    ['2-ethyl-substituted oxolane', '2-ethyloxolane', 'C6H12O'],
    ['2,5-dimethyloxolane', '2,5-dimethyloxolane', 'C6H12O'],
  ],
  piperidine: [
    ['C5H11N saturated six-membered N-heterocycle', 'piperidine', 'C5H11N'],
    ['piperidine ring with a methyl at C2', '2-methylpiperidine', 'C6H13N'],
    ['piperidine ring with a methyl at C3', '3-methylpiperidine', 'C6H13N'],
    ['piperidine ring with a methyl at C4', '4-methylpiperidine', 'C6H13N'],
    ['piperidine ring with methyl groups at C2 and C6', '2,6-dimethylpiperidine', 'C7H15N'],
  ],
  dihydropyran: [
    ['C5H8O six-membered unsaturated O-heterocycle (2-enol ether)', '3,4-dihydro-2H-pyran', 'C5H8O'],
    ['C5H8O six-membered unsaturated O-heterocycle (3-enol ether)', '3,6-dihydro-2H-pyran', 'C5H8O'],
    ['3,4-dihydro-2H-pyran bearing methyl at C2', '2-methyl-3,4-dihydro-2H-pyran', 'C6H10O'],
    ['3,4-dihydro-2H-pyran bearing ethyl at C2', '2-ethyl-3,4-dihydro-2H-pyran', 'C7H12O'],
    ['3,4-dihydro-2H-pyran bearing methyl at C2 and C6', '2,6-dimethyl-3,4-dihydro-2H-pyran', 'C7H12O'],
  ],
  pyrroline: [
    ['C4H7N five-membered ring with C=C at 2', '1-pyrroline', 'C4H7N'],
    ['C4H7N five-membered ring with C=C at 3', '2-pyrroline', 'C4H7N'],
    ['C4H7N five-membered ring with C=C at 4', '3-pyrroline', 'C4H7N'],
    ['1-pyrroline bearing methyl at C2', '2-methyl-1-pyrroline', 'C5H9N'],
    ['2-pyrroline bearing methyl at C2', '2-methyl-2-pyrroline', 'C5H9N'],
  ],
  pyridine: [
    ['C5H5N aromatic six-membered ring with one N', 'pyridine', 'C5H5N'],
    ['pyridine with one methyl substituent at C2', '2-methylpyridine', 'C6H7N'],
    ['pyridine with one methyl substituent at C3', '3-methylpyridine', 'C6H7N'],
    ['pyridine with one methyl substituent at C4', '4-methylpyridine', 'C6H7N'],
    ['pyridine with methyl substituents at C2 and C6', '2,6-dimethylpyridine', 'C7H9N'],
  ],
  pyrimidine: [
    ['C4H4N2 aromatic six-membered ring with N at 1,3', 'pyrimidine', 'C4H4N2'],
    ['pyrimidine bearing methyl groups at C2 and C4', '2,4-dimethylpyrimidine', 'C6H8N2'],
    ['pyrimidine bearing methyl groups at C4 and C6', '4,6-dimethylpyrimidine', 'C6H8N2'],
    ['pyrimidine bearing an amino group at C2', '2-aminopyrimidine', 'C4H5N3'],
    ['pyrimidine bearing bromine at C5', '5-bromopyrimidine', 'C4H3BrN2'],
  ],
  furan: [
    ['C4H4O aromatic five-membered O-heterocycle', 'furan', 'C4H4O'],
    ['furan with a methyl at C2', '2-methylfuran', 'C5H6O'], ['furan with a methyl at C3', '3-methylfuran', 'C5H6O'],
    ['furan with methyl groups at C2 and C5', '2,5-dimethylfuran', 'C6H8O'],
    ['furan with an ethyl at C2', '2-ethylfuran', 'C6H8O'],
  ],
  pyrrole: [
    ['C4H5N aromatic five-membered NH-heterocycle', '1H-pyrrole', 'C4H5N'],
    ['pyrrole N-methylated at position 1', '1-methyl-1H-pyrrole', 'C5H7N'],
    ['pyrrole with a methyl at C2', '2-methyl-1H-pyrrole', 'C5H7N'],
    ['pyrrole with a methyl at C3', '3-methyl-1H-pyrrole', 'C5H7N'],
    ['pyrrole with methyl groups at C2 and C5', '2,5-dimethyl-1H-pyrrole', 'C6H9N'],
  ],
  thiophene: [
    ['C4H4S aromatic five-membered S-heterocycle', 'thiophene', 'C4H4S'],
    ['thiophene with a methyl at C2', '2-methylthiophene', 'C5H6S'],
    ['thiophene with a methyl at C3', '3-methylthiophene', 'C5H6S'],
    ['thiophene with methyl groups at C2 and C5', '2,5-dimethylthiophene', 'C6H8S'],
    ['thiophene with an ethyl at C2', '2-ethylthiophene', 'C6H8S'],
  ],
  indole: [
    ['C8H7N fused benzene-pyrrole system', '1H-indole', 'C8H7N'],
    ['indole methylated at the pyrrole nitrogen', '1-methyl-1H-indole', 'C9H9N'],
    ['indole with methyl at C2', '2-methyl-1H-indole', 'C9H9N'],
    ['indole with methyl at C3', '3-methyl-1H-indole', 'C9H9N'],
    ['indole with methyl at C5', '5-methyl-1H-indole', 'C9H9N'],
  ],
  quinoline: [
    ['C9H7N fused benzene-pyridine system', 'quinoline', 'C9H7N'],
    ['C9H7N positional isomer with fused-ring N in the other orientation', 'isoquinoline', 'C9H7N'],
    ['quinoline with methyl at C2', '2-methylquinoline', 'C10H9N'],
    ['quinoline with methyl at C4', '4-methylquinoline', 'C10H9N'],
    ['quinoline with methyl at C6', '6-methylquinoline', 'C10H9N'],
  ],
  purine: [
    ['C5H4N4 fused imidazole-pyrimidine base', 'purine', 'C5H4N4'],
    ['C5H5N5 amino-substituted purine base', 'adenine', 'C5H5N5'],
    ['C5H4N4O oxo-substituted purine base', 'hypoxanthine', 'C5H4N4O'],
    ['C5H4N4O2 2,6-dioxo purine base', 'xanthine', 'C5H4N4O2'],
    ['C5H4N4O3 2,6,8-trioxo purine base', 'uric acid', 'C5H4N4O3'],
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
    ['aldohexose C6H12O6', 'glucose', 'C6H12O6'], ['ketohexose C6H12O6', 'fructose', 'C6H12O6'],
    ['aldohexose C6H12O6, C4 epimer of glucose', 'galactose', 'C6H12O6'],
    ['aldopentose C5H10O5', 'ribose', 'C5H10O5'], ['deoxyaldopentose C5H10O4', '2-deoxyribose', 'C5H10O4'],
  ],
  oligosaccharides: [
    ['glucose + fructose disaccharide', 'sucrose', 'C12H22O11'],
    ['glucose + galactose disaccharide', 'lactose', 'C12H22O11'],
    ['glucose + glucose disaccharide, α(1→4)', 'maltose', 'C12H22O11'],
    ['glucose + glucose disaccharide, β(1→4)', 'cellobiose', 'C12H22O11'],
    ['glucose + glucose disaccharide, α(1→1)', 'trehalose', 'C12H22O11'],
  ],
  polysaccharides: [
    ['plant storage glucose polymer with α(1→4)/α(1→6) linkages', 'starch', '(C6H10O5)n'],
    ['linear α(1→4) glucose storage polymer', 'amylose', '(C6H10O5)n'],
    ['branched plant storage glucan', 'amylopectin', '(C6H10O5)n'],
    ['linear β(1→4) glucose structural polymer', 'cellulose', '(C6H10O5)n'],
    ['animal storage branched glucose polymer', 'glycogen', '(C6H10O5)n'],
  ],
  lipids: [
    ['CH3(CH2)14COOH', 'hexadecanoic acid (palmitic acid)', 'C16H32O2'],
    ['CH3(CH2)16COOH', 'octadecanoic acid (stearic acid)', 'C18H36O2'],
    ['cis-CH3(CH2)7CH=CH(CH2)7COOH', '(9Z)-octadec-9-enoic acid (oleic acid)', 'C18H34O2'],
    ['a triacylglycerol of glycerol and three palmitoyl groups', 'tripalmitin', 'C51H98O6'],
    ['a triacylglycerol of glycerol and three stearoyl groups', 'tristearin', 'C57H110O6'],
  ],
  steroids: [
    ['C27H46O sterol with a 3β-hydroxyl group', 'cholesterol', 'C27H46O'],
    ['C21H28O5 adrenal corticosteroid', 'cortisone', 'C21H28O5'],
    ['C19H28O2 androgen', 'testosterone', 'C19H28O2'],
    ['C18H24O2 estrogen', 'estradiol', 'C18H24O2'],
    ['C21H30O2 progestogen', 'progesterone', 'C21H30O2'],
  ],
  terpenes: [
    ['C10H16 acyclic monoterpene with two C=C bonds', 'myrcene', 'C10H16'],
    ['C10H16 cyclic monoterpene found in citrus oil', 'limonene', 'C10H16'],
    ['C10H16 bicyclic monoterpene', 'α-pinene', 'C10H16'],
    ['C15H24 sesquiterpene hydrocarbon', 'farnesene', 'C15H24'],
    ['C20H32 diterpene hydrocarbon', 'cembrene', 'C20H32'],
  ],
  alkaloids: [
    ['C8H10N4O2 methylxanthine in coffee', 'caffeine', 'C8H10N4O2'],
    ['C17H19NO3 analgesic alkaloid', 'morphine', 'C17H19NO3'],
    ['C10H14N2 tobacco alkaloid', 'nicotine', 'C10H14N2'],
    ['C20H25N3O antimalarial alkaloid', 'quinine', 'C20H24N2O2'],
    ['C21H22N2O2 tropane alkaloid', 'strychnine', 'C21H22N2O2'],
  ],
  crownEthers: [
    ['18-membered ring with six O atoms', '18-crown-6', 'C12H24O6'],
    ['15-membered ring with five O atoms', '15-crown-5', 'C10H20O5'],
    ['12-membered ring with four O atoms', '12-crown-4', 'C8H16O4'],
    ['21-membered ring with seven O atoms', '21-crown-7', 'C14H28O7'],
    ['24-membered ring with eight O atoms', '24-crown-8', 'C16H32O8'],
  ],
  fullerene: [
    ['spherical carbon allotrope with 60 carbon atoms', 'buckminsterfullerene (C60)', 'C60'],
    ['ellipsoidal fullerene with 70 carbon atoms', 'fullerene C70', 'C70'],
    ['closed-cage fullerene with 76 carbon atoms', 'fullerene C76', 'C76'],
    ['closed-cage fullerene with 84 carbon atoms', 'fullerene C84', 'C84'],
    ['single-walled cylindrical carbon nanostructure', 'carbon nanotube', 'Cn'],
  ],
};

const advancedPools = {
  peptides: makeDirectTextPool('peptides', [
    ['Name the dipeptide Gly-Ala from its amino-acid residue sequence.', 'glycylalanine'],
    ['Name the dipeptide Ala-Gly from its amino-acid residue sequence.', 'alanylglycine'],
    ['Name the dipeptide Gly-Gly.', 'glycylglycine'],
    ['Name the tripeptide Gly-Ala-Ser.', 'glycylalanylserine'],
    ['Name the tripeptide Ala-Gly-Val.', 'alanylglycylvaline'],
    ['How many peptide bonds are in a dipeptide?', '1'],
    ['How many peptide bonds are in a tripeptide?', '2'],
    ['What functional linkage joins amino-acid residues in a peptide?', 'amide bond', ['peptide bond']],
    ['Which end of a peptide has the free amino group?', 'N-terminus', ['amino terminus']],
    ['Which end of a peptide has the free carboxyl group?', 'C-terminus', ['carboxyl terminus']],
  ]),
  proteins: makeDirectTextPool('proteins', [
    ['What is the amino-acid sequence level of a protein called?', 'primary structure'],
    ['What common α-helical secondary structure is stabilized by backbone hydrogen bonds?', 'alpha helix', ['α-helix']],
    ['What common extended secondary structure is stabilized by inter-strand hydrogen bonds?', 'beta sheet', ['β-sheet']],
    ['What term describes the overall three-dimensional fold of one polypeptide chain?', 'tertiary structure'],
    ['What term describes the assembly of multiple polypeptide subunits?', 'quaternary structure'],
    ['Which peptide linkage is hydrolysed when a protein is broken into amino acids?', 'peptide bond'],
    ['What is the amino-acid polymer that forms a protein called?', 'polypeptide'],
    ['Which protein structural level is encoded directly by residue order?', 'primary structure'],
    ['What is the principal class of monomers in proteins?', 'alpha-amino acids', ['amino acids']],
    ['What process changes a protein fold without changing its amino-acid sequence?', 'denaturation'],
  ]),
  nucleosides: makeDirectTextPool('nucleosides', [
    ['Name adenine linked to ribose.', 'adenosine'],
    ['Name guanine linked to ribose.', 'guanosine'],
    ['Name cytosine linked to ribose.', 'cytidine'],
    ['Name uracil linked to ribose.', 'uridine'],
    ['Name thymine linked to 2-deoxyribose.', 'thymidine', ['deoxythymidine']],
    ['Which two components make a nucleoside?', 'nitrogenous base and pentose sugar'],
    ['Does a nucleoside contain phosphate?', 'no'],
    ['Name adenine linked to 2-deoxyribose.', '2-deoxyadenosine', ['deoxyadenosine']],
    ['Name guanine linked to 2-deoxyribose.', '2-deoxyguanosine', ['deoxyguanosine']],
    ['Name cytosine linked to 2-deoxyribose.', '2-deoxycytidine', ['deoxycytidine']],
  ]),
  nucleotides: makeDirectTextPool('nucleotides', [
    ['Name adenosine with one phosphate at the 5′ position.', 'adenosine 5′-monophosphate', ['AMP']],
    ['Name adenosine with two phosphate groups.', 'adenosine diphosphate', ['ADP']],
    ['Name adenosine with three phosphate groups.', 'adenosine triphosphate', ['ATP']],
    ['Name guanosine with three phosphate groups.', 'guanosine triphosphate', ['GTP']],
    ['Name cytidine with three phosphate groups.', 'cytidine triphosphate', ['CTP']],
    ['Name uridine with three phosphate groups.', 'uridine triphosphate', ['UTP']],
    ['Name 2′-deoxyadenosine 5′-monophosphate.', 'deoxyadenosine monophosphate', ['dAMP']],
    ['Name 2′-deoxyguanosine 5′-monophosphate.', 'deoxyguanosine monophosphate', ['dGMP']],
    ['What three components make a nucleotide?', 'nitrogenous base, pentose sugar, and phosphate'],
    ['Which bond links phosphate to a nucleoside in a nucleotide?', 'phosphoester bond'],
  ]),
  nucleicAcids: makeDirectTextPool('nucleicAcids', [
    ['Expand DNA.', 'deoxyribonucleic acid'],
    ['Expand RNA.', 'ribonucleic acid'],
    ['Which pentose occurs in DNA?', '2-deoxyribose', ['deoxyribose']],
    ['Which pentose occurs in RNA?', 'ribose'],
    ['Which base is present in RNA instead of thymine?', 'uracil'],
    ['Which base is present in DNA instead of uracil?', 'thymine'],
    ['What linkage joins nucleotides along a nucleic-acid backbone?', '3′-5′ phosphodiester bond', ['phosphodiester bond']],
    ['Name the double-stranded nucleic acid that stores hereditary information.', 'DNA', ['deoxyribonucleic acid']],
    ['Name the nucleic acid commonly involved in translation.', 'RNA', ['ribonucleic acid']],
    ['Which two purines occur in DNA?', 'adenine and guanine'],
  ]),
  sourcePolymers: makeDirectTextPool('sourcePolymers', [
    ['What natural polymer is obtained from latex of Hevea brasiliensis?', 'natural rubber', ['cis-1,4-polyisoprene']],
    ['What polymer is obtained from cellulose pulp and regenerated as fibre?', 'rayon', ['regenerated cellulose']],
    ['What protein fibre is obtained from silkworm cocoons?', 'silk fibroin', ['silk']],
    ['What protein polymer is the principal component of wool?', 'keratin'],
    ['What microbial polyester is produced for biodegradable plastics?', 'poly(3-hydroxybutyrate)', ['PHB']],
    ['What polysaccharide is sourced from chitin deacetylation?', 'chitosan'],
    ['What polysaccharide is commonly sourced from seaweed and used as a gel?', 'alginate'],
    ['What natural polymer forms wood and plant cell walls with cellulose?', 'lignin'],
    ['What polyamide is commercially known as Kevlar?', 'poly(p-phenylene terephthalamide)', ['PPTA', 'Kevlar']],
    ['What polymer is made from natural isoprene units in rubber?', 'polyisoprene'],
  ]),
  spiro: makeDirectTextPool('spiro', [
    ['Name the spiro compound with two cyclopentane rings sharing one carbon.', 'spiro[4.4]nonane'],
    ['Name the spiro compound with cyclobutane and cyclopentane rings sharing one carbon.', 'spiro[3.4]octane'],
    ['Name the spiro compound with two cyclobutane rings sharing one carbon.', 'spiro[3.3]heptane'],
    ['Name the spiro compound with cyclopropane and cyclobutane rings sharing one carbon.', 'spiro[2.3]hexane'],
    ['Name the spiro compound with cyclopentane and cyclohexane rings sharing one carbon.', 'spiro[4.5]decane'],
    ['How many atoms are in the parent framework of spiro[4.4]nonane?', '9'],
    ['How many rings are present in a spiro[3.3]heptane framework?', '2'],
    ['How many atoms are shared by the two rings in a spiro compound?', '1'],
    ['What is the characteristic shared atom called in a spiro system?', 'spiro atom'],
    ['Name the spiro compound with [3.5] ring sizes.', 'spiro[3.5]nonane'],
  ]),
  bridged: makeDirectTextPool('bridged', [
    ['Name the bicyclic framework with bridge lengths 2,2,1.', 'bicyclo[2.2.1]heptane', ['norbornane']],
    ['Name the bicyclic framework with bridge lengths 2,2,2.', 'bicyclo[2.2.2]octane'],
    ['Name the bicyclic framework with bridge lengths 3,2,1.', 'bicyclo[3.2.1]octane'],
    ['Name the bicyclic framework with bridge lengths 3,2,2.', 'bicyclo[3.2.2]nonane'],
    ['Name the bicyclic framework with bridge lengths 3,3,1.', 'bicyclo[3.3.1]nonane'],
    ['Name the bicyclic framework with bridge lengths 3,3,2.', 'bicyclo[3.3.2]decane'],
    ['How many bridge paths are specified by bicyclo[a.b.c] nomenclature?', '3'],
    ['What atom count is implied by bicyclo[2.2.1]?', '7'],
    ['What atom count is implied by bicyclo[2.2.2]?', '8'],
    ['What is the longest bridge in bicyclo[3.2.1]octane?', '3 atoms'],
  ]),
  cyclophanes: makeDirectTextPool('cyclophanes', [
    ['What is the standard name for two para-phenylene rings connected by two ethylene bridges?', '[2.2]paracyclophane'],
    ['Name the cyclophane with two ethylene bridges between para phenylene rings.', '[2.2]paracyclophane'],
    ['What aromatic units are linked in a paracyclophane?', 'para-disubstituted benzene rings'],
    ['How many carbon atoms are in the two ethylene bridges of [2.2]paracyclophane?', '4'],
    ['What does the first number in [2.2]paracyclophane denote?', 'bridge length in atoms'],
    ['What type of system has aromatic rings held face-to-face by bridges?', 'cyclophane'],
    ['Name the [2.2]cyclophane with meta-linked benzene rings.', '[2.2]metacyclophane'],
    ['How many benzene rings occur in [2.2]paracyclophane?', '2'],
    ['What kind of structural constraint is characteristic of cyclophanes?', 'bridged aromatic ring arrangement'],
    ['Which locant descriptor in paracyclophane indicates para substitution?', 'para', ['4,4′']],
  ]),
  cryptands: makeDirectTextPool('cryptands', [
    ['Name the bicyclic cryptand with three ethyleneoxy bridges and two nitrogen bridgeheads.', '[2.2.2]cryptand'],
    ['What is the common name for [2.2.2]cryptand?', 'cryptand 222'],
    ['How many donor atoms are present in [2.2.2]cryptand?', '6'],
    ['How many nitrogen bridgeheads occur in a typical cryptand?', '2'],
    ['What kind of ion is commonly encapsulated by cryptand 222?', 'alkali-metal cation'],
    ['Which cryptand has bridge lengths 2,1,1?', '[2.1.1]cryptand'],
    ['Which cryptand has bridge lengths 2,2,1?', '[2.2.1]cryptand'],
    ['What is the characteristic binding topology of a cryptand?', 'three-dimensional cage'],
    ['How many bridges connect the two bridgehead nitrogens in cryptands?', '3'],
    ['Which ligand class forms inclusion complexes by enclosing a guest ion?', 'cryptand'],
  ]),
  coordinationComplexes: makeDirectTextPool('coordinationComplexes', [
    ['Name [Co(NH3)6]Cl3.', 'hexaamminecobalt(III) chloride'],
    ['Name K4[Fe(CN)6].', 'potassium hexacyanidoferrate(II)'],
    ['Name K3[Fe(CN)6].', 'potassium hexacyanidoferrate(III)'],
    ['Name [Ag(NH3)2]Cl.', 'diamminesilver(I) chloride'],
    ['Name [Pt(NH3)2Cl2].', 'diamminedichloridoplatinum(II)'],
    ['Name [Cr(H2O)6]Cl3.', 'hexaaquachromium(III) chloride'],
    ['Name Na2[Zn(OH)4].', 'sodium tetrahydroxidozincate(II)'],
    ['What is the oxidation state of cobalt in [Co(NH3)6]Cl3?', '+3'],
    ['What is the coordination number of silver in [Ag(NH3)2]+?', '2'],
    ['What is the ligand name used for NH3 in coordination nomenclature?', 'ammine'],
  ]),
  organometallicClusters: makeDirectTextPool('organometallicClusters', [
    ['Name Fe2(CO)9.', 'nonacarbonyldiiron(0)'],
    ['Name Mn2(CO)10.', 'decacarbonyldimanganese(0)'],
    ['Name Co2(CO)8.', 'octacarbonyldicobalt(0)'],
    ['Name Ru3(CO)12.', 'triruthenium dodecacarbonyl'],
    ['Name Os3(CO)12.', 'triosmium dodecacarbonyl'],
    ['How many metal atoms are in Fe2(CO)9?', '2'],
    ['How many carbonyl ligands are in Mn2(CO)10?', '10'],
    ['Which ligand bridges metal centers in many metal carbonyl clusters?', 'carbonyl'],
    ['What is the nuclearity of Ru3(CO)12?', '3'],
    ['What ligand formula does CO represent in metal carbonyl clusters?', 'carbon monoxide', ['CO']],
  ]),
  polyoxometalates: makeDirectTextPool('polyoxometalates', [
    ['Name [PW12O40]3−.', 'phosphotungstate', ['Keggin phosphotungstate']],
    ['Name [PMo12O40]3−.', 'phosphomolybdate', ['Keggin phosphomolybdate']],
    ['Name [SiW12O40]4−.', 'silicotungstate', ['Keggin silicotungstate']],
    ['Name [SiMo12O40]4−.', 'silicomolybdate', ['Keggin silicomolybdate']],
    ['Name [V10O28]6−.', 'decavanadate'],
    ['What is the central heteroatom in [PW12O40]3−?', 'phosphorus'],
    ['How many tungsten atoms occur in [PW12O40]3−?', '12'],
    ['What structural family does [PW12O40]3− belong to?', 'Keggin ion'],
    ['What metal is present in decavanadate?', 'vanadium'],
    ['Which broad class includes discrete metal-oxide anions such as [Mo6O19]2−?', 'polyoxometalate'],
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
  ['Name the polymer with repeat unit –[CH2–CH2]n–.', 'poly(ethene)', ['polyethylene']],
  ['Name the polymer with repeat unit –[CH2–CH(CH3)]n–.', 'poly(propene)', ['polypropylene']],
  ['Name the polymer with repeat unit –[CH2–CHCl]n–.', 'poly(chloroethene)', ['PVC', 'polyvinyl chloride']],
  ['Name the polymer with repeat unit –[CF2–CF2]n–.', 'poly(tetrafluoroethene)', ['PTFE']],
  ['Name the polymer with repeat unit –[CH2–CH(C6H5)]n–.', 'poly(phenylethene)', ['polystyrene']],
  ['Name the polymer with repeat unit –[CH2–C(CH3)(COOCH3)]n–.', 'poly(methyl 2-methylprop-2-enoate)', ['PMMA']],
  ['Name the polymer with repeat unit –[CH2–CH(CN)]n–.', 'poly(acrylonitrile)', ['PAN']],
  ['Name the polymer with repeat unit –[CH2–CH(OCOCH3)]n–.', 'poly(vinyl acetate)'],
  ['Name the polymer with repeat unit –[CH2–CH(CH2CH3)]n–.', 'poly(but-1-ene)'],
  ['Name the polymer with repeat unit –[CH2–CH(CH2Cl)]n–.', 'poly(allyl chloride)'],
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
  questionBank[leaf] = makePairedTextPool(leaf, examples);
});
Object.assign(questionBank, advancedPools, { structurePolymers: structurePolymerPool });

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
  ] },
  { group: 'Specialized architectures', subgroups: [
    { name: 'Cages, rings, and host molecules', leaves: [['spiro', 'Spiro compounds'], ['bridged', 'Von Baeyer bridged systems'], ['cyclophane', 'Cyclophanes'], ['crownEther', 'Crown ethers'], ['cryptand', 'Cryptands']] },
    { name: 'Nanocarbons', leaves: [['fullerene', 'Fullerenes and nanocarbons']] },
  ] },
  { group: 'Inorganic / coordination', subgroups: [
    { name: 'Coordination and extended inorganic species', leaves: [['coordinationComplex', 'Coordination complexes'], ['organometallicCluster', 'Organometallic clusters'], ['polyoxometalate', 'Polyoxometalates']] },
  ] },
];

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
  questionBank[leaf] = (questionBank[poolKey] ?? makePairedTextPool(leaf, leafExamples[poolKey])).map((item) => ({
    ...item, family: leaf,
  }));
});

practiceTaxonomy.forEach(({ subgroups }) => {
  subgroups.forEach(({ leaves }) => leaves.forEach(([family, label]) => {
    categoryNames[family] = label;
    const pool = questionBank[family];
    if (!pool || pool.length < 10) {
      throw new Error(`Practice set "${family}" must have at least 10 questions.`);
    }
    const exerciseKeys = pool.map((item) => item.promptType === 'text' ? item.prompt : item.name);
    if (new Set(exerciseKeys).size !== exerciseKeys.length) {
      throw new Error(`Practice set "${family}" contains duplicate exercises.`);
    }
    if (pool.some((item) => !item.name || !item.promptType && (!item.atoms.length || !Array.isArray(item.bonds)))) {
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
practiceTaxonomy.forEach(({ group, subgroups }) => {
  const section = document.createElement('section');
  section.className = 'practice-set-group';
  const heading = document.createElement('h3');
  heading.textContent = group;
  section.append(heading);
  subgroups.forEach(({ name, leaves }) => {
    const subgroup = document.createElement('div');
    subgroup.className = 'practice-set-subgroup';
    const subgroupHeading = document.createElement('h4');
    subgroupHeading.textContent = name;
    subgroup.append(subgroupHeading);
    leaves.forEach(([value, labelText]) => {
      const label = document.createElement('label');
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.value = value;
      checkbox.checked = true;
      label.append(checkbox, document.createTextNode(labelText));
      subgroup.append(label);
    });
    section.append(subgroup);
  });
  practiceSetList.append(section);
});
const typeCheckboxes = practiceSetList.querySelectorAll('input[type="checkbox"]');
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
  const category = categoryNames[item.family].toLowerCase();
  const article = /^[aeiou]/.test(category) ? 'an' : 'a';
  document.querySelector('#question-category').textContent = categoryNames[item.family];
  if (item.promptType === 'text') {
    const words = item.prompt.split(/\s+/);
    const lines = [];
    let line = '';
    words.forEach((word) => {
      if (line && `${line} ${word}`.length > 44) {
        lines.push(line);
        line = word;
      } else {
        line = line ? `${line} ${word}` : word;
      }
    });
    if (line) lines.push(line);
    const text = lines.map((value, index) =>
      `<tspan x="500" dy="${index === 0 ? 0 : 42}">${value}</tspan>`).join('');
    diagram.innerHTML = `<text class="skeletal-name-label nomenclature-prompt" x="500" y="${270 - ((lines.length - 1) * 21)}">${text}</text>`;
    diagramBaseViewBox = { x: 20, y: 70, width: 960, height: 400 };
    updateDiagramZoom();
    diagram.setAttribute('aria-label', `${categoryNames[item.family]} question: ${item.prompt}`);
    diagramViewHint.textContent = 'Text or formula prompt · answer in the field below';
    return;
  }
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
  note.textContent = current.promptType === 'text'
    ? 'Enter the requested name, formula, oxidation state, or nomenclature term.'
    : current.family === 'multiplicativePrefixes'
    ? 'Repeated groups: di- = 2, tri- = 3; repeated double bonds use -diene, -triene, or -tetraene. Include every locant.'
    : 'Identify the parent chain, number it, then build the name.';
  answerEntry.placeholder = current.promptType === 'text' ? 'Type your answer' : 'e.g. 3-methylbut-1-ene';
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
    note.textContent = current.promptType === 'text'
      ? `Accepted response: ${current.name}.`
      : submittedName === normaliseName(current.name)
        ? `Systematic name: ${current.name}.`
        : `Accepted alternative. Systematic name: ${current.name}.`;
  } else {
    streak = 0;
    feedback.textContent = current.promptType === 'text'
      ? `Not quite. The accepted answer is ${current.name}.`
      : `Not quite. The systematic name is ${current.name}. Retry or press Tab to draw it.`;
    feedback.className = 'feedback bad';
    note.textContent = current.promptType === 'text'
      ? 'Check the nomenclature convention and answer format requested.'
      : 'Check the parent chain, locants, and suffix in the memory sheet.';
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
  if (current.promptType === 'text') {
    answerMode = 'name';
    skeletalView.hidden = false;
    answerForm.hidden = false;
    atomCountForm.hidden = true;
    drawingView.hidden = true;
    diagramViewHint.textContent = 'Text or formula prompt · answer in the field below';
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