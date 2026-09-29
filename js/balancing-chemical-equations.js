let currentAlkane;
let lastCarbons = null;
let score = 0;
let streak = 0;
let answered = 0;
let locked = false;

const equationForm = document.querySelector('#equation-form');
const feedback = document.querySelector('#feedback');
const note = document.querySelector('#question-note');
const coefficientInputs = [
  document.querySelector('#fuel-coefficient'),
  document.querySelector('#oxygen-coefficient'),
  document.querySelector('#carbon-dioxide-coefficient'),
  document.querySelector('#water-coefficient'),
];

function combustionCoefficients(carbons) {
  const scale = carbons % 2 === 0 ? 2 : 1;
  return [scale, ((3 * carbons + 1) / 2) * scale, carbons * scale, (carbons + 1) * scale];
}

function showNextQuestion() {
  currentAlkane = HydrocarbonRandomizer.pickAlkane(lastCarbons);
  lastCarbons = currentAlkane.carbons;
  const hydrogenCount = 2 * currentAlkane.carbons + 2;
  const carbonSubscript = currentAlkane.carbons === 1 ? '' : `<sub>${currentAlkane.carbons}</sub>`;
  document.querySelector('#fuel-formula').innerHTML = `C${carbonSubscript}H<sub>${hydrogenCount}</sub>`;
  document.querySelector('#fuel-formula').setAttribute('aria-label', `${currentAlkane.name}, C${currentAlkane.carbons}H${hydrogenCount}`);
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
  const expected = combustionCoefficients(currentAlkane.carbons);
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
  note.textContent = `${expected.join(' ')} balances ${currentAlkane.name} combustion.`;
  updateStats();
});

document.querySelector('#next-question').addEventListener('click', showNextQuestion);
showNextQuestion();