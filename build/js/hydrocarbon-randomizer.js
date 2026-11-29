import { pickDistinct } from './random-utils.js';

const roots = [
  'meth', 'eth', 'prop', 'but', 'pent', 'hex', 'hept', 'oct', 'non', 'dec', 'undec', 'dodec',
  'tridec', 'tetradec', 'pentadec', 'hexadec', 'heptadec', 'octadec', 'nonadec', 'eicos',
  'heneicos', 'docos', 'tricos', 'tetracos',
];
export const alkanes = Object.freeze(roots.map((root, index) => Object.freeze({
  name: `${root}ane`,
  stem: root,
  carbons: index + 1,
})));

export function alkaneByCarbons(carbons) {
  return alkanes[carbons - 1] ?? null;
}

export function stemByCarbons(carbons) {
  return roots[carbons - 1] ?? '';
}

export function pick(items, key = (item) => item.name, previousKey = null) {
  return pickDistinct(items, key, previousKey);
}

export function pickAlkane(previousCarbons = null) {
  return pick(alkanes, (alkane) => alkane.carbons, previousCarbons);
}

export function pickAlkaneInRange(minCarbons = 4, maxCarbons = 12, previousCarbons = null) {
  const pool = alkanes.filter(({ carbons }) => carbons >= minCarbons && carbons <= maxCarbons);
  return pick(pool, (alkane) => alkane.carbons, previousCarbons);
}