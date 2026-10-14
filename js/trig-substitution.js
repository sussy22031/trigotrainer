const questionElement = document.querySelector('#math-question');
const stageElement = document.querySelector('#question-stage');
const choicesElement = document.querySelector('#math-choices');
const feedback = document.querySelector('#math-feedback');
const scoreElement = document.querySelector('#score');
const streakElement = document.querySelector('#streak');
const accuracyElement = document.querySelector('#accuracy');
let score = 0;
let streak = 0;
let answered = 0;
let round = 0;
let locked = false;
let advanceTimer;

function radicalText(a) {
  return `√(${a * a} − x²)`;
}

function gcd(a, b) {
  let left = Math.abs(a);
  let right = Math.abs(b);
  while (right) [left, right] = [right, left % right];
  return left || 1;
}

function formatRational(numerator, denominator) {
  const divisor = gcd(numerator, denominator);
  const reducedNumerator = numerator / divisor;
  const reducedDenominator = denominator / divisor;
  return reducedDenominator === 1 ? String(reducedNumerator) : `${reducedNumerator}/${reducedDenominator}`;
}

function expressionForStage(stage, a) {
  const square = a * a;
  const halfSquare = formatRational(square, 2);
  const quarterSquare = formatRational(square, 4);
  const expression = {
    substitution: {
      prompt: `For an integral containing ${radicalText(a)}, which substitution removes the radical?`,
      answer: `x = ${a} sin θ`,
      alternatives: [`x = ${a} tan θ`, `x = ${a} sec θ`, `x = ${a} cos θ`],
    },
    differential: {
      prompt: `If x = ${a} sin θ, what is dx?`,
      answer: `${a} cos θ dθ`,
      alternatives: [`${a} sin θ dθ`, `${a} sec² θ dθ`, `cos θ dθ`],
    },
    radical: {
      prompt: `With x = ${a} sin θ and −π/2 ≤ θ ≤ π/2, simplify √(${square} − (${a} sin θ)²).`,
      answer: `${a} cos θ`,
      alternatives: [`${a} sin θ`, `${a} |sin θ|`, `${a} sec θ`],
    },
    integrand: {
      prompt: `Simplify ∫ x² dx / √(${square} − x²) after x = ${a} sin θ.`,
      answer: `${square} ∫ sin² θ dθ`,
      alternatives: [`${square} ∫ cos² θ dθ`, `${a} ∫ sin² θ dθ`, `${square} ∫ sin θ cos θ dθ`],
    },
    power: {
      prompt: `Rewrite sin² θ using a double-angle identity.`,
      answer: `sin² θ = (1 − cos 2θ)/2`,
      alternatives: [`sin² θ = (1 + cos 2θ)/2`, `sin² θ = 1 − cos 2θ`, `sin² θ = (1 − cos θ)/2`],
    },
    antiderivative: {
      prompt: `Integrate ${square} ∫ sin² θ dθ using the power-reduction identity.`,
      answer: `${halfSquare} θ − ${quarterSquare} sin 2θ + C`,
      alternatives: [`${halfSquare} θ + ${quarterSquare} sin 2θ + C`, `${square} θ − ${halfSquare} sin 2θ + C`, `${halfSquare} θ − ${quarterSquare} sin θ + C`],
    },
    inverse: {
      prompt: `For x = ${a} sin θ, what is θ in terms of x?`,
      answer: `θ = sin⁻¹(x/${a})`,
      alternatives: [`θ = cos⁻¹(x/${a})`, `θ = tan⁻¹(x/${a})`, `θ = sin⁻¹(${a}/x)`],
    },
    final: {
      prompt: `After substituting back, simplify the antiderivative of ∫ x² dx / √(${square} − x²).`,
      answer: `${halfSquare} sin⁻¹(x/${a}) − (x/2)√(${square} − x²) + C`,
      alternatives: [`${halfSquare} sin⁻¹(x/${a}) + (x/2)√(${square} − x²) + C`, `${square} sin⁻¹(x/${a}) − (x/2)√(${square} − x²) + C`, `${halfSquare} cos⁻¹(x/${a}) − (x/2)√(${square} − x²) + C`],
    },
  };
  return expression[stage];
}

function makeQuestion() {
  const stages = ['substitution', 'differential', 'radical', 'integrand', 'power', 'antiderivative', 'inverse', 'final'];
  const stage = stages[Math.floor(Math.random() * stages.length)];
  const a = Math.floor(Math.random() * 5) + 2;
  return { stage, ...expressionForStage(stage, a) };
}

function renderQuestion() {
  const question = makeQuestion();
  round += 1;
  stageElement.textContent = `${question.stage} / choose the correct step`;
  questionElement.textContent = question.prompt;
  document.querySelector('#round-label').textContent = `round ${String(round).padStart(2, '0')}`;
  feedback.textContent = '';
  feedback.className = 'math-feedback';
  locked = false;
  const options = [question.answer, ...question.alternatives];
  for (let index = options.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [options[index], options[swapIndex]] = [options[swapIndex], options[index]];
  }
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
    feedback.textContent = `Correct. ${question.answer}`;
    feedback.className = 'math-feedback good';
    advanceTimer = window.setTimeout(renderQuestion, 150);
  } else {
    streak = 0;
    feedback.textContent = `Not quite. The correct step is ${question.answer}.`;
    feedback.className = 'math-feedback bad';
  }
  updateStats();
}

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
