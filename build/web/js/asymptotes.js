const functionDisplay = document.querySelector('#function-display');
const answerForm = document.querySelector('#answer-form');
const answerEntry = document.querySelector('#answer-entry');
const feedback = document.querySelector('#feedback');
const scoreElement = document.querySelector('#score');
const streakElement = document.querySelector('#streak');
const accuracyElement = document.querySelector('#accuracy');
let question;
let round = 0;
let score = 0;
let streak = 0;
let answered = 0;
let locked = false;

function multiplyFactors(roots) {
  return roots.reduce((coefficients, root) => {
    const next = Array(coefficients.length + 1).fill(0);
    coefficients.forEach((coefficient, index) => {
      next[index] += coefficient;
      next[index + 1] -= coefficient * root;
    });
    return next;
  }, [1]);
}

function polynomialText(coefficients) {
  const degree = coefficients.length - 1;
  const terms = [];
  coefficients.forEach((coefficient, index) => {
    if (!coefficient) return;
    const power = degree - index;
    const magnitude = Math.abs(coefficient);
    const body = `${power > 0 && magnitude === 1 ? '' : magnitude}${power > 1 ? `x^${power}` : power === 1 ? 'x' : ''}`;
    terms.push({ sign: coefficient < 0 ? '-' : '+', body });
  });
  return terms.map((term, index) => `${index === 0 ? (term.sign === '-' ? '-' : '') : ` ${term.sign} `}${term.body}`).join('');
}

function dividePolynomials(numerator, denominator) {
  const remainder = [...numerator];
  const quotient = Array(numerator.length - denominator.length + 1).fill(0);
  for (let index = 0; index < quotient.length; index += 1) {
    quotient[index] = remainder[index] / denominator[0];
    denominator.forEach((coefficient, offset) => {
      remainder[index + offset] -= quotient[index] * coefficient;
    });
  }
  return quotient;
}

function uniqueRoot(used) {
  let root;
  do {
    root = Math.floor(Math.random() * 9) - 4;
  } while (used.includes(root));
  used.push(root);
  return root;
}

function makeQuestion() {
  const denominatorRoots = [];
  const denominatorDegree = Math.random() < 0.55 ? 1 : 2;
  for (let index = 0; index < denominatorDegree; index += 1) uniqueRoot(denominatorRoots);
  const numeratorDegree = Math.floor(Math.random() * 3); // Proper, equal-degree, or one degree larger.
  const numeratorRoots = [];
  while (numeratorRoots.length < numeratorDegree) {
    numeratorRoots.push(uniqueRoot([...denominatorRoots, ...numeratorRoots]));
  }
  const denominator = multiplyFactors(denominatorRoots);
  const numerator = multiplyFactors(numeratorRoots);
  const scale = Math.random() < 0.5 ? 1 : 2;
  const scaledNumerator = numerator.map((value) => value * scale);
  const vertical = denominatorRoots.map((root) => root === 0 ? 'x = 0' : `x = ${root < 0 ? '-' : ''}${Math.abs(root)}`);
  let endBehavior;
  if (numerator.length < denominator.length) {
    endBehavior = ['y = 0'];
  } else {
    const quotient = dividePolynomials(scaledNumerator, denominator).map((value) => Math.round(value * 100) / 100);
    const expression = polynomialText(quotient).replace(/\s+/g, '').replace(/\+/g, ' + ').replace(/-/g, ' - ').trim().replace(/^ \+ /, '');
    endBehavior = [`y = ${expression}`];
  }
  const equations = [...vertical, ...endBehavior].sort((a, b) => a.startsWith('x') === b.startsWith('x') ? a.localeCompare(b) : a.startsWith('x') ? -1 : 1);
  return {
    display: `<span class="fraction"><span class="numerator">${polynomialText(scaledNumerator)}</span><span class="denominator">${polynomialText(denominator)}</span></span>`,
    equations,
  };
}

function normalizeEquation(equation) {
  return equation.toLowerCase().replace(/[−–]/g, '-').replace(/\s+/g, '').replace(/\^1\b/g, '');
}

function parseEquations(value) {
  const matches = value.match(/[xy]\s*=\s*[^,;\n]+/gi);
  return matches ? matches.map(normalizeEquation).sort() : [];
}

function updateStats() {
  scoreElement.textContent = String(score);
  streakElement.textContent = String(streak);
  accuracyElement.textContent = `${answered ? Math.round((score / answered) * 100) : 0}%`;
}

function nextQuestion() {
  question = makeQuestion();
  round += 1;
  functionDisplay.innerHTML = `f(x) = ${question.display}`;
  document.querySelector('#round-label').textContent = `round ${String(round).padStart(2, '0')}`;
  answerForm.reset();
  feedback.textContent = '';
  feedback.className = 'feedback';
  locked = false;
}

answerForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (locked) return;
  answered += 1;
  const expected = question.equations.map(normalizeEquation).sort();
  const actual = parseEquations(answerEntry.value);
  if (expected.length === actual.length && expected.every((equation, index) => equation === actual[index])) {
    score += 1;
    streak += 1;
    feedback.textContent = `Correct. The asymptotes are ${question.equations.join('; ')}.`;
    feedback.className = 'feedback good';
    locked = true;
    window.setTimeout(nextQuestion, 900);
  } else {
    streak = 0;
    feedback.textContent = `Not quite. Include every asymptote; for this question they are ${question.equations.join('; ')}.`;
    feedback.className = 'feedback bad';
  }
  updateStats();
});

document.querySelector('#skip-question').addEventListener('click', nextQuestion);
document.addEventListener('keydown', (event) => {
  if (
    event.repeat ||
    event.ctrlKey ||
    event.altKey ||
    event.metaKey ||
    event.target instanceof HTMLInputElement ||
    event.target instanceof HTMLTextAreaElement ||
    (event.target instanceof HTMLElement && event.target.isContentEditable) ||
    event.key.toLowerCase() !== 'q'
  ) return;
  nextQuestion();
  event.preventDefault();
});
nextQuestion();
