const questionElement = document.querySelector('#transform-question');
const feedbackElement = document.querySelector('#transform-feedback');
const integerModeCheckbox = document.querySelector('#integer-mode');
const upperRangeInput = document.querySelector('#range-upper');
const lowerRangeInput = document.querySelector('#range-lower');
const settingsFeedback = document.querySelector('#settings-feedback');
const answerButtons = [...document.querySelectorAll('[data-answer]')];
const checkButton = document.querySelector('#check-answer');
const scoreElement = document.querySelector('#score');
const streakElement = document.querySelector('#streak');
const accuracyElement = document.querySelector('#accuracy');

let K = integerModeCheckbox.checked;
let I = Number(upperRangeInput.value);
let J = Number(lowerRangeInput.value);
let currentQuestion;
let score = 0;
let streak = 0;
let attempts = 0;
let roundNumber = 0;
let locked = false;
let nextQuestionTimer = null;

function coefficientBounds() {
  if (!Number.isFinite(I) || !Number.isFinite(J) || J > I) {
    throw new Error('Enter finite bounds with the lower range no greater than the upper range.');
  }

  const precision = K ? 1 : 100;
  const minimum = Math.ceil(J * precision);
  const maximum = Math.floor(I * precision);
  if (
    !Number.isSafeInteger(minimum)
    || !Number.isSafeInteger(maximum)
    || !Number.isSafeInteger(maximum - minimum)
    || maximum < minimum
  ) {
    throw new Error(K
      ? 'This range contains no integer coefficients.'
      : 'This range contains no coefficients with up to two decimal places.');
  }

  const containsNonzero = minimum < 0 || maximum > 0;
  if (!containsNonzero) {
    throw new Error('The range must include at least one nonzero value for a and c.');
  }
  return { minimum, maximum, precision };
}

function randomCoefficient(allowZero, bounds) {
  const { minimum, maximum, precision } = bounds;
  const zeroIsInRange = minimum <= 0 && maximum >= 0;
  const count = maximum - minimum + 1 - (!allowZero && zeroIsInRange ? 1 : 0);
  let index = Math.floor(Math.random() * count);
  if (!allowZero && zeroIsInRange && index >= -minimum) index += 1;
  return (minimum + index) / precision;
}

function formatNumber(value) {
  return String(Number(value.toFixed(K ? 0 : 2)));
}

function formatFormula({ a, b, c, d }) {
  const inner = b === 0
    ? `${formatNumber(a)}x`
    : `${formatNumber(a)}x ${b > 0 ? '+' : '−'} ${formatNumber(Math.abs(b))}`;
  const outer = d === 0
    ? `${formatNumber(c)} · f(${inner})`
    : `${formatNumber(c)} · f(${inner}) ${d > 0 ? '+' : '−'} ${formatNumber(Math.abs(d))}`;
  return `g(x) = ${outer}`;
}

function generateQuestion() {
  const bounds = coefficientBounds();
  const a = randomCoefficient(false, bounds);
  const b = randomCoefficient(true, bounds);
  const c = randomCoefficient(false, bounds);
  const d = randomCoefficient(true, bounds);
  const yFactor = 1 / Math.abs(c);
  const xFactor = Math.abs(a);
  const answers = [];

  if (yFactor > 1) answers.push('y-enlarge');
  if (yFactor < 1) answers.push('y-reduce');
  if (xFactor > 1) answers.push('x-enlarge');
  if (xFactor < 1) answers.push('x-reduce');
  if (d > 0) answers.push('translate-up');
  if (d < 0) answers.push('translate-down');
  const horizontalTranslation = -b / a;
  if (horizontalTranslation < 0) answers.push('translate-left');
  if (horizontalTranslation > 0) answers.push('translate-right');
  return { a, b, c, d, answers };
}

function resetAnswers() {
  answerButtons.forEach((button) => {
    button.setAttribute('aria-pressed', 'false');
  });
}

function renderQuestion() {
  currentQuestion = generateQuestion();
  roundNumber += 1;
  questionElement.textContent = formatFormula(currentQuestion);
  document.querySelector('#round-label').textContent = `round ${String(roundNumber).padStart(2, '0')}`;
  feedbackElement.textContent = '';
  feedbackElement.className = 'transform-feedback';
  locked = false;
  checkButton.disabled = false;
  answerButtons.forEach((button) => {
    button.disabled = false;
  });
  resetAnswers();
}

function updateStats() {
  scoreElement.textContent = String(score);
  streakElement.textContent = String(streak);
  accuracyElement.textContent = `${attempts ? Math.round((score / attempts) * 100) : 0}%`;
}

function answerDescription() {
  const descriptions = {
    'y-enlarge': 'enlarge along y',
    'y-reduce': 'reduce along y',
    'x-enlarge': 'enlarge along x',
    'x-reduce': 'reduce along x',
    'translate-up': 'translate up',
    'translate-down': 'translate down',
    'translate-left': 'translate left',
    'translate-right': 'translate right',
  };
  return currentQuestion.answers.length
    ? currentQuestion.answers.map((answer) => descriptions[answer]).join(' and ')
    : 'no scaling or translation';
}

function checkAnswer() {
  if (locked) return;
  attempts += 1;
  const selected = answerButtons
    .filter((button) => button.getAttribute('aria-pressed') === 'true')
    .map((button) => button.dataset.answer);
  const correct = selected.length === currentQuestion.answers.length
    && selected.every((answer) => currentQuestion.answers.includes(answer));

  if (correct) {
    locked = true;
    score += 1;
    streak += 1;
    feedbackElement.textContent = streak > 1 ? `Correct. ${streak} in a row.` : 'Correct. Nice start.';
    feedbackElement.className = 'transform-feedback good';
    checkButton.disabled = true;
    answerButtons.forEach((button) => {
      button.disabled = true;
    });
    updateStats();
    nextQuestionTimer = setTimeout(renderQuestion, 750);
  } else {
    streak = 0;
    feedbackElement.textContent = `Not quite. Correct: ${answerDescription()}.`;
    feedbackElement.className = 'transform-feedback bad';
    resetAnswers();
    updateStats();
  }
}

function applySettings() {
  const previous = { K, I, J };
  K = integerModeCheckbox.checked;
  I = upperRangeInput.valueAsNumber;
  J = lowerRangeInput.valueAsNumber;

  try {
    coefficientBounds();
    settingsFeedback.textContent = '';
    upperRangeInput.setAttribute('aria-invalid', 'false');
    lowerRangeInput.setAttribute('aria-invalid', 'false');
    if (currentQuestion) {
      if (nextQuestionTimer !== null) clearTimeout(nextQuestionTimer);
      nextQuestionTimer = null;
      renderQuestion();
    }
  } catch (error) {
    K = previous.K;
    I = previous.I;
    J = previous.J;
    integerModeCheckbox.checked = previous.K;
    settingsFeedback.textContent = error.message;
    const invalidBounds = !Number.isFinite(upperRangeInput.valueAsNumber)
      || !Number.isFinite(lowerRangeInput.valueAsNumber)
      || lowerRangeInput.valueAsNumber > upperRangeInput.valueAsNumber;
    upperRangeInput.setAttribute('aria-invalid', String(invalidBounds));
    lowerRangeInput.setAttribute('aria-invalid', String(invalidBounds));
  }
}

function handleKeydown(event) {
  if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
  if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;

  const answerKey = {
    Numpad7: 'y-enlarge',
    Numpad8: 'translate-up',
    Numpad9: 'y-reduce',
    Numpad4: 'translate-left',
    Numpad6: 'translate-right',
    Numpad1: 'x-enlarge',
    Numpad5: 'translate-down',
    Numpad3: 'x-reduce',
  }[event.code];
  if (answerKey !== undefined) {
    document.querySelector(`[data-answer="${answerKey}"]`).click();
    event.preventDefault();
  } else if (event.key === 'Enter') {
    checkAnswer();
    event.preventDefault();
  }
}

answerButtons.forEach((button) => {
  button.addEventListener('click', () => {
    if (locked) return;
    const pressed = button.getAttribute('aria-pressed') === 'true';
    if (!pressed) {
      const exclusivePairs = [
        ['y-enlarge', 'y-reduce'],
        ['x-enlarge', 'x-reduce'],
        ['translate-up', 'translate-down'],
        ['translate-left', 'translate-right'],
      ];
      exclusivePairs.forEach((pair) => {
        if (pair.includes(button.dataset.answer)) {
          pair.forEach((answer) => {
            if (answer !== button.dataset.answer) {
              document.querySelector(`[data-answer="${answer}"]`).setAttribute('aria-pressed', 'false');
            }
          });
        }
      });
    }
    button.setAttribute('aria-pressed', String(!pressed));
  });
});

checkButton.addEventListener('click', checkAnswer);
integerModeCheckbox.addEventListener('change', applySettings);
upperRangeInput.addEventListener('change', applySettings);
lowerRangeInput.addEventListener('change', applySettings);
document.addEventListener('keydown', handleKeydown);

try {
  renderQuestion();
} catch (error) {
  settingsFeedback.textContent = error.message;
  checkButton.disabled = true;
}
