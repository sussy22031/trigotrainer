import { physicsDomains } from './physics-curriculum.js';
import { ShaderRenderer } from './webgl-renderer.js';

const simulationSpecs = {
  mechanics: 'Model: cart on a 1D track with y(x)=0.12+0.18sin(2x+1); track y=−0.24. The shader animates x(t)=0.45sin(0.55t) and an illustrative energy bar. Spatial canvas grid: framebuffer pixel centers (gl_FragCoord), normalized by iResolution.y. This is a diagram, not a numerical integrator.',
  rotation: 'Model: idealized 3-blade rotor in a 2D flow field. Blade phase θ(t)=t and schematic radius r=0.28; airflow is a sinusoidal tracer field. Airfoil outline is y=0.10sin(4x). Spatial grid: fragment centers in normalized framebuffer coordinates. Vary uSpeed (rotation/flow clock), uScale (blade reach), uWave (tracer spatial frequency).',
  thermal: 'Model: 1D Gaussian temperature pulse T(x,t)=T₀exp(−(x−x₀)²/(2s(t)²)), with illustrative spreading s(t)=0.08+0.035(t mod 2). A cool horizontal boundary guide is drawn. Spatial grid: normalized framebuffer x; the shader illustrates diffusion qualitatively and does not solve the heat PDE numerically.',
  gases: 'Model: 12 idealized point particles in a bounded 2D box. Particle i follows xᵢ=0.32uScale sin[(0.5+0.031i)uSpeed·t+12.3i], yᵢ=0.32uScale cos[(0.7+0.023i)uSpeed·t+8.1i]. This is a visual kinetic model, not a molecular-dynamics solver; collisions are not integrated.',
  waves: 'Model: two coherent point sources at (±0.22,0). Each wave phase is φⱼ=22uWave|r−rⱼ|−uSpeed·t; interference intensity is proportional to [sinφ₁+sinφ₂]². Spatial grid: fragment centers normalized by framebuffer height. Change uWave for wavelength and fringe spacing.',
  electromagnetism: 'Model: schematic point-charge field pattern around q at (−0.2,0), with logarithmic radial phase and a pulsing wire at y=−0.27. Spatial grid: normalized framebuffer coordinates. The field lines are illustrative; a quantitative point-charge magnitude follows E=kₑ|q|/r².',
  quantum: 'Model: 1D illustrative wavefunction ψ(x,t)=sin(19uWave·x+uSpeed·t)e^(−5x²); probability density is |ψ|²uScale. A discrete energy-level guide and photon marker are overlaid. Spatial grid: normalized framebuffer x. This is a schematic, not a solved atomic eigenstate.',
};

const domainNav = document.querySelector('#domain-nav');
const conceptMap = document.querySelector('#concept-map');
const timeline = document.querySelector('#timeline-steps');
const visualCaption = document.querySelector('#visual-caption');
const visualDomainName = document.querySelector('#visual-domain-name');
const visualStepNumber = document.querySelector('#visual-step-number');
const shaderDescription = document.querySelector('#shader-description');
const shaderCode = document.querySelector('#shader-code');
const fallbackSummary = document.querySelector('#fallback-summary');
const fallbackAnalogy = document.querySelector('#fallback-analogy');
const workedProblems = document.querySelector('#worked-problems');
const examPredictor = document.querySelector('#exam-predictor');
const speedControl = document.querySelector('#visual-speed');
const scaleControl = document.querySelector('#visual-scale');
const waveControl = document.querySelector('#visual-wave');
const speedValue = document.querySelector('#visual-speed-value');
const scaleValue = document.querySelector('#visual-scale-value');
const waveValue = document.querySelector('#visual-wave-value');
let currentDomainIndex = 0;
let currentStepIndex = 0;
let renderer;
let rendererError = '';
let stepObserver;
let pinnedStepIndex = null;

function formatFormula(source) {
  const symbols = {
    alpha: 'α',
    beta: 'β',
    chi: 'χ',
    Delta: 'Δ',
    epsilon: 'ε',
    eta: 'η',
    gamma: 'γ',
    hbar: 'ℏ',
    kappa: 'κ',
    lambda: 'λ',
    mu: 'μ',
    omega: 'ω',
    phi: 'φ',
    pi: 'π',
    rho: 'ρ',
    sigma: 'σ',
    tau: 'τ',
    theta: 'θ',
    cdot: '·',
    times: '×',
    int: '∫',
    sum: 'Σ',
    sqrt: '√',
    sin: 'sin',
    cos: 'cos',
    log: 'log',
    exp: 'exp',
    ge: '≥',
    le: '≤',
    approx: '≈',
    neq: '≠',
    langle: '⟨',
    rangle: '⟩',
    quad: '　',
    qquad: '　　',
    left: '',
    right: '',
    mathrm: '',
    text: '',
  };
  let formatted = source.replace(/\\\(|\\\)/g, '');
  formatted = formatted
    .replace(/\\mathbf\s*([A-Za-z])/g, '<strong>$1</strong>')
    .replace(/\\tfrac\s*1\s*2/g, '½')
    .replace(/\\tfrac\s*1\s*3/g, '⅓')
    .replace(/\\tfrac\s*2\s*3/g, '⅔')
    .replace(/\\tfrac\s*3\s*2/g, '3/2')
    .replace(/\\,/g, ' ')
    .replace(/\\;/g, ' ')
    .replace(/\\([A-Za-z]+)/g, (command, name) => symbols[name] ?? name)
    .replace(/\^\{([^{}]*)\}/g, '<sup>$1</sup>')
    .replace(/\{([^{}]*)\}/g, '$1')
    .replace(/_([A-Za-z0-9]+)/g, '<sub>$1</sub>')
    .replace(/\^([A-Za-z0-9])/g, '<sup>$1</sup>');
  return formatted;
}

function updateUniforms() {
  if (renderer) {
    renderer.setUniforms({
      uSpeed: Number(speedControl.value),
      uScale: Number(scaleControl.value),
      uWave: Number(waveControl.value),
    });
  }
  speedValue.value = Number(speedControl.value).toFixed(2);
  scaleValue.value = Number(scaleControl.value).toFixed(2);
  waveValue.value = Number(waveControl.value).toFixed(2);
}

function markActiveStep(index) {
  currentStepIndex = index;
  const domain = physicsDomains[currentDomainIndex];
  [...timeline.querySelectorAll('.timeline-step')].forEach((step, stepIndex) => {
    const active = stepIndex === index;
    step.classList.toggle('is-active', active);
    step.setAttribute('aria-current', active ? 'step' : 'false');
  });
  visualStepNumber.textContent = `STEP ${String(index + 1).padStart(2, '0')} / ${String(domain.animation.length).padStart(2, '0')}`;
  visualCaption.textContent = domain.animation[index].text;
  if (renderer) renderer.setUniforms({ uStage: index });
}

function createTimeline(domain) {
  if (stepObserver) stepObserver.disconnect();
  timeline.replaceChildren();
  domain.animation.forEach((step, index) => {
    const article = document.createElement('article');
    article.className = 'timeline-step';
    article.style.setProperty('--domain-color', domain.color);
    article.id = `timeline-${domain.id}-${index}`;
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', `Show step ${index + 1}: ${step.visual}`);
    const number = document.createElement('span');
    number.textContent = `STEP ${String(index + 1).padStart(2, '0')}`;
    const title = document.createElement('strong');
    title.textContent = step.visual;
    button.append(number, title);
    button.addEventListener('click', () => {
      pinnedStepIndex = index;
      markActiveStep(index);
      article.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    const formula = document.createElement('p');
    formula.className = 'timeline-formula';
      formula.innerHTML = formatFormula(step.formula);
    const interpolation = document.createElement('p');
    interpolation.className = 'step-interpolation';
    interpolation.innerHTML = `<strong>Parameter interpolation:</strong> ${step.interpolation}`;
    const text = document.createElement('p');
    text.innerHTML = `<strong>Text sync:</strong> ${step.text}`;
    article.append(button, formula, interpolation, text);
    timeline.append(article);
  });
  markActiveStep(0);
  stepObserver = new IntersectionObserver((entries) => {
    if (pinnedStepIndex !== null) {
      markActiveStep(pinnedStepIndex);
      return;
    }
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((first, second) => second.intersectionRatio - first.intersectionRatio)[0];
    if (!visible) return;
    const index = [...timeline.children].indexOf(visible.target);
    if (index >= 0) markActiveStep(index);
  }, { rootMargin: '-35% 0px -45% 0px', threshold: [0, 0.2, 0.55, 0.85] });
  timeline.querySelectorAll('.timeline-step').forEach((step) => stepObserver.observe(step));
}

function createConceptMap(domain) {
  conceptMap.replaceChildren();
  domain.concepts.forEach((concept) => {
    const article = document.createElement('article');
    article.className = 'concept-card';
    article.style.setProperty('--domain-color', domain.color);
    const heading = document.createElement('h3');
    heading.textContent = concept.topic;
    const formula = document.createElement('div');
    formula.className = 'concept-formula';
    formula.innerHTML = formatFormula(concept.formula);
    const intuition = document.createElement('p');
    intuition.innerHTML = `<strong>Intuition.</strong> ${concept.intuition}`;
    const assumptions = document.createElement('p');
    assumptions.innerHTML = `<strong>Assumptions &amp; pitfalls.</strong> ${concept.assumptions}`;
    article.append(heading, formula, intuition, assumptions);
    conceptMap.append(article);
  });
}

function createProblems(domain) {
  workedProblems.replaceChildren();
  domain.problems.forEach((problem, index) => {
    const article = document.createElement('article');
    article.className = 'worked-card';
    const type = document.createElement('span');
    type.textContent = `Problem ${index + 1} / ${problem.type}`;
    const heading = document.createElement('h3');
    heading.textContent = problem.question;
    const details = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = 'Reveal worked solution';
    const solution = document.createElement('p');
    solution.textContent = problem.solution;
    details.append(summary, solution);
    article.append(type, heading, details);
    workedProblems.append(article);
  });
}

function createPredictor(domain) {
  examPredictor.replaceChildren();
  domain.quiz.forEach((item, index) => {
    const details = document.createElement('details');
    details.className = 'predictor-item';
    details.style.setProperty('--domain-color', domain.color);
    const summary = document.createElement('summary');
    summary.textContent = `Challenge ${index + 1}. ${item.q}`;
    const answer = document.createElement('p');
    answer.textContent = item.a;
    details.append(summary, answer);
    examPredictor.append(details);
  });
}

function selectDomain(index) {
  currentDomainIndex = index;
  currentStepIndex = 0;
  pinnedStepIndex = null;
  const domain = physicsDomains[index];
  document.documentElement.style.setProperty('--domain-color', domain.color);
  document.querySelectorAll('.domain-tab').forEach((tab, tabIndex) => {
    tab.setAttribute('aria-current', tabIndex === index ? 'page' : 'false');
  });
  document.querySelector('#domain-index').textContent = `DOMAIN ${String(index + 1).padStart(2, '0')} / 07`;
  document.querySelector('#domain-title').textContent = domain.title;
  document.querySelector('#domain-foundation').textContent = domain.foundation;
  visualDomainName.textContent = domain.short;
  fallbackSummary.textContent = domain.fallback.summary;
  fallbackAnalogy.textContent = domain.fallback.analogy;
  shaderDescription.textContent = simulationSpecs[domain.id];
  shaderCode.textContent = domain.shader;
  createConceptMap(domain);
  createTimeline(domain);
  createProblems(domain);
  createPredictor(domain);
  speedControl.value = domain.uniforms.uSpeed;
  scaleControl.value = domain.uniforms.uScale;
  waveControl.value = domain.uniforms.uWave;
  if (renderer) {
    renderer.useSource(domain.shader);
    renderer.setUniforms({ ...domain.uniforms, uStage: currentStepIndex });
  }
  updateUniforms();
  if (rendererError) visualCaption.textContent = `WebGL unavailable: ${rendererError}`;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

physicsDomains.forEach((domain, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'domain-tab';
  button.style.setProperty('--tab-color', domain.color);
  button.setAttribute('aria-current', index === 0 ? 'page' : 'false');
  const number = document.createElement('span');
  number.textContent = `0${index + 1}`;
  const title = document.createElement('strong');
  title.textContent = domain.short;
  button.append(number, title);
  button.addEventListener('click', () => selectDomain(index));
  domainNav.append(button);
});

try {
  renderer = new ShaderRenderer(document.querySelector('#physics-canvas'), physicsDomains[0].shader, (message) => {
    visualCaption.textContent = `WebGL shader error: ${message}`;
  });
  renderer.setUniforms(physicsDomains[0].uniforms);
  speedControl.value = physicsDomains[0].uniforms.uSpeed;
  scaleControl.value = physicsDomains[0].uniforms.uScale;
  waveControl.value = physicsDomains[0].uniforms.uWave;
  updateUniforms();
} catch (error) {
  rendererError = error.message;
}

[speedControl, scaleControl, waveControl].forEach((control) => control.addEventListener('input', updateUniforms));
window.addEventListener('wheel', () => {
  pinnedStepIndex = null;
}, { passive: true });
window.addEventListener('touchstart', () => {
  pinnedStepIndex = null;
}, { passive: true });
window.addEventListener('keydown', (event) => {
  if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(event.key)) pinnedStepIndex = null;
});
selectDomain(0);
window.addEventListener('pagehide', () => {
  if (stepObserver) stepObserver.disconnect();
  if (renderer) renderer.destroy();
});
