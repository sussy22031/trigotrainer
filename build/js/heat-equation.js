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

const heatTutorials = {
  'mode-value': [
    'Identify the baseline B, amplitude A, mode n, diffusivity κ, length L, position x, and time t.',
    'Compute the decay rate λₙ = κ(nπ/L)².',
    'Evaluate the spatial factor sin(nπx/L) and time factor e^(−λₙt).',
    'Substitute both factors into u(x,t) = B + A sin(nπx/L)e^(−λₙt), then include the temperature unit.',
  ],
  'decay-rate': [
    'Write the separated-mode decay formula λₙ = κ(nπ/L)².',
    'Substitute the given mode number n, diffusivity κ, and rod length L.',
    'Evaluate nπ/L first, square it, then multiply by κ.',
    'Report λₙ in inverse seconds when time is measured in seconds.',
  ],
  diffusivity: [
    'Start from λₙ = κ(nπ/L)².',
    'Rearrange to κ = λₙL²/(nπ)².',
    'Substitute the measured decay rate, mode number, and length using consistent units.',
    'Check that the resulting diffusivity unit is length²/time, such as m²/s.',
  ],
  'cooling-time': [
    'Use the modal decay law A(t) = A₀e^(−λₙt).',
    'Divide through by A₀ so the stated remaining fraction is A(t)/A₀.',
    'Take natural logarithms and rearrange: t = −ln(A(t)/A₀)/λₙ.',
    'Substitute the fraction as a decimal, then report time in seconds.',
  ],
  'fourier-coefficient': [
    'Begin with bₙ = (2/L)∫₀ᴸ f(x)sin(nπx/L)dx and the given f(x)=x.',
    'Integrate x sin(nπx/L) by parts, choosing x as the factor to differentiate.',
    'Evaluate the boundary terms at 0 and L; the sine term vanishes and the cosine term alternates with n.',
    'Simplify to bₙ = 2L(−1)ⁿ⁺¹/(nπ), then substitute n and L.',
  ],
  'pde-residual': [
    'Read the candidate as u=A sin(kx)e^(−μt), where k=nπ/L and μ is its displayed decay rate.',
    'Differentiate in time: uₜ=−μu. Differentiate twice in space: uₓₓ=−k²u.',
    'Form the residual R=uₜ−κuₓₓ=(κk²−μ)u.',
    'Evaluate u at the given test point and time; R=0 means the candidate satisfies the PDE there (and, for a matching mode rate, everywhere).',
  ],
  'steady-state': [
    'At steady state, temperature no longer changes in time, so uₜ=0.',
    'The heat equation becomes uₓₓ=0, whose solution is linear in x.',
    'Interpolate between the endpoints: u(x)=u(0)+(u(L)−u(0))x/L.',
    'Replace x/L with the given position fraction and calculate the temperature.',
  ],
  'heat-flux': [
    'Start from Fourier’s law q=−K uₓ.',
    'Differentiate the given sine mode: uₓ=A(nπ/L)cos(nπx/L)e^(−λₙt).',
    'At x=0, cos(0)=1, so substitute the amplitude, mode, length, conductivity, and time.',
    'Apply the negative sign from the stated flux convention and report W/m².',
  ],
  'fourier-number': [
    'Use the definition Fo=κt/L².',
    'Check that κ, t, and L use compatible units.',
    'Square L, multiply κ by t, then divide.',
    'The units cancel, so report a dimensionless number.',
  ],
  compatibility: [
    'Identify the initial profile f(x)=u(x,0) and the boundary values imposed for t>0.',
    'Evaluate f(0) and compare it with the left boundary temperature.',
    'Evaluate f(L) and compare it with the right boundary temperature.',
    'Both corners must agree for compatibility; if either differs, choose “Incompatible.”',
  ],
  'mean-temperature': [
    'The spatial mean is (1/L)∫₀ᴸu(x,t)dx.',
    'Integrate the constant baseline; it remains unchanged by the spatial average.',
    'For the sine mode, the average factor is (1−(−1)ⁿ)/(nπ): zero for even n, 2/(nπ) for odd n.',
    'Multiply the mode average by its amplitude and exponential decay, then add the baseline.',
  ],
  'ftcs-stability': [
    'For 1D explicit FTCS, define r=κΔt/Δx².',
    'Use the stability condition r≤1/2 and solve for Δt: Δt≤Δx²/(2κ).',
    'If needed, calculate grid spacing from Δx=L/N using the given number of intervals.',
    'Substitute Δx and κ; the maximum stable time-step unit is seconds.',
  ],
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
const heatTutorial = document.querySelector('#heat-tutorial');
const heatTutorialOverlay = document.querySelector('#heat-tutorial-overlay');
const heatTutorialSpotlight = document.querySelector('#heat-tutorial-spotlight');
const heatTutorialTitle = document.querySelector('#heat-tutorial-title');
const heatTutorialNarration = document.querySelector('#heat-tutorial-narration');
const heatTutorialVariables = document.querySelector('#heat-tutorial-variables');
const heatTutorialEquation = document.querySelector('#heat-tutorial-equation');
const heatTutorialProgress = document.querySelector('#heat-tutorial-progress');
const heatTutorialPrevious = document.querySelector('#heat-tutorial-previous');
const heatTutorialNext = document.querySelector('#heat-tutorial-next');
const heatTutorialVoice = document.querySelector('#heat-tutorial-voice');
let tutorialSteps = [];
let tutorialStepIndex = 0;
let tutorialTrigger = null;
let tutorialVoiceEnabled = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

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

function makeTutorialWalkthrough(type, question) {
  const givens = Object.fromEntries(question.givens);
  const getNumber = (label) => Number(givens[label].match(/-?\d+(?:\.\d+)?/)[0]);
  const result = typeof question.answer === 'number' ? fixed(question.answer) : question.answer;
  let formula;
  let substitution;
  let narration;

  if (type.key === 'mode-value') {
    const [, baseline, amplitude, mode, length, decay] = givens.Solution.match(/u = (\d+(?:\.\d+)?) \+ (\d+(?:\.\d+)?) sin\((\d+)πx\/(\d+)\)e\^\(-([\d.]+)t\)/);
    const time = getNumber('Time');
    const factor = Math.exp(-Number(decay) * time);
    formula = 'u(x,t) = B + A sin(nπx/L)e^(−λₙt)';
    substitution = `u = ${baseline} + ${amplitude} × 1 × e^(−${decay} × ${time}) = ${baseline} + ${amplitude} × ${fixed(factor)}`;
    narration = 'At the specified position, x equals L over two n, so the sine factor is one. The remaining time factor is the exponential decay.';
  } else if (type.key === 'decay-rate') {
    const mode = getNumber('Mode');
    const diffusivity = getNumber('Diffusivity');
    const length = getNumber('Rod length');
    formula = 'λₙ = κ(nπ/L)²';
    substitution = `λ_${mode} = ${diffusivity} × (${mode}π/${length})²`;
    narration = 'The mode decays at diffusivity times the square of its spatial wave number. Evaluate the wave number before multiplying.';
  } else if (type.key === 'diffusivity') {
    const mode = getNumber('Mode');
    const decay = getNumber('Measured decay rate');
    const length = getNumber('Rod length');
    formula = 'κ = λₙL²/(nπ)²';
    substitution = `κ = ${decay} × ${length}²/(${mode}π)²`;
    narration = 'Rearrange the modal decay rate equation to isolate diffusivity, then substitute the measured rate, length, and mode.';
  } else if (type.key === 'cooling-time') {
    const decay = getNumber('Mode decay rate');
    const fraction = getNumber('Remaining amplitude') / 100;
    formula = 't = −ln(A(t)/A₀)/λₙ';
    substitution = `t = −ln(${fraction})/${decay}`;
    narration = 'Divide the exponential decay law by its initial amplitude, take the natural logarithm, and solve for time.';
  } else if (type.key === 'fourier-coefficient') {
    const mode = getNumber('Mode');
    const length = Number(givens.Interval.match(/L = ([\d.]+)/)[1]);
    formula = 'bₙ = (2/L)∫₀ᴸ x sin(nπx/L)dx = 2L(−1)^(n+1)/(nπ)';
    substitution = `b_${mode} = 2 × ${length} × (−1)^${mode + 1}/(${mode}π)`;
    narration = 'The initial profile is x. Integration by parts gives the sine coefficient, with an alternating sign determined by the mode number.';
  } else if (type.key === 'pde-residual') {
    const [, amplitude, mode, length, candidateRate] = givens.Candidate.match(/u = (\d+(?:\.\d+)?) sin\((\d+)πx\/(\d+)\)e\^\(-([\d.]+)t\)/);
    const diffusivity = getNumber('Diffusivity');
    const time = Number(givens['Test point'].match(/t = ([\d.]+)/)[1]);
    const trueRate = modeRate(diffusivity, Number(mode), Number(length));
    formula = 'R = uₜ − κuₓₓ = (κ(nπ/L)² − μ)u';
    substitution = `R = (${fixed(trueRate)} − ${candidateRate}) × ${amplitude} × e^(−${candidateRate} × ${time})`;
    narration = 'Differentiate the exponential in time and the sine mode twice in space. Their difference gives the residual.';
  } else if (type.key === 'steady-state') {
    const left = getNumber('Left boundary');
    const right = getNumber('Right boundary');
    const fraction = getNumber('Position');
    formula = 'u(x) = u(0) + (u(L) − u(0))x/L';
    substitution = `u(${fraction}L) = ${left} + (${right} − ${left}) × ${fraction}`;
    narration = 'At steady state the profile is linear. Interpolate between the endpoint temperatures at the requested fraction of the rod.';
  } else if (type.key === 'heat-flux') {
    const [, amplitude, mode, length] = givens['Temperature mode'].match(/u = (\d+(?:\.\d+)?) sin\((\d+)πx\/(\d+)\)/);
    const conductivity = getNumber('Conductivity');
    const time = getNumber('Time');
    const diffusivity = getNumber('Diffusivity');
    const decay = modeRate(diffusivity, Number(mode), Number(length));
    formula = 'q(0,t) = −K A(nπ/L)e^(−λₙt)';
    substitution = `q = −${conductivity} × ${amplitude} × (${mode}π/${length}) × e^(−${fixed(decay)} × ${time})`;
    narration = 'Differentiate the sine mode in space, evaluate the cosine at the left endpoint, then apply Fourier’s negative-sign flux law.';
  } else if (type.key === 'fourier-number') {
    const diffusivity = getNumber('Diffusivity');
    const time = getNumber('Elapsed time');
    const length = getNumber('Characteristic length');
    formula = 'Fo = κt/L²';
    substitution = `Fo = ${diffusivity} × ${time}/${length}²`;
    narration = 'The Fourier number compares elapsed time with the diffusion time scale. Its units cancel.';
  } else if (type.key === 'compatibility') {
    const offset = getNumber('Initial profile');
    formula = 'Require f(0)=u(0,0) and f(L)=u(L,0)';
    substitution = `f(0) = ${offset}; f(L) = ${offset}; both boundary values are 0`;
    narration = 'Check the initial profile at both endpoints. Each value must agree with the fixed boundary temperature at that corner.';
  } else if (type.key === 'mean-temperature') {
    const [, baseline, amplitude, mode] = givens.Temperature.match(/u\(x,t\) = (\d+(?:\.\d+)?) \+ (\d+(?:\.\d+)?) sin\((\d+)πx\/L\)/);
    const time = getNumber('Time');
    const diffusivity = getNumber('Diffusivity');
    const length = getNumber('Length');
    const decay = modeRate(diffusivity, Number(mode), length);
    const meanSineFactor = Number(mode) % 2 === 0 ? 0 : 2 / (Number(mode) * Math.PI);
    formula = 'ū(t) = (1/L)∫₀ᴸu(x,t)dx';
    substitution = `ū = ${baseline} + ${amplitude} × ${fixed(meanSineFactor)} × e^(−${fixed(decay)} × ${time})`;
    narration = 'Average each term across the rod. The constant stays the same; the sine term has zero mean for even modes and a known mean for odd modes.';
  } else {
    const length = getNumber('Rod length');
    const intervals = getNumber('Grid intervals');
    const spacing = getNumber('Grid spacing');
    const diffusivity = getNumber('Diffusivity');
    formula = 'r = κΔt/Δx² ≤ 1/2, so Δt ≤ Δx²/(2κ)';
    substitution = `Δt_max = ${spacing}²/(2 × ${diffusivity}), with Δx = ${length}/${intervals}`;
    narration = 'The explicit update is stable when its Fourier ratio is no greater than one half. Rearrange that bound to find the largest time step.';
  }

  return [
    {
      title: 'Fetch the givens',
      narration: `First, identify the known values for ${type.label.toLowerCase()}. ${question.givens.map(([label, value]) => `${label}: ${value}`).join('. ')}.`,
      variables: question.givens.map(([label, value]) => ({ label, value })),
      equation: `Target: ${question.title.toLowerCase()}`,
    },
    { title: 'Choose the equation', narration, variables: [], equation: formula },
    { title: 'Substitute the values', narration: `Now place the known values into the equation. ${substitution}.`, variables: [], equation: substitution },
    {
      title: 'Evaluate and check units',
      narration: typeof question.answer === 'number'
        ? `Evaluate the expression and check the units. The answer is approximately ${result} ${question.unit}.`
        : `Compare both endpoint values with the boundary data. The result is ${result}.`,
      variables: [],
      equation: typeof question.answer === 'number' ? `Answer ≈ ${result} ${question.unit}` : `Conclusion: ${result}`,
    },
  ];
}

function updateTutorialSpotlight() {
  if (heatTutorialOverlay.hidden) return;
  const focusTarget = document.querySelector('.heat-prompt');
  const bounds = focusTarget.getBoundingClientRect();
  heatTutorialSpotlight.style.left = `${bounds.left}px`;
  heatTutorialSpotlight.style.top = `${bounds.top}px`;
  heatTutorialSpotlight.style.width = `${bounds.width}px`;
  heatTutorialSpotlight.style.height = `${bounds.height}px`;
}

function speakTutorialStep(step) {
  if (!tutorialVoiceEnabled) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(`${step.title}. ${step.narration}`);
  utterance.rate = 0.94;
  window.speechSynthesis.speak(utterance);
}

function renderTutorialStep() {
  const step = tutorialSteps[tutorialStepIndex];
  heatTutorialProgress.textContent = `STEP ${tutorialStepIndex + 1} / ${tutorialSteps.length}`;
  heatTutorialTitle.textContent = step.title;
  heatTutorialNarration.textContent = step.narration;
  heatTutorialVariables.replaceChildren();
  step.variables.forEach(({ label, value }, index) => {
    const variable = document.createElement('div');
    variable.className = 'heat-tutorial-variable';
    variable.style.setProperty('--item-index', index);
    const variableName = document.createElement('span');
    const variableValue = document.createElement('strong');
    variableName.textContent = label;
    variableValue.textContent = value;
    variable.append(variableName, variableValue);
    heatTutorialVariables.append(variable);
  });
  heatTutorialVariables.hidden = !step.variables.length;
  heatTutorialEquation.classList.remove('is-forming');
  void heatTutorialEquation.offsetWidth;
  heatTutorialEquation.textContent = step.equation;
  heatTutorialEquation.classList.add('is-forming');
  heatTutorialPrevious.disabled = tutorialStepIndex === 0;
  heatTutorialNext.textContent = tutorialStepIndex === tutorialSteps.length - 1 ? 'Finish tutorial' : 'Next step';
  speakTutorialStep(step);
}

function closeTutorial() {
  heatTutorialOverlay.hidden = true;
  document.body.classList.remove('heat-tutorial-open');
  if (tutorialTrigger) tutorialTrigger.setAttribute('aria-expanded', 'false');
  if (tutorialVoiceEnabled) window.speechSynthesis.cancel();
  tutorialTrigger?.focus();
}

function showTutorial(type, button) {
  tutorialTrigger = button;
  tutorialTrigger.setAttribute('aria-expanded', 'true');
  const exampleQuestion = makeQuestion(type.key);
  tutorialSteps = makeTutorialWalkthrough(type, exampleQuestion);
  tutorialStepIndex = 0;
  heatTutorialOverlay.hidden = false;
  document.body.classList.add('heat-tutorial-open');
  heatTutorialPrevious.disabled = true;
  heatTutorialVoice.disabled = !('speechSynthesis' in window && 'SpeechSynthesisUtterance' in window);
  heatTutorialVoice.setAttribute('aria-pressed', String(tutorialVoiceEnabled));
  heatTutorialVoice.textContent = tutorialVoiceEnabled ? 'Voice on' : 'Voice off';
  document.querySelector('.heat-prompt').scrollIntoView({ block: 'center', behavior: 'auto' });
  renderTutorialStep();
  updateTutorialSpotlight();
  document.querySelector('#close-heat-tutorial').focus();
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
  const option = document.createElement('div');
  option.className = 'heat-type-option';
  const label = document.createElement('label');
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.value = type.key;
  checkbox.checked = true;
  let shiftClick = false;
  checkbox.addEventListener('click', (event) => {
    shiftClick = event.shiftKey;
  });
  checkbox.addEventListener('change', (event) => {
    if (shiftClick) {
      shiftClick = false;
      heatTypeList.querySelectorAll('input').forEach((option) => {
        option.checked = option === checkbox;
      });
    }
    if (!enabledHeatTypes().length) {
      event.target.checked = true;
      document.querySelector('#heat-feedback').textContent = 'Keep at least one question family enabled.';
      return;
    }
    nextQuestion();
  });
  label.append(checkbox, document.createTextNode(type.label));
  const tutorialButton = document.createElement('button');
  tutorialButton.className = 'heat-tutorial-button';
  tutorialButton.type = 'button';
  tutorialButton.textContent = 'Tutorial';
  tutorialButton.setAttribute('aria-controls', 'heat-tutorial');
  tutorialButton.setAttribute('aria-expanded', 'false');
  tutorialButton.setAttribute('aria-label', `Tutorial: ${type.label}`);
  tutorialButton.addEventListener('click', () => showTutorial(type, tutorialButton));
  option.append(label, tutorialButton);
  heatTypeList.append(option);
});

heatTutorialPrevious.addEventListener('click', () => {
  if (tutorialStepIndex === 0) return;
  tutorialStepIndex -= 1;
  renderTutorialStep();
});

heatTutorialNext.addEventListener('click', () => {
  if (tutorialStepIndex === tutorialSteps.length - 1) {
    closeTutorial();
    return;
  }
  tutorialStepIndex += 1;
  renderTutorialStep();
});

heatTutorialVoice.addEventListener('click', () => {
  tutorialVoiceEnabled = !tutorialVoiceEnabled;
  heatTutorialVoice.setAttribute('aria-pressed', String(tutorialVoiceEnabled));
  heatTutorialVoice.textContent = tutorialVoiceEnabled ? 'Voice on' : 'Voice off';
  if (tutorialVoiceEnabled) speakTutorialStep(tutorialSteps[tutorialStepIndex]);
  else window.speechSynthesis.cancel();
});

document.querySelector('#close-heat-tutorial').addEventListener('click', closeTutorial);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !heatTutorialOverlay.hidden) closeTutorial();
});
window.addEventListener('resize', updateTutorialSpotlight);
window.addEventListener('scroll', updateTutorialSpotlight, true);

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