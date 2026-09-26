let current;
let score = 0;
let streak = 0;
let answered = 0;
let locked = false;
let lastSides = 0;
let rangeStart = 3;
let rangeEnd = 1000;

const diagram = document.querySelector('#polygon');
const feedback = document.querySelector('#feedback');
const note = document.querySelector('#question-note');
const sideCount = document.querySelector('#side-count');
const answerForm = document.querySelector('#answer-form');
const answerEntry = document.querySelector('#answer-entry');
const prefixList = document.querySelector('#prefix-list');
const extendedPrefixList = document.querySelector('#extended-prefix-list');
const rangeForm = document.querySelector('#range-form');
const rangeStartInput = document.querySelector('#range-start');
const rangeEndInput = document.querySelector('#range-end');
const rangeNote = document.querySelector('#range-note');

const commonNames = {
  1: ['henagon', 'monogon'],
  2: ['digon', 'bigon'],
  3: ['triangle', 'trigon'],
  4: ['quadrilateral', 'tetragon'],
  5: ['pentagon'],
  6: ['hexagon'],
  7: ['heptagon', 'septagon'],
  8: ['octagon'],
  9: ['nonagon', 'enneagon'],
  10: ['decagon'],
  11: ['hendecagon', 'undecagon'],
  12: ['dodecagon'],
  13: ['tridecagon', 'triskaidecagon'],
  14: ['tetradecagon', 'tetrakaidecagon'],
  15: ['pentadecagon', 'pentakaidecagon'],
  16: ['hexadecagon', 'hexakaidecagon'],
  17: ['heptadecagon', 'heptakaidecagon', 'septendecagon'],
  18: ['octadecagon', 'octakaidecagon'],
  19: ['enneadecagon', 'enneakaidecagon'],
  20: ['icosagon'],
  100: ['hectogon', 'hecatogon', 'hecatontagon'],
};

const unitPrefixes = {
  1: 'hena',
  2: 'di',
  3: 'tri',
  4: 'tetra',
  5: 'penta',
  6: 'hexa',
  7: 'hepta',
  8: 'octa',
  9: 'ennea',
};

const tensPrefixes = {
  20: 'icosi',
  30: 'triaconta',
  40: 'tetraconta',
  50: 'pentaconta',
  60: 'hexaconta',
  70: 'heptaconta',
  80: 'octaconta',
  90: 'enneaconta',
};

const hundredPrefixes = {
  1: 'hecta',
  2: 'dihecta',
  3: 'trihecta',
  4: 'tetrahecta',
  5: 'pentahecta',
  6: 'hexahecta',
  7: 'heptahecta',
  8: 'octahecta',
  9: 'enneahecta',
};

const teenPrefixes = {
  11: 'hendeca',
  12: 'dodeca',
  13: 'triskaideca',
  14: 'tetrakaideca',
  15: 'pentakaideca',
  16: 'hexakaideca',
  17: 'heptakaideca',
  18: 'octakaideca',
  19: 'enneakaideca',
};

function shuffle(items) {
  return [...items].sort(() => Math.random() - 0.5);
}

function polygonNames(sides) {
  if (commonNames[sides]) return commonNames[sides];
  if (sides > 100 && sides < 1000) return systematicPolygonNames(sides);
  if (sides === 1000) return ['chiliagon'];
  if (sides >= 13 && sides <= 19) return [`${teenPrefixes[sides]}gon`];

  const tens = Math.floor(sides / 10) * 10;
  const units = sides % 10;
  const tensPrefix = tensPrefixes[tens];
  if (units === 0) return [`${tensPrefix.replace(/i$/, 'a')}gon`];

  const unitPrefix = unitPrefixes[units];
  const names = [
    `${tensPrefix}kai${unitPrefix}gon`,
    `${tensPrefix}${unitPrefix}gon`,
  ];
  if (tensPrefix.endsWith('i')) names.push(`${tensPrefix.slice(0, -1)}a${unitPrefix}gon`);
  return [...new Set(names)];
}

function subHundredStem(value) {
  if (value < 10) return unitPrefixes[value];
  if (value === 10) return 'deca';
  if (teenPrefixes[value]) return teenPrefixes[value];
  if (value === 20) return 'icosa';

  const tens = Math.floor(value / 10) * 10;
  const units = value % 10;
  const tensStem = tensPrefixes[tens];
  return units === 0 ? tensStem.replace(/i$/, 'a') : `${tensStem}kai${unitPrefixes[units]}`;
}

function systematicPolygonName(sides) {
  if (sides === 1000) return 'chiliagon';
  const hundreds = Math.floor(sides / 100);
  const remainder = sides % 100;
  const stem = `${hundredPrefixes[hundreds]}${remainder ? subHundredStem(remainder) : ''}`;
  return `${stem}gon`;
}

function systematicPolygonNames(sides) {
  const standardName = systematicPolygonName(sides);
  const remainder = sides % 100;
  if (!remainder) return [standardName];

  const hundreds = Math.floor(sides / 100);
  const kaiName = `${hundredPrefixes[hundreds]}kai${subHundredStem(remainder)}gon`;
  return [standardName, kaiName];
}

function prefixConstruction(sides) {
  if (sides <= 12) return polygonNames(sides).map((name) => name.replace(/gon$/, '')).join(' / ');
  if (sides <= 19) return teenPrefixes[sides];
  if (sides === 20) return 'icosa';
  if (sides === 100) return 'hecta';

  const tens = Math.floor(sides / 10) * 10;
  const units = sides % 10;
  const tensPrefix = tensPrefixes[tens];
  return units === 0 ? tensPrefix.replace(/i$/, 'a') : `${tensPrefix} + kai + ${unitPrefixes[units]}`;
}

function normalise(answer) {
  return answer.trim().toLowerCase().replace(/[\s-]/g, '');
}

function populatePrefixList() {
  prefixList.innerHTML = Array.from({ length: 100 }, (_, index) => {
    const sides = index + 1;
    const names = polygonNames(sides);
    const nameText = names.join(', ');
    return `<tr><th scope="row">${sides}</th><td>${prefixConstruction(sides)}</td><td>${nameText}</td></tr>`;
  }).join('');

  extendedPrefixList.innerHTML = Array.from({ length: 900 }, (_, index) => {
    const sides = index + 101;
    if (sides === 1000) return '<tr><th scope="row">1000</th><td>chilia + gon</td><td>chiliagon</td></tr>';
    const hundreds = Math.floor(sides / 100);
    const remainder = sides % 100;
    const construction = remainder
      ? `${hundredPrefixes[hundreds]} + (kai) + ${subHundredStem(remainder)} + gon`
      : `${hundredPrefixes[hundreds]} + gon`;
    return `<tr><th scope="row">${sides}</th><td>${construction}</td><td>${systematicPolygonNames(sides).join(', ')}</td></tr>`;
  }).join('');
}

function drawPolygon(sides) {
  const center = 130;
  const radius = 92;
  const points = Array.from({ length: sides }, (_, index) => {
    const angle = (2 * Math.PI * index) / sides - Math.PI / 2;
    return `${center + radius * Math.cos(angle)},${center + radius * Math.sin(angle)}`;
  }).join(' ');

  diagram.setAttribute('viewBox', '0 0 260 260');
  diagram.setAttribute('aria-label', 'Regular polygon diagram; count its sides');
  diagram.innerHTML = `<polygon class="polygon-shape" points="${points}"/>`;
}

function nextQuestion() {
  const choices = Array.from({ length: rangeEnd - rangeStart + 1 }, (_, index) => rangeStart + index)
    .filter((sides) => sides !== lastSides);
  const available = choices.length ? choices : [rangeStart];
  current = { sides: available[Math.floor(Math.random() * available.length)] };
  current.names = polygonNames(current.sides);
  current.name = current.names[0];
  lastSides = current.sides;
  sideCount.textContent = current.sides;
  drawPolygon(current.sides);
  feedback.textContent = '';
  feedback.className = 'feedback';
  note.textContent = 'Type the polygon name shown in the prefix list.';
  answerEntry.value = '';

  locked = false;
  document.querySelector('#round-label').textContent = `round ${String(answered + 1).padStart(2, '0')}`;
  answerEntry.focus();
}

function submit(answer) {
  if (locked) return;
  const normalisedAnswer = normalise(answer);
  const acceptedAnswers = current.names.map(normalise);
  if (!normalisedAnswer) return;

  locked = true;
  answered += 1;
  const correct = acceptedAnswers.includes(normalisedAnswer);

  if (correct) {
    score += 1;
    streak += 1;
    feedback.textContent = streak > 1 ? `Correct. ${streak} in a row.` : 'Correct. Nice start.';
    feedback.className = 'feedback good';
    note.textContent = `Accepted: ${answer.trim()}. ${current.sides} sides: ${current.name}.`;
  } else {
    streak = 0;
    feedback.textContent = `Not quite. One accepted name is ${current.name}.`;
    feedback.className = 'feedback bad';
    note.textContent = current.names.length > 1 ? `Other listed form: ${current.names[1]}.` : 'Check the prefix construction in the reference list.';
  }

  document.querySelector('#score').textContent = score;
  document.querySelector('#streak').textContent = streak;
  document.querySelector('#accuracy').textContent = `${Math.round((score / answered) * 100)}%`;
  setTimeout(nextQuestion, 1600);
}

answerForm.addEventListener('submit', (event) => {
  event.preventDefault();
  submit(answerEntry.value);
});

rangeForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const start = Number(rangeStartInput.value);
  const end = Number(rangeEndInput.value);

  if (!Number.isInteger(start) || !Number.isInteger(end) || start < 3 || end > 1000 || start > end) {
    rangeNote.textContent = 'Enter an ordered range from 3-1,000 sides.';
    rangeNote.classList.add('range-error');
    return;
  }

  rangeStart = start;
  rangeEnd = end;
  lastSides = 0;
  rangeNote.textContent = `Practising ${rangeStart}-${rangeEnd} sides.`;
  rangeNote.classList.remove('range-error');
  nextQuestion();
});

populatePrefixList();
nextQuestion();