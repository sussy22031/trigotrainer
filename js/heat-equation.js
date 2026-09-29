const heatTypes = [
  { key: 'mode-value', label: 'Evaluate a Fourier mode' },
  { key: 'decay-rate', label: 'Find a modal decay rate' },
  { key: 'diffusivity', label: 'Recover diffusivity' },
  { key: 'cooling-time', label: 'Find a cooling time' },
  { key: 'fourier-coefficient', label: 'Find a Fourier coefficient' },
  { key: 'pde-residual', label: 'Verify the PDE' },
  { key: 'steady-state', label: 'Find steady-state temperature' },
  { key: 'heat-flux', label: 'Calculate boundary heat flux' },
  { key: 'fourier-number', label: 'Calculate the Fourier number' },
  { key: 'compatibility', label: 'Check corner compatibility' },
  { key: 'mean-temperature', label: 'Find mean temperature' },
  { key: 'ftcs-stability', label: 'Check explicit-scheme stability' },
];

const randomChoices = {
  length: [1, 2, 3, 4],
  diffusivity: [0.05, 0.1, 0.2, 0.4],
  mode: [1, 2, 3, 4],
  amplitude: [4, 6, 8, 10],
  time: [0.05, 0.1, 0.2, 0.4],
};

let currentQuestion;
let score = 0;
let streak = 0;
let answered = 0;
let locked = false;

const heatAnswerForm = document.querySelector('#heat-answer-form');
const numberInput = document.querySelector('#heat-answer');
const choiceInput = document.querySelector('#heat-choice');
const heatTypeList = document.querySelector('#heat-type-list');

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function fixed(value, digits = 4) {
  return Number(value.toPrecision(digits)).toString();
}

function modeRate(diffusivity, mode, length) {
  return diffusivity * (mode * Math.PI / length) ** 2;
}

function makeQuestion(type) {
  const length = randomItem(randomChoices.length);
  const diffusivity = randomItem(randomChoices.diffusivity);
  const mode = randomItem(randomChoices.mode);
  const amplitude = randomItem(randomChoices.amplitude);
  const decayRate = modeRate(diffusivity, mode, length);
  const time = randomItem(randomChoices.time);

  if (type === 'mode-value') {
    const baseline = randomItem([10, 15, 20]);
    const x = length / (2 * mode);
    return { answer: baseline + amplitude * Math.exp(-decayRate * time), unit: '°C', title: 'Evaluate one separated mode', prompt: 'For the one-mode solution below, find u(x,t) at the given position and time.', givens: [['Solution', `u = ${baseline} + ${amplitude} sin(${mode}πx/${length})e^(-${fixed(decayRate)}t)`], ['Position', `x = L/(2n) = ${fixed(x)} m`], ['Time', `t = ${time} s`], ['Diffusivity', `κ = ${diffusivity} m²/s`], ['Length', `L = ${length} m`]], explanation: 'A separated sine mode decays by exp(-κ(nπ/L)²t). At x=L/(2n), the sine factor is 1.' };
  }

  if (type === 'decay-rate') {
    return { answer: decayRate, unit: 's⁻¹', title: 'Find the modal decay rate', prompt: 'For a zero-endpoint mode, calculate λₙ = κ(nπ/L)².', givens: [['Mode', `n = ${mode}`], ['Diffusivity', `κ = ${diffusivity} m²/s`], ['Rod length', `L = ${length} m`]], explanation: 'Substitute the mode number, diffusivity, and length into λₙ = κ(nπ/L)².' };
  }

  if (type === 'diffusivity') {
    return { answer: decayRate / (mode * Math.PI / length) ** 2, unit: 'm²/s', title: 'Recover the thermal diffusivity', prompt: 'Use the measured decay rate of this Fourier mode to find κ.', givens: [['Mode', `n = ${mode}`], ['Measured decay rate', `λₙ = ${fixed(decayRate)} s⁻¹`], ['Rod length', `L = ${length} m`]], explanation: 'Rearrange λₙ = κ(nπ/L)² to get κ = λₙL²/(nπ)².' };
  }

  if (type === 'cooling-time') {
    const fraction = randomItem([0.2, 0.25, 0.4, 0.5, 0.75]);
    return { answer: -Math.log(fraction) / decayRate, unit: 's', title: 'Find the time to cool', prompt: 'How long until this mode’s amplitude has fallen to the stated fraction of its initial value?', givens: [['Mode decay rate', `λₙ = ${fixed(decayRate)} s⁻¹`], ['Remaining amplitude', `${fraction * 100}% of its initial value`]], explanation: 'For A(t)=A₀e⁻ˡᵃᵐᵇᵈᵃᵗ, divide by A₀ and solve t = -ln(A(t)/A₀)/λₙ.' };
  }

  if (type === 'fourier-coefficient') {
    const sign = mode % 2 === 0 ? -1 : 1;
    return { answer: (2 * length * sign) / (mode * Math.PI), unit: 'm', title: 'Find a sine-series coefficient', prompt: 'For the initial profile f(x)=x on 0<x<L, calculate bₙ in its Fourier sine series.', givens: [['Mode', `n = ${mode}`], ['Interval', `0 < x < L, L = ${length} m`], ['Coefficient', 'bₙ = (2/L) ∫₀ᴸ x sin(nπx/L) dx']], explanation: 'Integration by parts gives bₙ = 2L(-1)ⁿ⁺¹/(nπ). The alternating sign depends on n.' };
  }

  if (type === 'pde-residual') {
    const candidateRate = decayRate * randomItem([0.5, 1.5, 2]);
    const x = length / (2 * mode);
    const residual = (decayRate - candidateRate) * amplitude * Math.exp(-candidateRate * time);
    return { answer: residual, unit: '°C/s', title: 'Verify a candidate solution', prompt: 'Calculate the residual R = uₜ − κuₓₓ. A candidate solves the heat equation exactly when R=0.', givens: [['Candidate', `u = ${amplitude} sin(${mode}πx/${length})e^(-${fixed(candidateRate)}t)`], ['Diffusivity', `κ = ${diffusivity} m²/s`], ['Test point', `x = L/(2n), t = ${time} s`], ['Length', `L = ${length} m`]], explanation: 'For this mode, R=(κ(nπ/L)²−μ)u, where μ is the candidate exponential decay rate.' };
  }

  if (type === 'steady-state') {
    const left = randomItem([0, 10, 20]);
    const right = randomItem([40, 60, 80]);
    const fraction = randomItem([0.25, 0.4, 0.5, 0.75]);
    return { answer: left + (right - left) * fraction, unit: '°C', title: 'Find the steady-state temperature', prompt: 'At steady state, solve the 1D heat equation with fixed end temperatures.', givens: [['Left boundary', `u(0) = ${left} °C`], ['Right boundary', `u(L) = ${right} °C`], ['Position', `x = ${fraction}L`]], explanation: 'The steady-state equation uₓₓ=0 has a linear solution between the boundary temperatures.' };
  }

  if (type === 'heat-flux') {
    const conductivity = randomItem([0.4, 0.8, 1.2, 2]);
    const surfaceFlux = -conductivity * amplitude * mode * Math.PI / length * Math.exp(-decayRate * time);
    return { answer: surfaceFlux, unit: 'W/m²', title: 'Calculate heat flux at the boundary', prompt: 'Use Fourier’s law q = −K uₓ to find the outward-coordinate flux at x=0.', givens: [['Temperature mode', `u = ${amplitude} sin(${mode}πx/${length})e^(-${fixed(decayRate)}t)`], ['Conductivity', `K = ${conductivity} W/(m·K)`], ['Time', `t = ${time} s`], ['Diffusivity', `κ = ${diffusivity} m²/s`]], explanation: 'Differentiate the sine mode with respect to x, evaluate at x=0, then multiply by −K.' };
  }

  if (type === 'fourier-number') {
    const timeValue = randomItem([1, 2, 4, 8, 10]);
    return { answer: diffusivity * timeValue / (length ** 2), unit: 'dimensionless', title: 'Calculate the Fourier number', prompt: 'Calculate Fo = κt/L² for this diffusion process.', givens: [['Diffusivity', `κ = ${diffusivity} m²/s`], ['Elapsed time', `t = ${timeValue} s`], ['Characteristic length', `L = ${length} m`]], explanation: 'The Fourier number compares elapsed time with the diffusion time scale L²/κ.' };
  }

  if (type === 'compatibility') {
    const offset = randomItem([0, 5, 10]);
    const compatible = offset === 0;
    return { answer: compatible ? 'Compatible' : 'Incompatible', answerType: 'choice', choices: ['Compatible', 'Incompatible'], unit: '', title: 'Check corner compatibility', prompt: 'Do the initial temperature and fixed endpoint values agree at t=0?', givens: [['Initial profile', `u(x,0) = ${offset} + 8 sin(πx/L)`], ['Boundary values', 'u(0,t)=0 and u(L,t)=0'], ['Interval', '0 ≤ x ≤ L']], explanation: 'A classical solution continuous at the initial-boundary corners requires f(0)=u(0,0) and f(L)=u(L,0). This profile matches both only when the offset is zero.' };
  }

  if (type === 'mean-temperature') {
    const baseline = randomItem([10, 20, 30]);
    const xAverageFactor = mode % 2 === 0 ? 0 : 2 / (mode * Math.PI);
    return { answer: baseline + amplitude * xAverageFactor * Math.exp(-decayRate * time), unit: '°C', title: 'Find the spatial mean temperature', prompt: 'Average the one-mode temperature profile over the rod at time t.', givens: [['Temperature', `u(x,t) = ${baseline} + ${amplitude} sin(${mode}πx/L)e^(-${fixed(decayRate)}t)`], ['Mode', `n = ${mode}`], ['Time', `t = ${time} s`], ['Diffusivity', `κ = ${diffusivity} m²/s`], ['Length', `L = ${length} m`]], explanation: 'The mean of sin(nπx/L) over 0≤x≤L is (1−(−1)ⁿ)/(nπ): zero for even n and 2/(nπ) for odd n.' };
  }

  const intervals = randomItem([10, 20, 40, 80]);
  const spacing = length / intervals;
  return { answer: spacing ** 2 / (2 * diffusivity), unit: 's', title: 'Check explicit-scheme stability', prompt: 'Find the largest time step allowed by the standard 1D FTCS stability condition.', givens: [['Rod length', `L = ${length} m`], ['Grid intervals', `N = ${intervals}`], ['Grid spacing', `Δx = L/N = ${fixed(spacing)} m`], ['Diffusivity', `κ = ${diffusivity} m²/s`]], explanation: 'For the 1D explicit FTCS scheme, r=κΔt/Δx²≤1/2, so Δt≤Δx²/(2κ).' };
}

function setGivens(givens) {
  const list = document.querySelector('#heat-givens');
  list.replaceChildren();
  givens.forEach(([label, text]) => {
    const wrapper = document.createElement('div');
    const term = document.createElement('dt');
    const value = document.createElement('dd');
    term.textContent = label;
    value.textContent = text;
    wrapper.append(term, value);
    list.append(wrapper);
  });
}

function enabledHeatTypes() {
  return [...heatTypeList.querySelectorAll('input:checked')].map((input) => input.value);
}

function nextQuestion(preferredType = null) {
  const enabledTypes = enabledHeatTypes();
  if (!enabledTypes.length) return;
  const typeKey = preferredType && enabledTypes.includes(preferredType) ? preferredType : randomItem(enabledTypes);
  currentQuestion = makeQuestion(typeKey);
  const type = heatTypes.find((item) => item.key === typeKey);
  document.querySelector('#question-family').textContent = type.label;
  document.querySelector('#question-title').textContent = currentQuestion.title;
  document.querySelector('#question-prompt').textContent = currentQuestion.prompt;
  document.querySelector('#heat-answer-unit').textContent = currentQuestion.unit;
  document.querySelector('#heat-feedback').textContent = '';
  setGivens(currentQuestion.givens);
  numberInput.hidden = currentQuestion.answerType === 'choice';
  choiceInput.hidden = currentQuestion.answerType !== 'choice';
  numberInput.required = currentQuestion.answerType !== 'choice';
  choiceInput.required = currentQuestion.answerType === 'choice';
  numberInput.value = '';
  numberInput.disabled = false;
  choiceInput.disabled = false;
  choiceInput.replaceChildren(new Option('Choose an answer', ''));
  (currentQuestion.choices ?? []).forEach((choice) => choiceInput.add(new Option(choice, choice)));
  document.querySelector('#round-label').textContent = `question ${String(answered + 1).padStart(2, '0')}`;
  document.querySelector('#question-count').textContent = `${enabledTypes.length} types active`;
  document.querySelector('#heat-answer-label').textContent = currentQuestion.answerType === 'choice' ? 'Choose your answer' : 'Answer';
  locked = false;
  (currentQuestion.answerType === 'choice' ? choiceInput : numberInput).focus();
}

heatTypes.forEach((type) => {
  const label = document.createElement('label');
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.value = type.key;
  checkbox.checked = true;
  checkbox.addEventListener('change', (event) => {
    if (!enabledHeatTypes().length) {
      event.target.checked = true;
      document.querySelector('#heat-feedback').textContent = 'Keep at least one question family enabled.';
      return;
    }
    nextQuestion();
  });
  label.append(checkbox, document.createTextNode(type.label));
  heatTypeList.append(label);
});

function updateHeatStats() {
  document.querySelector('#heat-score').textContent = score;
  document.querySelector('#heat-streak').textContent = streak;
  document.querySelector('#heat-accuracy').textContent = `${answered ? Math.round((score / answered) * 100) : 0}%`;
}

heatAnswerForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (locked) return;
  locked = true;
  answered += 1;
  numberInput.disabled = true;
  choiceInput.disabled = true;
  const submitted = currentQuestion.answerType === 'choice' ? choiceInput.value : Number(numberInput.value);
  const correct = currentQuestion.answerType === 'choice'
    ? submitted === currentQuestion.answer
    : Math.abs(submitted - currentQuestion.answer) <= Math.max(Math.abs(currentQuestion.answer) * 0.005, 1e-8);
  if (correct) {
    score += 1;
    streak += 1;
    document.querySelector('#heat-feedback').textContent = `Correct. ${currentQuestion.explanation}`;
  } else {
    streak = 0;
    document.querySelector('#heat-feedback').textContent = `Not quite. Answer: ${fixed(currentQuestion.answer)} ${currentQuestion.unit}. ${currentQuestion.explanation}`;
  }
  updateHeatStats();
});

document.querySelector('#next-heat-question').addEventListener('click', () => nextQuestion());
nextQuestion();