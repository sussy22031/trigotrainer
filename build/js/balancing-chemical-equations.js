import { pickCombustible } from './compound-randomizer.js';
import { pickAlkane } from './hydrocarbon-randomizer.js';
import { pickDistinct } from './random-utils.js';

let currentCompound;
let score = 0;
let streak = 0;
let answered = 0;
let locked = false;

const equationForm = document.querySelector('#equation-form');
const feedback = document.querySelector('#feedback');
const note = document.querySelector('#question-note');
const poolCheckboxes = [...document.querySelectorAll('.randomizer-list input[type="checkbox"]')];
const coefficientInputs = [
  document.querySelector('#fuel-coefficient'),
  document.querySelector('#oxygen-coefficient'),
  document.querySelector('#carbon-dioxide-coefficient'),
  document.querySelector('#water-coefficient'),
];

function greatestCommonDivisor(first, second) {
  return second ? greatestCommonDivisor(second, first % second) : Math.abs(first);
}

function combustionCoefficients({ carbons, hydrogens, oxygens = 0 }) {
  const coefficients = [4, (4 * carbons) + hydrogens - (2 * oxygens), 4 * carbons, 2 * hydrogens];
  const divisor = coefficients.reduce(greatestCommonDivisor);
  return coefficients.map((coefficient) => coefficient / divisor);
}

function formulaMarkup({ carbons, hydrogens, oxygens = 0 }) {
  return `C${carbons > 1 ? `<sub>${carbons}</sub>` : ''}H<sub>${hydrogens}</sub>${oxygens ? `O${oxygens > 1 ? `<sub>${oxygens}</sub>` : ''}` : ''}`;
}

function nextQuestion() {
  const enabledPools = poolCheckboxes.filter((checkbox) => checkbox.checked).map((checkbox) => checkbox.value);
  const source = pickDistinct(enabledPools);
  if (source === 'hydrocarbons') {
    const alkane = pickAlkane(currentCompound?.source === source ? currentCompound.carbons : null);
    currentCompound = { ...alkane, carbons: alkane.carbons, hydrogens: 2 * alkane.carbons + 2, oxygens: 0, source };
  } else {
    const compound = pickCombustible(currentCompound?.source === source ? currentCompound.name : null);
    currentCompound = { ...compound, source };
  }

  document.querySelector('#fuel-formula').innerHTML = formulaMarkup(currentCompound);
  const plainFormula = currentCompound.formula ?? `C${currentCompound.carbons === 1 ? '' : currentCompound.carbons}H${currentCompound.hydrogens}`;
  document.querySelector('#fuel-formula').setAttribute('aria-label', `${currentCompound.name}, ${plainFormula}`);
  coefficientInputs.forEach((input) => {
    input.value = '';
    input.disabled = false;
  });
  feedback.textContent = '';
  feedback.className = 'feedback';
  note.textContent = 'Balance carbon first, then hydrogen, then oxygen.';
  locked = false;
  document.querySelector('#round-label').textContent = `round ${String(answered + 1).padStart(2, '0')}`;
  coefficientInputs[0].focus();
}

function updateStats() {
  document.querySelector('#score').textContent = score;
  document.querySelector('#streak').textContent = streak;
  document.querySelector('#accuracy').textContent = `${answered ? Math.round((score / answered) * 100) : 0}%`;
}

equationForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (locked) return;
  answered += 1;
  locked = true;
  const expected = combustionCoefficients(currentCompound);
  const submitted = coefficientInputs.map((input) => Number(input.value));
  const correct = submitted.every((coefficient, index) => coefficient === expected[index]);
  coefficientInputs.forEach((input) => {
    input.disabled = true;
  });
  if (correct) {
    score += 1;
    streak += 1;
    feedback.textContent = streak > 1 ? `Correct. ${streak} in a row.` : 'Correct. The equation is balanced.';
    feedback.className = 'feedback good';
  } else {
    streak = 0;
    feedback.textContent = `Not balanced. Lowest whole-number coefficients: ${expected.join(' : ')}.`;
    feedback.className = 'feedback bad';
  }
  note.textContent = `${expected.join(' ')} balances ${currentCompound.name} combustion.`;
  updateStats();
});

poolCheckboxes.forEach((checkbox) => {
  checkbox.addEventListener('change', (event) => {
    if (!poolCheckboxes.some((option) => option.checked)) {
      event.target.checked = true;
      feedback.textContent = 'Keep at least one question pool enabled.';
      feedback.className = 'feedback bad';
    }
  });
});

document.querySelector('#next-question').addEventListener('click', nextQuestion);
nextQuestion();