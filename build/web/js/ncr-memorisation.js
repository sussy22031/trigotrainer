const questionElement = document.querySelector('#ncr-question');
const nMode = document.querySelector('#n-mode');
const fixedNSetting = document.querySelector('#fixed-n-setting');
const rangeSettings = document.querySelector('#n-range-settings');
const fixedNInput = document.querySelector('#fixed-n');
const minimumNInput = document.querySelector('#minimum-n');
const maximumNInput = document.querySelector('#maximum-n');
const answerForm = document.querySelector('#answer-form');
const answerEntry = document.querySelector('#answer-entry');
const feedback = document.querySelector('#math-feedback');
const settingsFeedback = document.querySelector('#settings-feedback');
const scoreElement = document.querySelector('#score');
const streakElement = document.querySelector('#streak');
const accuracyElement = document.querySelector('#accuracy');
const skipButton = document.querySelector('#skip-question');
let question;
let round = 0;
let score = 0;
let streak = 0;
let answered = 0;
let locked = false;
let advanceTimer;

function readInteger(input, name) {
  if (!input.value.trim() || !input.validity.valid) {
    throw new Error(`${name} must be a whole number from 0 to 100.`);
  }
  return Number(input.value);
}

function getN() {
  if (nMode.value === 'fixed') return readInteger(fixedNInput, 'n');

  const minimum = readInteger(minimumNInput, 'Minimum n');
  const maximum = readInteger(maximumNInput, 'Maximum n');
  if (minimum > maximum) throw new Error('Minimum n must not be greater than maximum n.');
  return Math.floor(Math.random() * (maximum - minimum + 1)) + minimum;
}

function combination(n, r) {
  const k = Math.min(r, n - r);
  let result = 1n;
  for (let index = 1; index <= k; index += 1) {
    result = (result * BigInt(n - index + 1)) / BigInt(index);
  }
  return result;
}

function renderQuestion() {
  window.clearTimeout(advanceTimer);
  settingsFeedback.textContent = '';
  settingsFeedback.className = 'math-feedback ncr-settings-feedback';
  question = null;
  locked = false;
  answerEntry.value = '';
  feedback.textContent = '';
  feedback.className = 'math-feedback';

  try {
    const n = getN();
    const r = Math.floor(Math.random() * (n + 1));
    question = { n, r, answer: combination(n, r) };
  } catch (error) {
    questionElement.textContent = 'Set a valid n to begin.';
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
  questionElement.textContent = `${question.n}C${question.r}`;
  document.querySelector('#round-label').textContent = `round ${String(round).padStart(2, '0')}`;
  answerEntry.focus();
}

function updateStats() {
  scoreElement.textContent = String(score);
  streakElement.textContent = String(streak);
  accuracyElement.textContent = `${answered ? Math.round((score / answered) * 100) : 0}%`;
}

function checkAnswer(event) {
  event.preventDefault();
  if (locked || !question) return;

  const rawAnswer = answerEntry.value.trim();
  const correct = /^\d+$/.test(rawAnswer) && BigInt(rawAnswer) === question.answer;
  answered += 1;
  if (correct) {
    score += 1;
    streak += 1;
    locked = true;
    feedback.textContent = `Correct. ${question.n}C${question.r} = ${question.answer}.`;
    feedback.className = 'math-feedback good';
    advanceTimer = window.setTimeout(renderQuestion, 350);
  } else {
    streak = 0;
    feedback.textContent = `Not quite. ${question.n}C${question.r} = ${question.answer}.`;
    feedback.className = 'math-feedback bad';
  }
  updateStats();
}

nMode.addEventListener('change', () => {
  const randomMode = nMode.value === 'random';
  fixedNSetting.hidden = randomMode;
  rangeSettings.hidden = !randomMode;
  renderQuestion();
});
for (const input of [fixedNInput, minimumNInput, maximumNInput]) {
  input.addEventListener('change', renderQuestion);
}
answerForm.addEventListener('submit', checkAnswer);
skipButton.addEventListener('click', renderQuestion);
document.addEventListener('keydown', (event) => {
  if (!event.repeat && event.key.toLowerCase() === 'q' && !(event.target instanceof HTMLInputElement)) renderQuestion();
});
renderQuestion();
