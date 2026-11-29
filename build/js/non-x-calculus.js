const questionElement = document.querySelector('#calculus-question');
const choicesElement = document.querySelector('#calculus-choices');
const instructionElement = document.querySelector('#question-instruction');
const feedback = document.querySelector('#math-feedback');
const calcModeSelect = document.querySelector('#calc-mode');
const parentFilterSelect = document.querySelector('#parent-filter');
const skipButton = document.querySelector('#skip-question');
const scoreElement = document.querySelector('#score');
const streakElement = document.querySelector('#streak');
const accuracyElement = document.querySelector('#accuracy');

let currentQuestion = null;
let round = 0;
let score = 0;
let streak = 0;
let answered = 0;
let locked = false;
let advanceTimer;

function randomChoice(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const QUESTION_GENERATORS = [
  // --- LOGARITHMIC PARENT: d(ln x) ---
  {
    type: 'diff',
    family: 'ln',
    build() {
      const k = randomInt(2, 6);
      const variants = [
        {
          prompt: 'dx / d(ln x)',
          answer: 'x',
          distractors: ['1 / x', 'ln x', 'x ln x'],
          note: 'Since d(ln x) = (1/x) dx, dx / d(ln x) = 1 / (1/x) = x.',
        },
        {
          prompt: `d(x^${k}) / d(ln x)`,
          answer: `${k}x^${k}`,
          distractors: [`${k}x^${k - 1}`, `x^${k} / ${k}`, `${k}x^${k - 2}`],
          note: `d(x^${k})/dx ÷ d(ln x)/dx = (${k}x^${k - 1}) / (1/x) = ${k}x^${k}.`,
        },
        {
          prompt: `d((ln x)^${k}) / d(ln x)`,
          answer: `${k}(ln x)^${k - 1}`,
          distractors: [`${k}(ln x)^${k - 1} / x`, `(ln x)^${k + 1} / ${k + 1}`, `${k} / x`],
          note: `Treat u = ln x as the parent variable: d(u^${k})/du = ${k}u^${k - 1}.`,
        },
        {
          prompt: 'd(sin(ln x)) / d(ln x)',
          answer: 'cos(ln x)',
          distractors: ['cos(ln x) / x', '−cos(ln x)', 'x cos(ln x)'],
          note: 'With u = ln x, d(sin u)/du = cos u = cos(ln x).',
        },
        {
          prompt: 'd(e^x) / d(ln x)',
          answer: 'x e^x',
          distractors: ['e^x / x', 'e^x', 'e^x ln x'],
          note: 'd(e^x)/d(ln x) = (e^x) / (1/x) = x e^x.',
        },
      ];
      return randomChoice(variants);
    },
  },
  {
    type: 'int',
    family: 'ln',
    build() {
      const k = randomInt(2, 5);
      const variants = [
        {
          prompt: '∫ (1 / ln x) d(ln x)',
          answer: 'ln|ln x| + C',
          distractors: ['ln|x| + C', '(ln x)² / 2 + C', '−1 / (ln x)² + C'],
          note: 'Let u = ln x: ∫ (1/u) du = ln|u| + C = ln|ln x| + C.',
        },
        {
          prompt: `∫ (ln x)^${k} d(ln x)`,
          answer: `(ln x)^${k + 1} / ${k + 1} + C`,
          distractors: [`${k}(ln x)^${k - 1} + C`, `(ln x)^${k + 1} / (${k + 1}x) + C`, `x (ln x)^${k} + C`],
          note: `Let u = ln x: ∫ u^${k} du = u^${k + 1} / ${k + 1} + C.`,
        },
        {
          prompt: '∫ x d(ln x)',
          answer: 'x + C',
          distractors: ['x² / 2 + C', 'x ln x + C', 'ln|x| + C'],
          note: 'Since x = e^(ln x) (or d(ln x) = dx/x), ∫ x d(ln x) = ∫ dx = x + C.',
        },
        {
          prompt: '∫ cos(ln x) d(ln x)',
          answer: 'sin(ln x) + C',
          distractors: ['−sin(ln x) + C', 'sin(ln x) / x + C', 'x sin(ln x) + C'],
          note: 'Let u = ln x: ∫ cos(u) du = sin(u) + C = sin(ln x) + C.',
        },
        {
          prompt: `∫ x^${k} d(ln x)`,
          answer: `x^${k} / ${k} + C`,
          distractors: [`x^${k + 1} / ${k + 1} + C`, `${k}x^${k} + C`, `x^${k} ln x + C`],
          note: `Since d(ln x) = dx/x, ∫ x^${k} (dx/x) = ∫ x^${k - 1} dx = x^${k} / ${k} + C.`,
        },
      ];
      return randomChoice(variants);
    },
  },

  // --- EXPONENTIAL PARENT: d(e^x) ---
  {
    type: 'diff',
    family: 'exp',
    build() {
      const k = randomInt(2, 5);
      const variants = [
        {
          prompt: 'dx / d(e^x)',
          answer: 'e^(−x)',
          distractors: ['e^x', 'x e^(−x)', '1 / x'],
          note: 'dx / d(e^x) = 1 / (d(e^x)/dx) = 1 / e^x = e^(−x).',
        },
        {
          prompt: `d(e^(${k}x)) / d(e^x)`,
          answer: `${k}e^(${k - 1}x)`,
          distractors: [`${k}e^(${k}x)`, `e^(${k - 1}x)`, `${k}e^(${k + 1}x)`],
          note: `Let u = e^x, so e^(${k}x) = u^${k}. Then d(u^${k})/du = ${k}u^${k - 1} = ${k}e^(${k - 1}x).`,
        },
        {
          prompt: 'd(sin(e^x)) / d(e^x)',
          answer: 'cos(e^x)',
          distractors: ['e^x cos(e^x)', 'cos(e^x) / e^x', '−cos(e^x)'],
          note: 'With u = e^x, d(sin u)/du = cos u = cos(e^x).',
        },
        {
          prompt: 'd(x) / d(e^(2x))',
          answer: 'e^(−2x) / 2',
          distractors: ['2e^(2x)', 'e^(−2x)', '2e^(−2x)'],
          note: 'dx / d(e^(2x)) = 1 / (2e^(2x)) = e^(−2x) / 2.',
        },
      ];
      return randomChoice(variants);
    },
  },
  {
    type: 'int',
    family: 'exp',
    build() {
      const variants = [
        {
          prompt: '∫ cos(e^x) d(e^x)',
          answer: 'sin(e^x) + C',
          distractors: ['e^x sin(e^x) + C', '−sin(e^x) + C', 'sin(e^x) / e^x + C'],
          note: 'Let u = e^x: ∫ cos(u) du = sin(u) + C = sin(e^x) + C.',
        },
        {
          prompt: '∫ (1 / (1 + e^(2x))) d(e^x)',
          answer: 'tan⁻¹(e^x) + C',
          distractors: ['ln(1 + e^(2x)) + C', 'tan⁻¹(e^(2x)) + C', 'e^x tan⁻¹(e^x) + C'],
          note: 'Let u = e^x: ∫ 1/(1 + u²) du = tan⁻¹(u) + C = tan⁻¹(e^x) + C.',
        },
        {
          prompt: '∫ e^(−x) d(e^x)',
          answer: 'x + C',
          distractors: ['ln(e^x) − e^x + C', '−e^(−x) + C', '1 + C'],
          note: 'With u = e^x, ∫ (1/u) du = ln(u) + C = ln(e^x) + C = x + C.',
        },
        {
          prompt: '∫ e^(2x) d(e^x)',
          answer: 'e^(3x) / 3 + C',
          distractors: ['e^(2x) / 2 + C', '2e^(2x) + C', 'e^(3x) + C'],
          note: 'Let u = e^x, so e^(2x) = u². Then ∫ u² du = u³ / 3 + C = e^(3x) / 3 + C.',
        },
      ];
      return randomChoice(variants);
    },
  },

  // --- POWER PARENT: d(x^n), d(√x) ---
  {
    type: 'diff',
    family: 'pow',
    build() {
      const variants = [
        {
          prompt: 'dx / d(x²)',
          answer: '1 / (2x)',
          distractors: ['2x', 'x / 2', '−1 / x²'],
          note: 'dx / d(x²) = 1 / (2x).',
        },
        {
          prompt: 'd(x⁶) / d(x²)',
          answer: '3x⁴',
          distractors: ['6x⁵', '3x²', '2x³'],
          note: 'Let u = x², so x⁶ = u³. Then d(u³)/du = 3u² = 3x⁴.',
        },
        {
          prompt: 'd(sin(x²)) / d(x²)',
          answer: 'cos(x²)',
          distractors: ['2x cos(x²)', 'cos(x²) / (2x)', '−cos(x²)'],
          note: 'Treat u = x² as parent: d(sin u)/du = cos u = cos(x²).',
        },
        {
          prompt: 'dx / d(√x)',
          answer: '2√x',
          distractors: ['1 / (2√x)', '√x / 2', 'x'],
          note: 'Since x = (√x)², dx / d(√x) = 2√x.',
        },
        {
          prompt: 'd(x³) / d(x²)',
          answer: '(3/2)x',
          distractors: ['3x²', '(2/3)x', '3x / 4'],
          note: 'd(x³)/dx ÷ d(x²)/dx = 3x² / (2x) = (3/2)x.',
        },
      ];
      return randomChoice(variants);
    },
  },
  {
    type: 'int',
    family: 'pow',
    build() {
      const variants = [
        {
          prompt: '∫ e^(x²) d(x²)',
          answer: 'e^(x²) + C',
          distractors: ['2x e^(x²) + C', 'e^(x²) / (2x) + C', 'e^(x³) / 3 + C'],
          note: 'Let u = x²: ∫ e^u du = e^u + C = e^(x²) + C.',
        },
        {
          prompt: '∫ cos(√x) d(√x)',
          answer: 'sin(√x) + C',
          distractors: ['2√x sin(√x) + C', 'sin(√x) / (2√x) + C', '−sin(√x) + C'],
          note: 'Let u = √x: ∫ cos(u) du = sin(u) + C = sin(√x) + C.',
        },
        {
          prompt: '∫ (1 / (1 + x⁴)) d(x²)',
          answer: 'tan⁻¹(x²) + C',
          distractors: ['tan⁻¹(x⁴) + C', 'ln(1 + x⁴) + C', '2x tan⁻¹(x²) + C'],
          note: 'Let u = x², so x⁴ = u²: ∫ 1/(1 + u²) du = tan⁻¹(u) + C = tan⁻¹(x²) + C.',
        },
        {
          prompt: '∫ x⁴ d(x²)',
          answer: 'x⁶ / 3 + C',
          distractors: ['x⁵ / 5 + C', 'x⁶ / 6 + C', '2x⁵ + C'],
          note: 'Let u = x², so x⁴ = u²: ∫ u² du = u³ / 3 + C = x⁶ / 3 + C.',
        },
      ];
      return randomChoice(variants);
    },
  },

  // --- TRIGONOMETRIC PARENT: d(sin x), d(cos x), d(tan x) ---
  {
    type: 'diff',
    family: 'trig',
    build() {
      const variants = [
        {
          prompt: 'd(sin x) / d(cos x)',
          answer: '−cot x',
          distractors: ['tan x', '−tan x', 'cot x'],
          note: 'd(sin x)/dx ÷ d(cos x)/dx = cos x / (−sin x) = −cot x.',
        },
        {
          prompt: 'd(cos²x) / d(sin x)',
          answer: '−2 sin x',
          distractors: ['−2 sin x cos x', '2 cos x', '−2 cos x'],
          note: 'Since cos²x = 1 − sin²x, d(1 − sin²x) / d(sin x) = −2 sin x.',
        },
        {
          prompt: 'd(sec²x) / d(tan x)',
          answer: '2 tan x',
          distractors: ['2 sec²x tan x', '2 sec x', 'sec²x'],
          note: 'Since sec²x = 1 + tan²x, d(1 + tan²x) / d(tan x) = 2 tan x.',
        },
        {
          prompt: 'dx / d(sin x)',
          answer: 'sec x',
          distractors: ['cos x', 'csc x', '−sec x'],
          note: 'dx / d(sin x) = 1 / cos x = sec x.',
        },
      ];
      return randomChoice(variants);
    },
  },
  {
    type: 'int',
    family: 'trig',
    build() {
      const k = randomInt(2, 5);
      const variants = [
        {
          prompt: `∫ sin^${k}(x) d(sin x)`,
          answer: `sin^${k + 1}(x) / ${k + 1} + C`,
          distractors: [`cos(x) sin^${k + 1}(x) / ${k + 1} + C`, `${k} sin^${k - 1}(x) + C`, `−cos^${k + 1}(x) / ${k + 1} + C`],
          note: `Let u = sin x: ∫ u^${k} du = u^${k + 1} / ${k + 1} + C.`,
        },
        {
          prompt: '∫ e^(sin x) d(sin x)',
          answer: 'e^(sin x) + C',
          distractors: ['cos(x) e^(sin x) + C', 'e^(sin x) / cos x + C', 'e^(cos x) + C'],
          note: 'Let u = sin x: ∫ e^u du = e^u + C = e^(sin x) + C.',
        },
        {
          prompt: '∫ (1 / (1 + tan²x)) d(tan x)',
          answer: 'x + C',
          distractors: ['tan x + C', 'ln|sec x| + C', 'sec²x + C'],
          note: 'Let u = tan x: ∫ 1/(1 + u²) du = tan⁻¹(tan x) + C = x + C.',
        },
        {
          prompt: '∫ sec²x d(tan x)',
          answer: 'tan x + tan³x / 3 + C',
          distractors: ['tan x + C', 'sec²x tan x + C', 'tan²x / 2 + C'],
          note: 'Since sec²x = 1 + tan²x, let u = tan x: ∫ (1 + u²) du = u + u³/3 + C.',
        },
      ];
      return randomChoice(variants);
    },
  },
];

function makeQuestion() {
  const mode = calcModeSelect.value;
  const family = parentFilterSelect.value;

  const pool = QUESTION_GENERATORS.filter((gen) => (
    (mode === 'both' || gen.type === mode)
    && (family === 'all' || gen.family === family)
  ));

  const chosenGenerator = randomChoice(pool);
  const q = chosenGenerator.build();
  const choices = shuffle([q.answer, ...q.distractors]);
  return { ...q, type: chosenGenerator.type, choices };
}

function updateStats() {
  scoreElement.textContent = String(score);
  streakElement.textContent = String(streak);
  accuracyElement.textContent = `${answered ? Math.round((score / answered) * 100) : 0}%`;
}

function handleChoice(selectedValue, button) {
  if (locked || !currentQuestion) return;
  answered += 1;
  const correct = selectedValue === currentQuestion.answer;

  if (correct) {
    score += 1;
    streak += 1;
    locked = true;
    button.style.borderColor = 'var(--lime)';
    feedback.textContent = `Correct! ${currentQuestion.note}`;
    feedback.className = 'math-feedback good';
    advanceTimer = window.setTimeout(renderQuestion, 550);
  } else {
    streak = 0;
    button.style.borderColor = 'var(--coral)';
    feedback.textContent = `Not quite. Answer: ${currentQuestion.answer}. ${currentQuestion.note}`;
    feedback.className = 'math-feedback bad';
  }
  updateStats();
}

function renderQuestion() {
  window.clearTimeout(advanceTimer);
  locked = false;
  feedback.textContent = '';
  feedback.className = 'math-feedback';
  choicesElement.replaceChildren();

  currentQuestion = makeQuestion();
  round += 1;
  document.querySelector('#round-label').textContent = `round ${String(round).padStart(2, '0')}`;
  instructionElement.textContent = currentQuestion.type === 'diff'
    ? 'Differentiate with respect to the bottom differential parent.'
    : 'Evaluate the indefinite integral with respect to the differential parent.';
  questionElement.textContent = currentQuestion.prompt;

  currentQuestion.choices.forEach((choiceText, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'math-choice';
    button.textContent = `${index + 1}.  ${choiceText}`;
    button.addEventListener('click', () => handleChoice(choiceText, button));
    choicesElement.append(button);
  });
}

calcModeSelect.addEventListener('change', renderQuestion);
parentFilterSelect.addEventListener('change', renderQuestion);
skipButton.addEventListener('click', renderQuestion);
document.addEventListener('keydown', (event) => {
  if (event.repeat || event.target instanceof HTMLInputElement || event.target instanceof HTML SelectElement) return;
  if (event.key.toLowerCase() === 'q') {
    renderQuestion();
  } else if (['1', '2', '3', '4'].includes(event.key) && currentQuestion && !locked) {
    const idx = Number(event.key) - 1;
    const buttons = choicesElement.querySelectorAll('.math-choice');
    if (buttons[idx]) buttons[idx].click();
  }
});

renderQuestion();