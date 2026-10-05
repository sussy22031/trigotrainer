import { pickDistinct } from './random-utils.js';

const roots = [
  'meth', 'eth', 'prop', 'but', 'pent', 'hex', 'hept', 'oct', 'non', 'dec', 'undec', 'dodec',
  'tridec', 'tetradec', 'pentadec', 'hexadec', 'heptadec', 'octadec', 'nonadec', 'eicos',
  'heneicos', 'docos', 'tricos', 'tetracos',
];
export const alkanes = Object.freeze(roots.map((root, index) => Object.freeze({
  name: `${root}ane`,
  carbons: index + 1,
})));

export function pick(items, key = (item) => item.name, previousKey = null) {
  return pickDistinct(items, key, previousKey);
}

export function pickAlkane(previousCarbons = null) {
  return pick(alkanes, (alkane) => alkane.carbons, previousCarbons);
}