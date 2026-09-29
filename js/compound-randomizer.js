(() => {
  const acids = Object.freeze([
    Object.freeze({ name: 'hydrochloric acid', formula: 'HCl', formulaHtml: 'HCl', acidEquivalents: 1, molarMass: 36.46 }),
    Object.freeze({ name: 'nitric acid', formula: 'HNO3', formulaHtml: 'HNO<sub>3</sub>', acidEquivalents: 1, molarMass: 63.01 }),
    Object.freeze({ name: 'sulfuric acid', formula: 'H2SO4', formulaHtml: 'H<sub>2</sub>SO<sub>4</sub>', acidEquivalents: 2, molarMass: 98.08 }),
    Object.freeze({ name: 'acetic acid', formula: 'CH3COOH', formulaHtml: 'CH<sub>3</sub>COOH', acidEquivalents: 1, molarMass: 60.05 }),
    Object.freeze({ name: 'oxalic acid', formula: 'H2C2O4', formulaHtml: 'H<sub>2</sub>C<sub>2</sub>O<sub>4</sub>', acidEquivalents: 2, molarMass: 90.03 }),
  ]);

  const bases = Object.freeze([
    Object.freeze({ name: 'sodium hydroxide', formula: 'NaOH', formulaHtml: 'NaOH', baseEquivalents: 1, molarMass: 40.00 }),
    Object.freeze({ name: 'potassium hydroxide', formula: 'KOH', formulaHtml: 'KOH', baseEquivalents: 1, molarMass: 56.11 }),
    Object.freeze({ name: 'calcium hydroxide', formula: 'Ca(OH)2', formulaHtml: 'Ca(OH)<sub>2</sub>', baseEquivalents: 2, molarMass: 74.09 }),
    Object.freeze({ name: 'barium hydroxide', formula: 'Ba(OH)2', formulaHtml: 'Ba(OH)<sub>2</sub>', baseEquivalents: 2, molarMass: 171.34 }),
  ]);

  const combustibles = Object.freeze([
    Object.freeze({ name: 'methanol', formula: 'CH4O', carbons: 1, hydrogens: 4, oxygens: 1 }),
    Object.freeze({ name: 'ethanol', formula: 'C2H6O', carbons: 2, hydrogens: 6, oxygens: 1 }),
    Object.freeze({ name: 'propanol', formula: 'C3H8O', carbons: 3, hydrogens: 8, oxygens: 1 }),
    Object.freeze({ name: 'butanol', formula: 'C4H10O', carbons: 4, hydrogens: 10, oxygens: 1 }),
  ]);

  function pick(items, previousName = null) {
    const choices = items.filter((item) => item.name !== previousName);
    const pool = choices.length ? choices : items;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  window.CompoundRandomizer = Object.freeze({
    pickAcid(previousName = null) {
      return pick(acids, previousName);
    },
    pickBase(previousName = null) {
      return pick(bases, previousName);
    },
    pickCombustible(previousName = null) {
      return pick(combustibles, previousName);
    },
  });
})();