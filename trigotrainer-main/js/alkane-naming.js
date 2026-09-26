const alkanes = [
  { name: 'methane', carbons: 1 },
  { name: 'ethane', carbons: 2 },
  { name: 'propane', carbons: 3 },
  { name: 'butane', carbons: 4 },
  { name: 'pentane', carbons: 5 },
  { name: 'hexane', carbons: 6 },
  { name: 'heptane', carbons: 7 },
  { name: 'octane', carbons: 8 },
  { name: 'nonane', carbons: 9 },
  { name: 'decane', carbons: 10 },
];

let current;
let score = 0;
let streak = 0;
let answered = 0;
let locked = false;
let lastCarbons = 0;

const molecule = document.querySelector('#molecule');
const feedback = document.querySelector('#feedback');
const note = document.querySelector('#question-note');
const answerForm = document.querySelector('#answer-form');
const answerEntry = document.querySelector('#answer-entry');

function drawMolecule(carbons) {
  const spacing = 90;
  const width = Math.max(200, 200 + (carbons - 1) * spacing);
  const firstCarbon = 100;
  const carbonY = 130;
  const elements = [];
  const carbonX = (index) => firstCarbon + index * spacing;

  for (let index = 0; index < carbons - 1; index += 1) {
    elements.push(`<line class="bond" x1="${carbonX(index) + 15}" y1="${carbonY}" x2="${carbonX(index + 1) - 15}" y2="${carbonY}"/>`);
  }

  for (let index = 0; index < carbons; index += 1) {
    const x = carbonX(index);
    elements.push(`<line class="bond" x1="${x}" y1="${carbonY - 16}" x2="${x}" y2="61"/>`);
    elements.push(`<line class="bond" x1="${x}" y1="${carbonY + 16}" x2="${x}" y2="199"/>`);
    elements.push(`<text class="atom" x="${x}" y="${carbonY + 6}">C</text>`);
    elements.push(`<text class="atom hydrogen" x="${x}" y="51">H</text>`);
    elements.push(`<text class="atom hydrogen" x="${x}" y="216">H</text>`);
  }

  const leftHydrogenX = firstCarbon - 55;
  const rightHydrogenX = firstCarbon + (carbons - 1) * spacing + 55;
  elements.push(`<line class="bond" x1="${firstCarbon - 15}" y1="${carbonY}" x2="${leftHydrogenX + 15}" y2="${carbonY}"/>`);
  elements.push(`<line class="bond" x1="${firstCarbon + (carbons - 1) * spacing + 15}" y1="${carbonY}" x2="${rightHydrogenX - 15}" y2="${carbonY}"/>`);
  elements.push(`<text class="atom hydrogen" x="${leftHydrogenX}" y="${carbonY + 6}">H</text>`);
  elements.push(`<text class="atom hydrogen" x="${rightHydrogenX}" y="${carbonY + 6}">H</text>`);

  molecule.setAttribute('viewBox', `0 0 ${width} 260`);
  molecule.style.width = `${width}px`;
  molecule.setAttribute('aria-label', `Structural formula with ${carbons} carbon${carbons === 1 ? '' : 's'}`);
  molecule.innerHTML = elements.join('');
}

function shuffle(items) {
  return [...items].sort(() => Math.random() - 0.5);
}

function molecularFormula(carbons) {
  const carbonPart = carbons === 1 ? 'C' : `C${carbons}`;
  return `${carbonPart}H${2 * carbons + 2}`;
}

function nextQuestion() {
  const choices = shuffle(alkanes.filter((alkane) => alkane.carbons !== lastCarbons));
  current = choices[0];
  lastCarbons = current.carbons;
  drawMolecule(current.carbons);
  feedback.textContent = '';
  feedback.className = 'feedback';
  note.textContent = 'Count the carbon atoms, then type the alkane name.';
  answerEntry.value = '';

  locked = false;
  document.querySelector('#round-label').textContent = `round ${String(answered + 1).padStart(2, '0')}`;
  answerEntry.focus();
}

function submit(answer) {
  if (locked) return;
  const normalisedAnswer = answer.trim().toLowerCase();
  if (!normalisedAnswer) return;

  locked = true;
  answered += 1;
  const correct = normalisedAnswer === current.name;

  if (correct) {
    score += 1;
    streak += 1;
    feedback.textContent = streak > 1 ? `Correct. ${streak} in a row.` : 'Correct. Nice start.';
    feedback.className = 'feedback good';
  } else {
    streak = 0;
    feedback.textContent = `Not quite. ${current.name} has ${current.carbons} carbon${current.carbons === 1 ? '' : 's'} (${molecularFormula(current.carbons)}).`;
    feedback.className = 'feedback bad';
  }

  note.textContent = correct ? `The formula is ${molecularFormula(current.carbons)}.` : 'Use the carbon count to find the matching prefix.';
  document.querySelector('#score').textContent = score;
  document.querySelector('#streak').textContent = streak;
  document.querySelector('#accuracy').textContent = `${Math.round((score / answered) * 100)}%`;
  setTimeout(nextQuestion, 1200);
}

answerForm.addEventListener('submit', (event) => {
  event.preventDefault();
  submit(answerEntry.value);
});

nextQuestion();