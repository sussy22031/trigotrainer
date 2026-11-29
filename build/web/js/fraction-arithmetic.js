const questionElement = document.querySelector('#math-question');
const answerForm = document.querySelector('#answer-form');
const answerEntry = document.querySelector('#answer-entry');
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

function gcd(a, b) {
  let left = Math.abs(a);
  let right = Math.abs(b);
  while (right) [left, right] = [right, left % right];
  return left || 1;
}

function randomFraction() {
  return {
    numerator: Math.floor(Math.random() * 31) - 15,
    denominator: Math.floor(Math.random() * 11) + 2,
  };
}

function formatFraction({ numerator, denominator }) {
  const sign = numerator < 0 ? '−' : '';
  return `${sign}${Math.abs(numerator)}/${denominator}`;
}

function makeQuestion() {
  const left = randomFraction();
  const right = randomFraction();
  const operator = Math.random() < 0.5 ? '+' : '−';
  const numerator = left.numerator * right.denominator
    + (operator === '+' ? 1 : -1) * right.numerator * left.denominator;
  const denominator = left.denominator * right.denominator;
  const divisor = gcd(numerator, denominator);
  const reducedNumerator = numerator / divisor;
  const reducedDenominator = denominator / divisor;
  return {
    text: `${formatFraction(left)} ${operator} ${formatFraction(right)}`,
    numerator: reducedNumerator,
    denominator: reducedDenominator,
  };
}

function renderQuestion() {
  question = makeQuestion();
  round += 1;
  questionElement.textContent = question.text;
  document.querySelector('#round-label').textContent = `round ${String(round).padStart(2, '0')}`;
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

function parseAnswer(value) {
  const fraction = value.trim().replace(/[−–]/g, '-').match(/^([+-]?\d+)\s*\/\s*([+-]?\d+)$/);
  if (fraction) {
    const denominator = Number(fraction[2]);
    if (denominator === 0) return null;
    return Number(fraction[1]) / denominator;
  }
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(value.trim())) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function checkAnswer(event) {
  event.preventDefault();
  if (locked) return;
  answered += 1;
  const value = parseAnswer(answerEntry.value);
  const expected = question.numerator / question.denominator;
  if (value !== null && Math.abs(value - expected) <= 1e-9 * Math.max(1, Math.abs(expected))) {
    score += 1;
    streak += 1;
    locked = true;
    feedback.textContent = `Correct. ${question.numerator}/${question.denominator} (${expected}).`;
    feedback.className = 'math-feedback good';
    advanceTimer = window.setTimeout(renderQuestion, 150);
  } else {
    streak = 0;
    feedback.textContent = `Not quite. The reduced answer is ${question.numerator}/${question.denominator}.`;
    feedback.className = 'math-feedback bad';
  }
  updateStats();
}

answerForm.addEventListener('submit', checkAnswer);
document.querySelector('#skip-question').addEventListener('click', () => {
  window.clearTimeout(advanceTimer);
  renderQuestion();
});
document.addEventListener('keydown', (event) => {
  if (!event.repeat && event.key.toLowerCase() === 'q' && !(event.target instanceof HTMLInputElement)) {
    window.clearTimeout(advanceTimer);
    renderQuestion();
  }
});
renderQuestion();
