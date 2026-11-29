import {
  formatCak,
  generateCak,
  readIntegerRange,
} from './cak.js';

const questionElement = document.querySelector('#math-question');
const choicesElement = document.querySelector('#math-choices');
const feedback = document.querySelector('#math-feedback');
const settingsError = document.querySelector('#settings-error');
const scoreElement = document.querySelector('#score');
const streakElement = document.querySelector('#streak');
const accuracyElement = document.querySelector('#accuracy');
const skipButton = document.querySelector('#skip-question');

const possibleSqrt = document.querySelector('#possible-sqrt');
const possibleOne = document.querySelector('#possible-one');
const possibleRandomW = document.querySelector('#possible-random-w');
const trigWMin = document.querySelector('#trig-w-min');
const trigWMax = document.querySelector('#trig-w-max');

const cakInputs = {
  y: [document.querySelector('#trig-cak-y-min'), document.querySelector('#trig-cak-y-max')],
  z: [document.querySelector('#trig-cak-z-min'), document.querySelector('#trig-cak-z-max')],
  n: [document.querySelector('#trig-cak-n-min'), document.querySelector('#trig-cak-n-max')],
  m: [document.querySelector('#trig-cak-m-min'), document.querySelector('#trig-cak-m-max')],
};

const allSettingInputs = [
  possibleSqrt,
  possibleOne,
  possibleRandomW,
  trigWMin,
  trigWMax,
  ...Object.values(cakInputs).flat(),
  document.querySelector('#trig-cak-n-decimal'),
  document.querySelector('#trig-cak-m-decimal'),
];

const TRIG_FUNCS = ['sin', 'cos', 'tan', 'csc', 'sec', 'cot'];

let question = null;
let round = 0;
let score = 0;
let streak = 0;
let answered = 0;
let locked = false;
let advanceTimer;

function randomChoice(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function readSettings() {
  const modes = [];
  if (possibleSqrt.checked) modes.push('sqrt');
  if (possibleOne.checked) modes.push('one');
  if (possibleRandomW.checked) modes.push('random');
  if (!modes.length) {
    throw new Error('Enable at least one possible power option (√, 1, or random w).');
  }

  const wRange = possibleRandomW.checked
    ? readIntegerRange(trigWMin, trigWMax, 'Random w', 1)
    : { minimum: 1, maximum: 1 };

  return {
    modes,
    wRange,
    yRange: readIntegerRange(...cakInputs.y, 'y power'),
    zRange: readIntegerRange(...cakInputs.z, 'z power'),
    nRange: readIntegerRange(...cakInputs.n, 'n coefficient'),
    mRange: readIntegerRange(...cakInputs.m, 'm coefficient'),
    nDecimal: document.querySelector('#trig-cak-n-decimal').checked,
    mDecimal: document.querySelector('#trig-cak-m-decimal').checked,
  };
}

function formatUAndUSquared(cak, powerMode) {
  if (powerMode === 'sqrt') {
    const base = formatCak({ ...cak, w: 1 });
    return {
      uText: formatCak(cak, { squareRoot: true }),
      uSquaredText: base,
    };
  }
  if (powerMode === 'one') {
    const base = formatCak({ ...cak, w: 1 });
    return {
      uText: base,
      uSquaredText: formatCak({ ...cak, w: 2 }),
    };
  }
  return {
    uText: formatCak(cak),
    uSquaredText: formatCak({ ...cak, w: cak.w * 2 }),
  };
}

function triangleSidesForInverse(innerFunc, uText, uSqText) {
  const radMinusU2 = `√(1 − ${uSqText})`;
  const radPlusU2 = `√(1 + ${uSqText})`;
  const radU2Minus1 = `√(${uSqText} − 1)`;

  switch (innerFunc) {
    case 'sin':
      return { opp: uText, adj: radMinusU2, hyp: '1', radical: radMinusU2 };
    case 'cos':
      return { opp: radMinusU2, adj: uText, hyp: '1', radical: radMinusU2 };
    case 'tan':
      return { opp: uText, adj: '1', hyp: radPlusU2, radical: radPlusU2 };
    case 'cot':
      return { opp: '1', adj: uText, hyp: radPlusU2, radical: radPlusU2 };
    case 'sec':
      return { opp: radU2Minus1, adj: '1', hyp: uText, radical: radU2Minus1 };
    case 'csc':
      return { opp: '1', adj: radU2Minus1, hyp: uText, radical: radU2Minus1 };
    default:
      throw new Error(`Unknown function: ${innerFunc}`);
  }
}

function evaluateOuter(outerFunc, { opp, adj, hyp }) {
  const ratio = (num, den) => (den === '1' ? num : `${num} / ${den}`);
  switch (outerFunc) {
    case 'sin': return ratio(opp, hyp);
    case 'cos': return ratio(adj, hyp);
    case 'tan': return ratio(opp, adj);
    case 'csc': return ratio(hyp, opp);
    case 'sec': return ratio(hyp, adj);
    case 'cot': return ratio(adj, opp);
    default: return '';
  }
}

function buildDistractors(correct, uText, uSqText) {
  const rads = [
    `√(1 − ${uSqText})`,
    `√(1 + ${uSqText})`,
    `√(${uSqText} − 1)`,
  ];
  const pool = new Set();
  for (const r of rads) {
    pool.add(r);
    pool.add(`1 / ${r}`);
    pool.add(`${uText} / ${r}`);
    pool.add(`${r} / ${uText}`);
  }
  pool.add(`1 / ${uText}`);
  pool.add(uText);
  pool.delete(correct);

  return shuffle([...pool]).slice(0, 3);
}

function makeQuestion() {
  const settings = readSettings();
  const powerMode = randomChoice(settings.modes);
  const cak = generateCak(settings);
  if (powerMode === 'one' || powerMode === 'sqrt') cak.w = 1;

  const outerFunc = randomChoice(TRIG_FUNCS);
  // Ensure inner inverse function is never the same as outer function
  const innerCandidates = TRIG_FUNCS.filter((fn) => fn !== outerFunc);
  const innerFunc = randomChoice(innerCandidates);

  const { uText, uSquaredText } = formatUAndUSquared(cak, powerMode);
  const sides = triangleSidesForInverse(innerFunc, uText, uSquaredText);
  const expected = evaluateOuter(outerFunc, sides);
  const distractors = buildDistractors(expected, uText, uSquaredText);
  const choices = shuffle([expected, ...distractors]);

  return {
    expression: `${outerFunc}(${innerFunc}⁻¹(${uText}))`,
    outerFunc,
    innerFunc,
    uText,
    expected,
    choices,
  };
}

function updateStats() {
  scoreElement.textContent = String(score);
  streakElement.textContent = String(streak);
  accuracyElement.textContent = `${answered ? Math.round((score / answered) * 100) : 0}%`;
}

function handleChoice(selectedValue, button) {
  if (locked || !question) return;
  answered += 1;
  const correct = selectedValue === question.expected;

  if (correct) {
    score += 1;
    streak += 1;
    locked = true;
    button.style.borderColor = 'var(--lime)';
    feedback.textContent = `Correct! ${question.expression} = ${question.expected}.`;
    feedback.className = 'math-feedback good';
    advanceTimer = window.setTimeout(renderQuestion, 450);
  } else {
    streak = 0;
    button.style.borderColor = 'var(--coral)';
    feedback.textContent = `Not quite. Using the right triangle for θ = ${question.innerFunc}⁻¹(${question.uText}), ${question.expression} = ${question.expected}.`;
    feedback.className = 'math-feedback bad';
  }
  updateStats();
}

function renderQuestion() {
  window.clearTimeout(advanceTimer);
  locked = false;
  question = null;
  feedback.textContent = '';
  feedback.className = 'math-feedback';
  settingsError.textContent = '';
  choicesElement.replaceChildren();

  try {
    question = makeQuestion();
  } catch (error) {
    questionElement.textContent = 'Update settings to generate a valid question.';
    settingsError.textContent = error.message;
    settingsError.className = 'math-feedback settings-error bad';
    skipButton.disabled = true;
    return;
  }

  skipButton.disabled = false;
  round += 1;
  document.querySelector('#round-label').textContent = `round ${String(round).padStart(2, '0')}`;
  questionElement.textContent = question.expression;

  question.choices.forEach((choiceText, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'math-choice';
    button.textContent = `${index + 1}.  ${choiceText}`;
    button.addEventListener('click', () => handleChoice(choiceText, button));
    choicesElement.append(button);
  });
}

allSettingInputs.forEach((input) => input.addEventListener('change', renderQuestion));
skipButton.addEventListener('click', renderQuestion);
document.addEventListener('keydown', (event) => {
  if (event.repeat || event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
  if (event.key.toLowerCase() === 'q') {
    renderQuestion();
  } else if (['1', '2', '3', '4'].includes(event.key) && question && !locked) {
    const idx = Number(event.key) - 1;
    const buttons = choicesElement.querySelectorAll('.math-choice');
    if (buttons[idx]) buttons[idx].click();
  }
});

renderQuestion();