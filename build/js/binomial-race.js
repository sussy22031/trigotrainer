import {
  coefficientOfProduct,
  formatCak,
  formatCoefficient,
  generateCak,
  productPowerRange,
  readIntegerRange,
} from './cak.js';

const questionElement = document.querySelector('#binomial-question');
const answerForm = document.querySelector('#answer-form');
const answerEntry = document.querySelector('#answer-entry');
const feedback = document.querySelector('#math-feedback');
const settingsFeedback = document.querySelector('#settings-feedback');
const scoreElement = document.querySelector('#score');
const streakElement = document.querySelector('#streak');
const accuracyElement = document.querySelector('#accuracy');
const skipButton = document.querySelector('#skip-question');
const rangeInputs = [
  document.querySelector('#constant-minimum'),
  document.querySelector('#constant-maximum'),
  document.querySelector('#coefficient-minimum'),
  document.querySelector('#coefficient-maximum'),
];
const cakInputs = {
  y: [document.querySelector('#cak-y-min'), document.querySelector('#cak-y-max')],
  z: [document.querySelector('#cak-z-min'), document.querySelector('#cak-z-max')],
  n: [document.querySelector('#cak-n-min'), document.querySelector('#cak-n-max')],
  m: [document.querySelector('#cak-m-min'), document.querySelector('#cak-m-max')],
  w: [document.querySelector('#cak-w-min'), document.querySelector('#cak-w-max')],
};
const cakInputElements = [...document.querySelectorAll('.cak-ui input')];
const solveSettings = document.querySelector('#solve-settings');
const productPresetButton = document.querySelector('#preset-product');
const solvePresetButton = document.querySelector('#preset-solve');
const instructionElement = document.querySelector('#question-instruction');
let question;
let mode = 'product';
let round = 0;
let score = 0;
let streak = 0;
let answered = 0;
let locked = false;
let advanceTimer;

function readRange(minimumInput, maximumInput, name) {
  if (!minimumInput.value.trim() || !maximumInput.value.trim()
    || !minimumInput.validity.valid || !maximumInput.validity.valid) {
    throw new Error(`${name} values must be whole numbers from -1000 to 1000.`);
  }
  const minimum = Number(minimumInput.value);
  const maximum = Number(maximumInput.value);
  if (minimum > maximum) throw new Error(`${name} minimum must not be greater than its maximum.`);
  return { minimum, maximum };
}

function randomInteger({ minimum, maximum }) {
  return Math.floor(Math.random() * (maximum - minimum + 1)) + minimum;
}

function randomChoice(values) {
  return values[Math.floor(Math.random() * values.length)];
}

function readCakSettings() {
  const yRange = readIntegerRange(...cakInputs.y, 'y power');
  const zRange = readIntegerRange(...cakInputs.z, 'z power');
  const nRange = readIntegerRange(...cakInputs.n, 'n coefficient');
  const mRange = readIntegerRange(...cakInputs.m, 'm coefficient');
  const wRange = readIntegerRange(...cakInputs.w, 'Cak exponent', 1);
  return {
    yRange,
    zRange,
    nRange,
    mRange,
    wRange,
    nDecimal: document.querySelector('#cak-n-decimal').checked,
    mDecimal: document.querySelector('#cak-m-decimal').checked,
  };
}

function greatestCommonDivisor(first, second) {
  let a = first < 0n ? -first : first;
  let b = second < 0n ? -second : second;
  while (b !== 0n) [a, b] = [b, a % b];
  return a;
}

function fraction(numerator, denominator = 1n) {
  if (denominator === 0n) throw new Error('Cannot divide by zero.');
  if (denominator < 0n) {
    numerator = -numerator;
    denominator = -denominator;
  }
  const divisor = greatestCommonDivisor(numerator, denominator);
  return { numerator: numerator / divisor, denominator: denominator / divisor };
}

function subtractFractions(first, second) {
  return fraction(
    first.numerator * second.denominator - second.numerator * first.denominator,
    first.denominator * second.denominator,
  );
}

function multiplyFractions(first, second) {
  return fraction(first.numerator * second.numerator, first.denominator * second.denominator);
}

function divideFractions(first, second) {
  return fraction(first.numerator * second.denominator, first.denominator * second.numerator);
}

function multiplyByInteger(value, integer) {
  return fraction(value.numerator * BigInt(integer), value.denominator);
}

function binomialCoefficient(n, k) {
  let result = 1n;
  for (let index = 1; index <= k; index += 1) {
    result = (result * BigInt(n - index + 1)) / BigInt(index);
  }
  return result;
}

function powerOfInteger(value, exponent) {
  return BigInt(value) ** BigInt(exponent);
}

function formatFraction(value) {
  return value.denominator === 1n
    ? String(value.numerator)
    : `${value.numerator}/${value.denominator}`;
}

function parseFraction(rawValue) {
  const match = rawValue.trim().match(/^([+-]?\d+)(?:\s*\/\s*([+-]?\d+))?$/);
  if (!match) return null;
  const numerator = BigInt(match[1]);
  const denominator = match[2] === undefined ? 1n : BigInt(match[2]);
  if (denominator === 0n) return null;
  return fraction(numerator, denominator);
}

function equalFractions(first, second) {
  return first.numerator * second.denominator === second.numerator * first.denominator;
}

function coefficientOfBinomial(exponent, targetPower, reciprocalPower, denominatorCoefficient, constantCoefficient) {
  const reciprocalCount = -targetPower / reciprocalPower;
  if (targetPower > 0 || !Number.isInteger(reciprocalCount)
    || reciprocalCount < 0 || reciprocalCount > exponent) return fraction(0n);
  const binomialIndex = exponent - reciprocalCount;

  return fraction(
    binomialCoefficient(exponent, binomialIndex)
      * powerOfInteger(denominatorCoefficient, reciprocalCount)
      * powerOfInteger(constantCoefficient, binomialIndex),
  );
}

function formatPower(power) {
  if (power === 0) return '⁰';
  if (power === 1) return '';
  if (power < 0 && -power < 10) return `⁻${'⁰¹²³⁴⁵⁶⁷⁸⁹'[-power]}`;
  return ({ 2: '²', 3: '³', 4: '⁴' })[power] ?? `^${power}`;
}

function signedConstant(value) {
  return `${value < 0 ? '−' : '+'} ${Math.abs(value)}`;
}

function formatQuestionExpression(question) {
  const polynomial = `(ax${formatPower(question.aPower)} + bx${formatPower(question.bPower)} ${signedConstant(question.polynomialConstant)})`;
  const reciprocal = question.reciprocalPower === 1
    ? `${question.denominatorCoefficient}/x`
    : `${question.denominatorCoefficient}/x${formatPower(question.reciprocalPower)}`;
  const binomial = `(${reciprocal} ${signedConstant(question.binomialConstant)})^${question.exponent}`;
  return `${polynomial}${binomial}`;
}

function makeSolveQuestion() {
  const constantRange = readRange(rangeInputs[0], rangeInputs[1], 'Constant term');
  const coefficientRange = readRange(rangeInputs[2], rangeInputs[3], 'Coefficient');
  const constant = randomInteger(constantRange);
  const coefficient = randomInteger(coefficientRange);
  const reciprocalPower = randomInteger({ minimum: 1, maximum: 2 });
  const exponent = randomInteger({ minimum: 3, maximum: 6 });
  const possibleAPowers = [2, 3, 4].filter((power) => (
    Array.from({ length: power - 1 }, (_, index) => index + 1)
      .some((bPower) => bPower % reciprocalPower === 0)
  ));
  const aPower = randomChoice(possibleAPowers);
  const possibleBPowers = Array.from({ length: aPower - 1 }, (_, index) => index + 1)
    .filter((power) => power % reciprocalPower === 0);
  const bPower = randomChoice(possibleBPowers);
  const nonzeroSmallIntegers = [-3, -2, -1, 1, 2, 3];
  const polynomialConstant = randomInteger({ minimum: -9, maximum: 9 });
  const denominatorCoefficient = randomChoice(nonzeroSmallIntegers);
  const binomialConstant = randomChoice(nonzeroSmallIntegers);

  const constantA = coefficientOfBinomial(exponent, -aPower, reciprocalPower, denominatorCoefficient, binomialConstant);
  const constantB = coefficientOfBinomial(exponent, -bPower, reciprocalPower, denominatorCoefficient, binomialConstant);
  const constantC = coefficientOfBinomial(exponent, 0, reciprocalPower, denominatorCoefficient, binomialConstant);
  const targetPowers = Array.from({ length: aPower }, (_, index) => index + 1);
  const validTargets = targetPowers.filter((targetPower) => {
    const targetA = coefficientOfBinomial(exponent, targetPower - aPower, reciprocalPower, denominatorCoefficient, binomialConstant);
    const targetB = coefficientOfBinomial(exponent, targetPower - bPower, reciprocalPower, denominatorCoefficient, binomialConstant);
    const determinant = subtractFractions(
      multiplyFractions(constantA, targetB),
      multiplyFractions(targetA, constantB),
    );
    return determinant.numerator !== 0n;
  });
  if (!validTargets.length) throw new Error('Could not generate a solvable coefficient question.');

  const power = randomChoice(validTargets);
  const targetA = coefficientOfBinomial(exponent, power - aPower, reciprocalPower, denominatorCoefficient, binomialConstant);
  const targetB = coefficientOfBinomial(exponent, power - bPower, reciprocalPower, denominatorCoefficient, binomialConstant);
  const targetC = coefficientOfBinomial(exponent, power, reciprocalPower, denominatorCoefficient, binomialConstant);
  const constantRightSide = subtractFractions(fraction(BigInt(constant)), multiplyByInteger(constantC, polynomialConstant));
  const targetRightSide = subtractFractions(fraction(BigInt(coefficient)), multiplyByInteger(targetC, polynomialConstant));
  const determinant = subtractFractions(
    multiplyFractions(constantA, targetB),
    multiplyFractions(targetA, constantB),
  );
  const a = divideFractions(
    subtractFractions(
      multiplyFractions(constantRightSide, targetB),
      multiplyFractions(targetRightSide, constantB),
    ),
    determinant,
  );
  const b = divideFractions(
    subtractFractions(
      multiplyFractions(constantA, targetRightSide),
      multiplyFractions(targetA, constantRightSide),
    ),
    determinant,
  );

  return {
    constant,
    coefficient,
    power,
    aPower,
    bPower,
    reciprocalPower,
    exponent,
    polynomialConstant,
    denominatorCoefficient,
    binomialConstant,
    expected: [a, b],
  };
}

function makeProductQuestion() {
  const settings = readCakSettings();
  const first = generateCak(settings);
  const second = generateCak(settings);
  const range = productPowerRange(first, second);
  const power = randomInteger(range);
  return {
    type: 'product',
    first,
    second,
    power,
    expected: coefficientOfProduct(first, second, power),
  };
}

function setMode(nextMode) {
  mode = nextMode;
  productPresetButton.setAttribute('aria-pressed', String(mode === 'product'));
  solvePresetButton.setAttribute('aria-pressed', String(mode === 'solve'));
  solveSettings.hidden = mode !== 'solve';
  instructionElement.textContent = mode === 'product'
    ? 'Find the coefficient of the requested power in the product of two randomized Caks. Exact fractions are accepted.'
    : 'Given the constant term and a coefficient, solve for a and b. Enter two exact values separated by a comma.';
  renderQuestion();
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
    question = mode === 'product' ? makeProductQuestion() : makeSolveQuestion();
  } catch (error) {
    questionElement.textContent = 'Set valid ranges to begin.';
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
  questionElement.textContent = question.type === 'product'
    ? `${formatCak(question.first)} × ${formatCak(question.second)}\ncoefficient of x${formatPower(question.power)} = ?`
    : `${formatQuestionExpression(question)}\nconstant term = ${question.constant}; coefficient of x${formatPower(question.power)} = ${question.coefficient}`;
}

function updateStats() {
  scoreElement.textContent = String(score);
  streakElement.textContent = String(streak);
  accuracyElement.textContent = `${answered ? Math.round((score / answered) * 100) : 0}%`;
}

function checkAnswer(event) {
  event.preventDefault();
  if (locked || !question) return;

  const values = answerEntry.value.trim().split(',');
  const parsed = values.map(parseFraction);
  const correct = question.type === 'product'
    ? parsed.length === 1 && parsed[0] !== null && equalFractions(parsed[0], question.expected)
    : parsed.length === 2 && parsed.every((value) => value !== null)
      && parsed.every((value, index) => equalFractions(value, question.expected[index]));
  answered += 1;
  if (correct) {
    score += 1;
    streak += 1;
    locked = true;
    feedback.textContent = question.type === 'product'
      ? `Correct. The coefficient is ${formatCoefficient(question.expected)}.`
      : `Correct. a = ${formatFraction(question.expected[0])}, b = ${formatFraction(question.expected[1])}.`;
    feedback.className = 'math-feedback good';
    advanceTimer = window.setTimeout(renderQuestion, 350);
  } else {
    streak = 0;
    feedback.textContent = question.type === 'product'
      ? `Not quite. The coefficient is ${formatCoefficient(question.expected)}.`
      : `Not quite. a = ${formatFraction(question.expected[0])}, b = ${formatFraction(question.expected[1])}.`;
    feedback.className = 'math-feedback bad';
  }
  updateStats();
}

for (const input of rangeInputs) input.addEventListener('change', renderQuestion);
for (const input of cakInputElements) input.addEventListener('change', renderQuestion);
productPresetButton.addEventListener('click', () => setMode('product'));
solvePresetButton.addEventListener('click', () => setMode('solve'));
answerForm.addEventListener('submit', checkAnswer);
skipButton.addEventListener('click', renderQuestion);
document.addEventListener('keydown', (event) => {
  if (!event.repeat && event.key.toLowerCase() === 'q'
    && !(event.target instanceof HTMLInputElement)
    && !(event.target instanceof HTMLTextAreaElement)) renderQuestion();
});
window.addEventListener('racing-mode-change', renderQuestion);
renderQuestion();
