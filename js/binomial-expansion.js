const questionElement = document.querySelector('#binomial-question');
const questionMode = document.querySelector('#question-mode');
const instructionElement = document.querySelector('#question-instruction');
const answerForm = document.querySelector('#answer-form');
const answerEntry = document.querySelector('#answer-entry');
const answerLabel = document.querySelector('#answer-label');
const feedback = document.querySelector('#math-feedback');
const scoreElement = document.querySelector('#score');
const streakElement = document.querySelector('#streak');
const accuracyElement = document.querySelector('#accuracy');
let question;
let round = 0;
let score = 0;
let streak = 0;
let answered = 0;
let locked = false;
let advanceTimer;

function randomNonzeroInteger() {
  let value = 0;
  while (value === 0) value = Math.floor(Math.random() * 9) - 4;
  return value;
}

function binomialCoefficient(n, k) {
  let result = 1;
  for (let index = 1; index <= k; index += 1) result = (result * (n - index + 1)) / index;
  return result;
}

function makeQuestion() {
  const n = Math.floor(Math.random() * 7) + 2;
  const a = randomNonzeroInteger();
  const b = randomNonzeroInteger();
  const linearTerm = a === 1 ? 'x' : a === -1 ? '−x' : `${a}x`;
  const expression = `(${linearTerm} ${b < 0 ? '−' : '+'} ${Math.abs(b)})`;
  const coefficients = Array.from({ length: n + 1 }, (_, index) => (
    binomialCoefficient(n, index) * (a ** (n - index)) * (b ** index)
  ));
  const mode = questionMode.value;
  const power = Math.floor(Math.random() * (n + 1));
  return {
    expression: `${expression}^${n}`,
    coefficients,
    mode,
    power,
  };
}

function renderQuestion() {
  window.clearTimeout(advanceTimer);
  question = makeQuestion();
  round += 1;
  questionElement.textContent = question.expression;
  document.querySelector('#round-label').textContent = `round ${String(round).padStart(2, '0')}`;
  if (question.mode === 'one') {
    const coefficient = question.coefficients[question.coefficients.length - question.power - 1];
    instructionElement.textContent = `Find the coefficient of x^${question.power}.`;
    answerLabel.textContent = `Coefficient of x to the power ${question.power}`;
    answerEntry.placeholder = 'Enter one integer';
    question.expected = [coefficient];
  } else {
    instructionElement.textContent = `Find all coefficients in descending powers, from x^${question.coefficients.length - 1} to the constant.`;
    answerLabel.textContent = 'All coefficients from highest power to constant';
    answerEntry.placeholder = 'e.g. 1, 6, 12, 8';
    question.expected = question.coefficients;
  }
  answerForm.reset();
  feedback.textContent = '';
  feedback.className = 'math-feedback';
  locked = false;
  answerEntry.focus();
}

function updateStats() {
  scoreElement.textContent = String(score);
  streakElement.textContent = String(streak);
  accuracyElement.textContent = `${answered ? Math.round((score / answered) * 100) : 0}%`;
}

function checkAnswer(event) {
  event.preventDefault();
  if (locked) return;
  const rawValues = answerEntry.value.trim().replace(/^\[|\]$/g, '').split(/[,\s;]+/).filter(Boolean);
  const values = rawValues.map(Number);
  answered += 1;
  const correct = values.length === question.expected.length
    && values.every((value, index) => Number.isSafeInteger(value) && value === question.expected[index]);
  if (correct) {
    score += 1;
    streak += 1;
    locked = true;
    feedback.textContent = `Correct. ${question.mode === 'one' ? `The coefficient is ${question.expected[0]}.` : `The coefficients are ${question.expected.join(', ')}.`}`;
    feedback.className = 'math-feedback good';
    advanceTimer = window.setTimeout(renderQuestion, 150);
  } else {
    streak = 0;
    feedback.textContent = `Not quite. ${question.mode === 'one' ? `The coefficient is ${question.expected[0]}.` : `From x^${question.coefficients.length - 1} down, they are ${question.expected.join(', ')}.`}`;
    feedback.className = 'math-feedback bad';
  }
  updateStats();
}

answerForm.addEventListener('submit', checkAnswer);
document.querySelector('#skip-question').addEventListener('click', renderQuestion);
questionMode.addEventListener('change', () => {
  window.clearTimeout(advanceTimer);
  renderQuestion();
});
document.addEventListener('keydown', (event) => {
  if (!event.repeat && event.key.toLowerCase() === 'q' && !(event.target instanceof HTMLInputElement)) renderQuestion();
});
renderQuestion();
