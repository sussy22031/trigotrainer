(() => {
  const roots = [
    'meth', 'eth', 'prop', 'but', 'pent', 'hex', 'hept', 'oct', 'non', 'dec', 'undec', 'dodec',
    'tridec', 'tetradec', 'pentadec', 'hexadec', 'heptadec', 'octadec', 'nonadec', 'eicos',
    'heneicos', 'docos', 'tricos', 'tetracos',
  ];
  const alkanes = roots.map((root, index) => Object.freeze({
    name: `${root}ane`,
    carbons: index + 1,
  }));

  function pick(items, key = (item) => item.name, previousKey = null) {
    const differentItems = items.filter((item) => key(item) !== previousKey);
    const choices = differentItems.length ? differentItems : items;
    return choices[Math.floor(Math.random() * choices.length)];
  }

  window.HydrocarbonRandomizer = Object.freeze({
    alkanes: Object.freeze(alkanes),
    pick,
    pickAlkane(previousCarbons = null) {
      return pick(alkanes, (alkane) => alkane.carbons, previousCarbons);
    },
  });
})();