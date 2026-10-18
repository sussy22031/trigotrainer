const questionElement = document.querySelector('#addition-question');
const answerForm = document.querySelector('#answer-form');
const answerEntry = document.querySelector('#answer-entry');
const feedback = document.querySelector('#math-feedback');
const settingsFeedback = document.querySelector('#settings-feedback');
const scoreElement = document.querySelector('#score');
const streakElement = document.querySelector('#streak');
const accuracyElement = document.querySelector('#accuracy');
const skipButton = document.querySelector('#skip-question');
const rangeInputs = [
  ['Array A', document.querySelector('#array-a-minimum'), document.querySelector('#array-a-maximum')],
  ['Array B', document.querySelector('#array-b-minimum'), document.querySelector('#array-b-maximum')],
];
const minimumValue = -10;
const maximumValue = 10;
let question;
let round = 0;
let score = 0;
let streak = 0;
let answered = 0;
let locked = false;
let advanceTimer;

function readLengthRange(name, minimumInput, maximumInput) {
  if (!minimumInput.value.trim() || !maximumInput.value.trim()
    || !minimumInput.validity.valid || !maximumInput.validity.valid) {
    throw new Error(`${name} lengths must be whole numbers from 1 to 21.`);
  }
  const minimum = Number(minimumInput.value);
  const maximum = Number(maximumInput.value);
  if (minimum > maximum) throw new Error(`${name} minimum length must not be greater than its maximum.`);
  return { minimum, maximum };
}

function randomInteger(minimum, maximum) {
  return Math.floor(Math.random() * (maximum - minimum + 1)) + minimum;
}

function randomChoice(values) {
  return values[randomInteger(0, values.length - 1)];
}

function makeArray(length) {
  const values = Array.from(
    { length: maximumValue - minimumValue + 1 },
    (_, index) => minimumValue + index,
  );
  for (let index = 0; index < length; index += 1) {
    const swapIndex = randomInteger(index, values.length - 1);
    [values[index], values[swapIndex]] = [values[swapIndex], values[index]];
  }
  return values.slice(0, length);
}

function makeQuestion() {
  const [rangeA, rangeB] = rangeInputs.map(([name, minimum, maximum]) => (
    readLengthRange(name, minimum, maximum)
  ));
  const arrayA = makeArray(randomInteger(rangeA.minimum, rangeA.maximum));
  const arrayB = makeArray(randomInteger(rangeB.minimum, rangeB.maximum));
  const possibleTargets = [...new Set(arrayA.flatMap((valueA) => (
    arrayB.map((valueB) => valueA + valueB)
  )))];
  const target = randomChoice(possibleTargets);
  const expected = arrayA.flatMap((valueA) => arrayB
    .filter((valueB) => valueA + valueB === target)
    .map((valueB) => [valueA, valueB]));
  return { arrayA, arrayB, target, expected };
}

function parsePairs(rawValue) {
  const entries = rawValue.trim().split(';');
  const pairs = entries.map((entry) => {
    const match = entry.trim().match(/^([+-]?\d+)\s*,\s*([+-]?\d+)$/);
    return match ? [Number(match[1]), Number(match[2])] : null;
  });
  return pairs.every((pair) => pair !== null) ? pairs : null;
}

function formatPairs(pairs) {
  return pairs.map(([valueA, valueB]) => `${valueA},${valueB}`).join('; ');
}

function renderQuestion() {
  window.clearTimeout(advanceTimer);
  question = null;
  locked = false;
  answerEntry.value = '';
  feedback.textContent = '';
  feedback.className = 'math-feedback';
  settingsFeedback.textContent = '';
  settingsFeedback.className = 'math-feedback ncr-settings-feedback';

  try {
    question = makeQuestion();
  } catch (error) {
    questionElement.textContent = 'Set valid length ranges to begin.';
    settingsFeedback.textContent = error.message;
    settingsFeedback.className = 'math-feedback ncr-settings-feedback bad';
    answerEntry.disabled = true;
    answerForm.querySelector('.answer-submit').disabled = true;
    skipButton.disabled = true;
    return;
  }

  answerEntry.disabled = false;
  answerForm.querySelector('.answer-submit').disabled = false;
  skipButton.disabled = false;
  round += 1;
  document.querySelector('#round-label').textContent = `round ${String(round).padStart(2, '0')}`;
  questionElement.textContent = `A = [${question.arrayA.join(', ')}]\nB = [${question.arrayB.join(', ')}]\nN = ${question.target}`;
}

function updateStats() {
  scoreElement.textContent = String(score);
  streakElement.textContent = String(streak);
  accuracyElement.textContent = `${answered ? Math.round((score / answered) * 100) : 0}%`;
}

function checkAnswer(event) {
  event.preventDefault();
  if (locked || !question) return;

  const submittedPairs = parsePairs(answerEntry.value);
  const expectedKeys = new Set(question.expected.map(([valueA, valueB]) => `${valueA},${valueB}`));
  const submittedKeys = submittedPairs?.map(([valueA, valueB]) => `${valueA},${valueB}`);
  const correct = submittedKeys !== undefined
    && submittedKeys.length === expectedKeys.size
    && new Set(submittedKeys).size === expectedKeys.size
    && submittedKeys.every((pair) => expectedKeys.has(pair));
  answered += 1;
  if (correct) {
    score += 1;
    streak += 1;
    locked = true;
    feedback.textContent = `Correct. All pairs: ${formatPairs(question.expected)}.`;
    feedback.className = 'math-feedback good';
    advanceTimer = window.setTimeout(renderQuestion, 450);
  } else {
    streak = 0;
    feedback.textContent = `Not quite. All pairs: ${formatPairs(question.expected)}.`;
    feedback.className = 'math-feedback bad';
  }
  updateStats();
}

for (const [, minimumInput, maximumInput] of rangeInputs) {
  minimumInput.addEventListener('change', renderQuestion);
  maximumInput.addEventListener('change', renderQuestion);
}
answerForm.addEventListener('submit', checkAnswer);
skipButton.addEventListener('click', renderQuestion);
document.addEventListener('keydown', (event) => {
  if (!event.repeat && event.key.toLowerCase() === 'q'
    && !(event.target instanceof HTMLInputElement)
    && !(event.target instanceof HTMLTextAreaElement)
    && !(event.target instanceof HTMLSelectElement)) renderQuestion();
});
renderQuestion();
