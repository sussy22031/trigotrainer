import { formatCak, generateCak, readIntegerRange } from './cak.js';

const functions = ['sin', 'cos', 'tan', 'csc', 'sec', 'cot'];
const questionElement = document.querySelector('#math-question');
const stageElement = document.querySelector('#question-stage');
const choicesElement = document.querySelector('#math-choices');
const feedback = document.querySelector('#math-feedback');
const settingsError = document.querySelector('#settings-error');
const scoreElement = document.querySelector('#score');
const streakElement = document.querySelector('#streak');
const accuracyElement = document.querySelector('#accuracy');
const randomWMinimum = document.querySelector('#trig-w-min');
const randomWMaximum = document.querySelector('#trig-w-max');
const cakInputs = {
  y: [document.querySelector('#trig-cak-y-min'), document.querySelector('#trig-cak-y-max')],
  z: [document.querySelector('#trig-cak-z-min'), document.querySelector('#trig-cak-z-max')],
  n: [document.querySelector('#trig-cak-n-min'), document.querySelector('#trig-cak-n-max')],
  m: [document.querySelector('#trig-cak-m-min'), document.querySelector('#trig-cak-m-max')],
};
const settingsInputs = [...document.querySelectorAll('.trig-settings input, .trig-cak-ui input')];
let score = 0;
let streak = 0;
let answered = 0;
let round = 0;
let locked = false;
let advanceTimer;

function randomInteger({ minimum, maximum }) {
  return Math.floor(Math.random() * (maximum - minimum + 1)) + minimum;
}

function randomChoice(values) {
  return values[Math.floor(Math.random() * values.length)];
}

function readCakSettings(w) {
  return {
    yRange: readIntegerRange(...cakInputs.y, 'y power'),
    zRange: readIntegerRange(...cakInputs.z, 'z power'),
    nRange: readIntegerRange(...cakInputs.n, 'n coefficient'),
    mRange: readIntegerRange(...cakInputs.m, 'm coefficient'),
    nDecimal: document.querySelector('#trig-cak-n-decimal').checked,
    mDecimal: document.querySelector('#trig-cak-m-decimal').checked,
    wRange: { minimum: w, maximum: w },
  };
}

function choosePower() {
  const options = [];
  const oneEnabled = document.querySelector('#possible-one').checked;
  if (document.querySelector('#possible-sqrt').checked) options.push({ exponent: 1, squareRoot: true });
  if (oneEnabled) options.push({ exponent: 1, squareRoot: false });
  if (document.querySelector('#possible-random-w').checked) {
    let range = readIntegerRange(randomWMinimum, randomWMaximum, 'Random w range', 1);
    if (!oneEnabled && range.minimum === 1) {
      if (range.maximum === 1) {
        throw new Error('Random w can only be 1 in this range. Enable Possible 1 or increase the random w range.');
      }
      range = { ...range, minimum: 2 };
    }
    options.push({ exponent: randomInteger(range), squareRoot: false });
  }
  if (!options.length) throw new Error('Enable at least one possible power: square root, one, or random w.');
  return randomChoice(options);
}

function makeQuestion() {
  const power = choosePower();
  const cak = generateCak(readCakSettings(power.exponent));
  const functionName = randomChoice(functions);
  const expression = formatCak(cak, { squareRoot: power.squareRoot });
  return {
    functionName,
    inside: expression,
    answer: expression,
  };
}

function shuffled(values) {
  for (let index = values.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [values[index], values[swapIndex]] = [values[swapIndex], values[index]];
  }
  return values;
}

function renderQuestion() {
  window.clearTimeout(advanceTimer);
  feedback.textContent = '';
  feedback.className = 'math-feedback';
  settingsError.textContent = '';
  settingsError.className = 'math-feedback settings-error';
  locked = false;

  let question;
  try {
    question = makeQuestion();
  } catch (error) {
    questionElement.textContent = 'Adjust the settings to generate a question.';
    choicesElement.replaceChildren();
    settingsError.textContent = error.message;
    settingsError.className = 'math-feedback settings-error bad';
    return;
  }

  round += 1;
  stageElement.textContent = 'Simplify the composition.';
  questionElement.textContent = `${question.functionName}(${question.functionName}⁻¹(${question.inside}))`;
  document.querySelector('#round-label').textContent = `round ${String(round).padStart(2, '0')}`;

  const wrongOuter = functions[(functions.indexOf(question.functionName) + 1) % functions.length];
  const wrongInverse = functions[(functions.indexOf(question.functionName) + 2) % functions.length];
  const options = shuffled([
    question.answer,
    `${wrongOuter}(${question.functionName}⁻¹(${question.inside}))`,
    `${question.functionName}(${wrongInverse}⁻¹(${question.inside}))`,
    `(${question.inside})²`,
  ]);
  choicesElement.replaceChildren();
  options.forEach((option, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'math-choice';
    button.textContent = option;
    button.addEventListener('click', () => checkAnswer(option, question));
    choicesElement.append(button);
  });
}

function updateStats() {
  scoreElement.textContent = String(score);
  streakElement.textContent = String(streak);
  accuracyElement.textContent = `${answered ? Math.round((score / answered) * 100) : 0}%`;
}

function checkAnswer(value, question) {
  if (locked) return;
  answered += 1;
  if (value === question.answer) {
    score += 1;
    streak += 1;
    locked = true;
    feedback.textContent = `Correct. The composition simplifies to ${question.answer}.`;
    feedback.className = 'math-feedback good';
    advanceTimer = window.setTimeout(renderQuestion, 500);
  } else {
    streak = 0;
    feedback.textContent = `Not quite. It simplifies to ${question.answer}.`;
    feedback.className = 'math-feedback bad';
  }
  updateStats();
}

document.querySelector('#skip-question').addEventListener('click', renderQuestion);
settingsInputs.forEach((input) => input.addEventListener('change', renderQuestion));
document.addEventListener('keydown', (event) => {
  if (!event.repeat && event.key.toLowerCase() === 'q' && !(event.target instanceof HTMLInputElement)) {
    renderQuestion();
  }
});
window.addEventListener('racing-mode-change', renderQuestion);

renderQuestion();
