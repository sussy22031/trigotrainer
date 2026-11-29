const cellCount = 256;
const lessons = [
  {
    title: 'Dirichlet: fixed-temperature ends',
    foundation: 'On 0 < x < L, uₜ = αuₓₓ with u(0,t) = u(L,t) = 0. Separation u = X(x)T(t) gives X″ + λX = 0; the endpoint constraints select Xₙ = sin(nπx/L), λₙ = (nπ/L)², and Tₙ = e^(−αλₙt). A sine-mode initial state decays as e^(−απ²t/L²); a step is a sum of modes, with its high-frequency components smoothing first.',
    equations: ['u(x,t) = Σ bₙ sin(nπx/L)e^(−α(nπ/L)²t)', 'u(0,t) = u(L,t) = 0'],
    note: 'Choose a sine eigenmode or an interior step. The renderer clamps both endpoints to zero.',
    profile: true,
    initialProfile: 0,
    source: false,
    boundary: 0,
    questions: [
      {
        prompt: 'For a pure first sine mode, which change makes its amplitude decay faster?',
        options: ['Double α; the decay rate doubles.', 'Halve α; the decay rate doubles.', 'Change α; a sine eigenmode has no time decay.'],
        answer: 0,
        explanation: 'Its amplitude is e^(−απ²t/L²), so the decay rate is proportional to α.',
      },
      {
        prompt: 'Starting from the step profile, which part smooths out first under diffusion?',
        options: ['The sharp edges / high spatial frequencies.', 'The broad, low-frequency shape.', 'Nothing changes because total heat is conserved.'],
        answer: 0,
        explanation: 'Mode n decays at rate α(nπ/L)², so high-wavenumber detail decays fastest.',
      },
    ],
  },
  {
    title: 'Neumann: insulated ends',
    foundation: 'Insulation means zero flux: uₓ(0,t) = uₓ(L,t) = 0. Separation now gives cosine eigenfunctions Xₙ = cos(nπx/L), including the constant zero mode n = 0. Integrating uₜ = αuₓₓ over the rod shows d/dt ∫₀ᴸu dx = α[uₓ]₀ᴸ = 0: mean temperature is conserved while nonconstant modes decay.',
    equations: ['u(x,t) = a₀ + Σ aₙ cos(nπx/L)e^(−α(nπ/L)²t)', 'uₓ(0,t) = uₓ(L,t) = 0  ⇒  ∫₀ᴸu dx is constant'],
    note: 'The insulated-end stencil mirrors the nearest interior value, imposing zero discrete slope at each endpoint.',
    profile: false,
    initialProfile: 2,
    source: false,
    boundary: 1,
    questions: [
      {
        prompt: 'With insulated ends and no internal source, what happens to total heat ∫₀ᴸu dx?',
        options: ['It is conserved; the profile approaches its spatial mean.', 'It decays to zero because every eigenmode decays.', 'It grows because the endpoints reflect heat.'],
        answer: 0,
        explanation: 'The constant Neumann eigenmode has eigenvalue zero; all nonconstant modes decay.',
      },
      {
        prompt: 'Which separated spatial family satisfies zero slope at both ends?',
        options: ['Cosines cos(nπx/L), including a constant mode.', 'Sines sin(nπx/L), with no constant mode.', 'Exponentials e^(−nπx/L).'],
        answer: 0,
        explanation: 'The derivative of each cosine mode vanishes at x = 0 and x = L.',
      },
    ],
  },
  {
    title: 'Source term: steady heating',
    foundation: 'With uniform internal generation Q > 0, uₜ = αuₓₓ + Q and fixed zero-temperature ends. The steady state solves αuₛ″ + Q = 0, uₛ(0) = uₛ(L) = 0, hence uₛ(x) = Qx(L−x)/(2α). The transient u−uₛ satisfies the homogeneous Dirichlet equation and decays in sine modes.',
    equations: ['uₜ = αuₓₓ + Q', 'uₛ(x) = Qx(L−x)/(2α),  uₛ(0) = uₛ(L) = 0'],
    note: 'Adjust the source-rate control to compare the generated parabolic steady profile with boundary cooling.',
    profile: false,
    initialProfile: 0,
    source: true,
    boundary: 0,
    questions: [
      {
        prompt: 'For positive uniform Q with fixed zero-temperature ends, where is the steady temperature highest?',
        options: ['At the rod midpoint; the steady profile is concave-down parabolic.', 'At both ends; heat accumulates where cooling is strongest.', 'It is uniform, including at the zero-temperature ends.'],
        answer: 0,
        explanation: 'uₛ = Qx(L−x)/(2α) is a parabola with maximum at x = L/2.',
      },
      {
        prompt: 'If Q doubles while α and L stay fixed, what happens to the steady-state temperature?',
        options: ['It doubles at every interior point.', 'It is unchanged because α controls the steady state.', 'It halves because more heat escapes at the ends.'],
        answer: 0,
        explanation: 'The steady solution is linear in Q: uₛ = Qx(L−x)/(2α).',
      },
    ],
  },
  {
    title: 'FTCS: the stability limit',
    foundation: 'Forward time, centered space gives uᵢⁿ⁺¹ = uᵢⁿ + r(uᵢ₊₁ⁿ−2uᵢⁿ+uᵢ₋₁ⁿ) + QΔt, with r = αΔt/Δx². A Fourier error mode has amplification G = 1−4r sin²(kΔx/2). Requiring |G| ≤ 1 for every grid mode gives 0 ≤ r ≤ 1/2. Above the limit, high-frequency errors grow and the computation becomes unstable.',
    equations: ['uᵢⁿ⁺¹ = uᵢⁿ + r(uᵢ₊₁ⁿ − 2uᵢⁿ + uᵢ₋₁ⁿ) + QΔt', 'r = αΔt/Δx² ≤ 1/2  (1D FTCS stability limit)'],
    note: 'Vary α, Δt, and Δx. Above r = 1/2 the high-frequency grid modes amplify; the normalized display may saturate as the instability grows.',
    profile: false,
    initialProfile: 3,
    source: false,
    boundary: 0,
    questions: [
      {
        prompt: 'At fixed α and Δx, what happens when Δt is raised so r > 1/2?',
        options: ['High-frequency errors amplify; FTCS is unstable.', 'Every Fourier mode still decays monotonically.', 'Only the mean temperature changes; the shape is unaffected.'],
        answer: 0,
        explanation: 'At the highest grid frequency G = 1−4r; for r > 1/2, |G| > 1.',
      },
      {
        prompt: 'If Δx is halved while α and Δt are unchanged, how does r = αΔt/Δx² change?',
        options: ['It becomes four times larger.', 'It becomes twice as large.', 'It is unchanged because both spacings are halved.'],
        answer: 0,
        explanation: 'The grid spacing is squared in the denominator, so halving Δx multiplies r by four.',
      },
    ],
  },
];

const updateFragment = `#version 300 es
precision highp float;
uniform sampler2D uTemperature;
uniform int uCount;
uniform int uBoundary;
uniform float uAlpha;
uniform float uDt;
uniform float uDx;
uniform float uSource;
uniform int uInitialize;
uniform int uProfile;
uniform int uHasSource;
out vec4 outColor;
void main() {
  int i = int(gl_FragCoord.x);
  float x = float(i) / float(uCount - 1);
  if (uInitialize == 1) {
    float initial = uProfile == 0
      ? 0.82 * sin(3.14159265 * x)
      : (uProfile == 1
        ? (x > 0.30 && x < 0.70 ? 0.82 : 0.0)
        : (uProfile == 2
          ? 0.5 + 0.3 * cos(6.2831853 * x)
          : 0.5 + (i % 2 == 0 ? 0.12 : -0.12)));
    outColor = vec4(initial, 0.0, 0.0, 1.0);
    return;
  }
  float center = texelFetch(uTemperature, ivec2(i, 0), 0).r;
  float left = i == 0
    ? (uBoundary == 0 ? 0.0 : texelFetch(uTemperature, ivec2(1, 0), 0).r)
    : texelFetch(uTemperature, ivec2(i - 1, 0), 0).r;
  float right = i == uCount - 1
    ? (uBoundary == 0 ? 0.0 : texelFetch(uTemperature, ivec2(uCount - 2, 0), 0).r)
    : texelFetch(uTemperature, ivec2(i + 1, 0), 0).r;
  float ratio = uAlpha * uDt / (uDx * uDx);
  float nextTemperature = center + ratio * (left - 2.0 * center + right)
    + (uHasSource == 1 ? uSource * uDt : 0.0);
  if (uBoundary == 0 && (i == 0 || i == uCount - 1)) nextTemperature = 0.0;
  outColor = vec4(nextTemperature, 0.0, 0.0, 1.0);
}`;

const viewFragment = `#version 300 es
precision highp float;
uniform sampler2D uTemperature;
uniform int uCount;
uniform int uBoundary;
uniform vec2 uResolution;
out vec4 outColor;
vec3 heatColor(float t) {
  return mix(vec3(0.12, 0.78, 0.75), vec3(1.0, 0.48, 0.22), clamp(t, 0.0, 1.0));
}
void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  vec3 background = vec3(0.047, 0.063, 0.082);
  float chartLeft = 0.075;
  float chartRight = 0.96;
  float chartBottom = 0.18;
  float chartTop = 0.88;
  if (uv.x < chartLeft || uv.x > chartRight || uv.y < 0.08 || uv.y > 0.95) {
    outColor = vec4(background, 1.0);
    return;
  }
  float x = clamp((uv.x - chartLeft) / (chartRight - chartLeft), 0.0, 1.0);
  float position = x * float(uCount - 1);
  int index = int(floor(position));
  float temperature = texelFetch(uTemperature, ivec2(index, 0), 0).r;
  float grid = 0.0;
  float xGrid = abs(fract(x * 10.0) - 0.5);
  float yGrid = abs(fract((uv.y - chartBottom) / (chartTop - chartBottom) * 4.0) - 0.5);
  if (xGrid > 0.485 || yGrid > 0.485) grid = 0.12;
  float curveY = chartBottom + temperature * (chartTop - chartBottom);
  float distanceToCurve = abs(uv.y - curveY);
  float line = 1.0 - smoothstep(0.0, 0.006, distanceToCurve);
  float glow = 1.0 - smoothstep(0.004, 0.035, distanceToCurve);
  vec3 color = background + vec3(grid * 0.65);
  color += heatColor(temperature) * glow * 0.16;
  color = mix(color, heatColor(temperature), line);
  if (uv.y < 0.135 && uv.y > 0.095) color = heatColor(temperature) * (0.35 + 0.65 * temperature);
  if (uBoundary == 0 && (uv.x < chartLeft + 0.004 || uv.x > chartRight - 0.004)) {
    color = vec3(0.95, 0.82, 0.42);
  }
  outColor = vec4(color, 1.0);
}`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Unable to create a WebGL2 shader.');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader) || 'Shader compilation failed.';
    gl.deleteShader(shader);
    throw new Error(message.trim());
  }
  return shader;
}

function createProgram(gl, fragmentSource) {
  const vertexSource = `#version 300 es
  layout(location = 0) in vec2 aPosition;
void main() { gl_Position = vec4(aPosition, 0.0, 1.0); }`;
  const vertex = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  if (!program) throw new Error('Unable to create a WebGL2 program.');
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(program) || 'Shader program linking failed.';
    gl.deleteProgram(program);
    throw new Error(message.trim());
  }
  return program;
}

class HeatSimulation {
  constructor(canvas, onError) {
    this.canvas = canvas;
    this.onError = onError;
    this.gl = canvas.getContext('webgl2', { alpha: false, antialias: true });
    if (!this.gl) throw new Error('WebGL2 is unavailable. Try a browser with WebGL2 enabled.');
    this.updateProgram = createProgram(this.gl, updateFragment);
    this.viewProgram = createProgram(this.gl, viewFragment);
    this.updateUniforms = Object.fromEntries(
      ['uTemperature', 'uCount', 'uBoundary', 'uAlpha', 'uDt', 'uDx', 'uSource', 'uInitialize', 'uProfile', 'uHasSource']
        .map((name) => [name, this.gl.getUniformLocation(this.updateProgram, name)]),
    );
    this.viewUniforms = Object.fromEntries(
      ['uTemperature', 'uCount', 'uBoundary', 'uResolution']
        .map((name) => [name, this.gl.getUniformLocation(this.viewProgram, name)]),
    );
    this.vertexArray = this.gl.createVertexArray();
    this.vertexBuffer = this.gl.createBuffer();
    if (!this.vertexArray || !this.vertexBuffer) throw new Error('Unable to create WebGL2 drawing buffers.');
    this.gl.bindVertexArray(this.vertexArray);
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.vertexBuffer);
    this.gl.bufferData(this.gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), this.gl.STATIC_DRAW);
    this.gl.enableVertexAttribArray(0);
    this.gl.vertexAttribPointer(0, 2, this.gl.FLOAT, false, 0, 0);
    this.textures = [];
    this.framebuffers = [];
    for (let i = 0; i < 2; i += 1) {
      const texture = this.gl.createTexture();
      const framebuffer = this.gl.createFramebuffer();
      if (!texture || !framebuffer) throw new Error('Unable to allocate the temperature textures.');
      this.gl.bindTexture(this.gl.TEXTURE_2D, texture);
      this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MIN_FILTER, this.gl.NEAREST);
      this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MAG_FILTER, this.gl.NEAREST);
      this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_S, this.gl.CLAMP_TO_EDGE);
      this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_T, this.gl.CLAMP_TO_EDGE);
      this.gl.texImage2D(this.gl.TEXTURE_2D, 0, this.gl.RGBA8, cellCount, 1, 0, this.gl.RGBA, this.gl.UNSIGNED_BYTE, null);
      this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, framebuffer);
      this.gl.framebufferTexture2D(this.gl.FRAMEBUFFER, this.gl.COLOR_ATTACHMENT0, this.gl.TEXTURE_2D, texture, 0);
      if (this.gl.checkFramebufferStatus(this.gl.FRAMEBUFFER) !== this.gl.FRAMEBUFFER_COMPLETE) {
        throw new Error('The browser could not create a renderable temperature texture.');
      }
      this.textures.push(texture);
      this.framebuffers.push(framebuffer);
    }
    this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, null);
    this.index = 0;
    this.steps = 0;
    this.running = false;
    this.unlocked = false;
    this.parameters = { alpha: 0.2, dt: 0.0036, dx: 0.04, source: 0.25, boundary: 0, profile: 0, hasSource: 0 };
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas);
    this.resize();
    this.frame = 0;
    this.render = this.render.bind(this);
    this.animation = requestAnimationFrame(this.render);
  }

  resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.max(1, Math.round(this.canvas.clientWidth * ratio));
    this.canvas.height = Math.max(1, Math.round(this.canvas.clientHeight * ratio));
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  setParameters(parameters) {
    this.parameters = { ...this.parameters, ...parameters };
  }

  bindTexture(texture, unit) {
    this.gl.activeTexture(this.gl.TEXTURE0 + unit);
    this.gl.bindTexture(this.gl.TEXTURE_2D, texture);
  }

  initialize() {
    this.index = 0;
    this.steps = 0;
    const gl = this.gl;
    gl.useProgram(this.updateProgram);
    this.bindTexture(this.textures[1], 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.framebuffers[this.index]);
    gl.viewport(0, 0, cellCount, 1);
    gl.uniform1i(this.updateUniforms.uTemperature, 0);
    gl.uniform1i(this.updateUniforms.uCount, cellCount);
    gl.uniform1i(this.updateUniforms.uInitialize, 1);
    gl.uniform1i(this.updateUniforms.uProfile, this.parameters.profile);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.framebuffers[1]);
    this.bindTexture(this.textures[this.index], 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.frame = 0;
  }

  setRunning(running) {
    this.running = running;
  }

  step() {
    const gl = this.gl;
    const next = 1 - this.index;
    const parameters = this.parameters;
    gl.useProgram(this.updateProgram);
    this.bindTexture(this.textures[this.index], 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.framebuffers[next]);
    gl.viewport(0, 0, cellCount, 1);
    gl.uniform1i(this.updateUniforms.uTemperature, 0);
    gl.uniform1i(this.updateUniforms.uCount, cellCount);
    gl.uniform1i(this.updateUniforms.uBoundary, parameters.boundary);
    gl.uniform1f(this.updateUniforms.uAlpha, parameters.alpha);
    gl.uniform1f(this.updateUniforms.uDt, parameters.dt);
    gl.uniform1f(this.updateUniforms.uDx, parameters.dx);
    gl.uniform1f(this.updateUniforms.uSource, parameters.source);
    gl.uniform1i(this.updateUniforms.uHasSource, parameters.hasSource);
    gl.uniform1i(this.updateUniforms.uInitialize, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    this.index = next;
    this.steps += 1;
  }

  render() {
    const gl = this.gl;
    if (!this.unlocked) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      gl.clearColor(0.047, 0.063, 0.082, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      this.animation = requestAnimationFrame(this.render);
      return;
    }
    if (this.unlocked && this.running && this.frame % 4 === 0) {
      for (let i = 0; i < 16; i += 1) this.step();
    }
    this.frame += 1;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.useProgram(this.viewProgram);
    this.bindTexture(this.textures[this.index], 0);
    gl.uniform1i(this.viewUniforms.uTemperature, 0);
    gl.uniform1i(this.viewUniforms.uCount, cellCount);
    gl.uniform1i(this.viewUniforms.uBoundary, this.parameters.boundary);
    gl.uniform2f(this.viewUniforms.uResolution, this.canvas.width, this.canvas.height);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    this.animation = requestAnimationFrame(this.render);
  }
}

const moduleNav = document.querySelector('#module-nav');
const moduleTitle = document.querySelector('#module-title');
const moduleKicker = document.querySelector('#module-kicker');
const foundation = document.querySelector('#module-foundation');
const equation = document.querySelector('#module-equation');
const boundaryNote = document.querySelector('#module-boundary-note');
const completionBadge = document.querySelector('#module-completion');
const recallForm = document.querySelector('#recall-form');
const recallFeedback = document.querySelector('#recall-feedback');
const checkPredictions = document.querySelector('#check-predictions');
const startButton = document.querySelector('#simulation-toggle');
const resetButton = document.querySelector('#simulation-reset');
const placeholder = document.querySelector('#simulation-placeholder');
const stateLabel = document.querySelector('#simulation-state');
const stepsLabel = document.querySelector('#simulation-steps');
const alphaControl = document.querySelector('#alpha-control');
const dtControl = document.querySelector('#dt-control');
const dxControl = document.querySelector('#dx-control');
const sourceControl = document.querySelector('#source-rate');
const profileControl = document.querySelector('#initial-profile');
const stabilityReadout = document.querySelector('#stability-readout');
const state = { current: 0, unlockedThrough: 0, completed: new Set(), challengeComplete: false, rendered: false };

function appendEquations(lines) {
  equation.replaceChildren();
  lines.forEach((line) => {
    const item = document.createElement('span');
    item.textContent = line;
    equation.append(item);
  });
}

function renderNavigation() {
  moduleNav.replaceChildren();
  lessons.forEach((lesson, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'module-tab';
    button.disabled = index > state.unlockedThrough;
    button.setAttribute('aria-current', index === state.current ? 'step' : 'false');
    if (state.completed.has(index)) button.classList.add('is-complete');
    button.innerHTML = `<span>MODULE ${String(index + 1).padStart(2, '0')}${state.completed.has(index) ? ' / COMPLETE' : ''}</span><strong>${lesson.title.split(':')[0]}</strong>`;
    button.addEventListener('click', () => selectLesson(index));
    moduleNav.append(button);
  });
}

function updateControlsForLesson(lesson) {
  document.querySelector('#initial-profile-control').hidden = !lesson.profile;
  document.querySelector('#source-control').hidden = !lesson.source;
  simulation.setParameters({
    alpha: Number(alphaControl.value),
    dt: Number(dtControl.value),
    dx: Number(dxControl.value),
    source: Number(sourceControl.value),
    profile: lesson.initialProfile ?? (profileControl.value === 'step' ? 1 : 0),
    boundary: lesson.boundary,
    hasSource: lesson.source ? 1 : 0,
  });
  updateParameterReadout();
}

function renderLesson() {
  const lesson = lessons[state.current];
  moduleTitle.textContent = lesson.title;
  moduleKicker.textContent = `Module ${String(state.current + 1).padStart(2, '0')} / ${lessons.length}`;
  foundation.textContent = lesson.foundation;
  appendEquations(lesson.equations);
  boundaryNote.textContent = lesson.note;
  completionBadge.textContent = state.completed.has(state.current) ? 'module complete' : 'not yet explored';
  completionBadge.classList.toggle('is-complete', state.completed.has(state.current));
  recallForm.replaceChildren();
  lesson.questions.forEach((question, index) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'recall-question';
    const label = document.createElement('label');
    label.htmlFor = `prediction-${index}`;
    label.textContent = `${index + 1}. ${question.prompt}`;
    const select = document.createElement('select');
    select.id = `prediction-${index}`;
    select.name = `prediction-${index}`;
    select.required = true;
    const placeholderOption = document.createElement('option');
    placeholderOption.value = '';
    placeholderOption.textContent = 'Choose your prediction…';
    select.append(placeholderOption);
    question.options.forEach((option, optionIndex) => {
      const choice = document.createElement('option');
      choice.value = String(optionIndex);
      choice.textContent = option;
      select.append(choice);
    });
    wrapper.append(label, select);
    recallForm.append(wrapper);
  });
  recallFeedback.textContent = '';
  recallFeedback.removeAttribute('data-state');
  state.challengeComplete = false;
  state.rendered = false;
  simulation.unlocked = false;
  simulation.setRunning(false);
  startButton.disabled = true;
  startButton.textContent = 'Answer predictions first';
  resetButton.disabled = true;
  placeholder.hidden = false;
  stateLabel.textContent = 'waiting for predictions';
  stepsLabel.textContent = '0 GPU steps';
  updateControlsForLesson(lesson);
  simulation.initialize();
  renderNavigation();
}

function selectLesson(index) {
  if (index > state.unlockedThrough) return;
  state.current = index;
  renderLesson();
}

function updateParameterReadout() {
  const alpha = Number(alphaControl.value);
  const dt = Number(dtControl.value);
  const dx = Number(dxControl.value);
  const ratio = alpha * dt / (dx * dx);
  document.querySelector('#alpha-value').textContent = alpha.toFixed(2);
  document.querySelector('#dt-value').textContent = dt.toFixed(4);
  document.querySelector('#dx-value').textContent = dx.toFixed(3);
  stabilityReadout.textContent = `Fourier number r = αΔt/Δx² = ${ratio.toFixed(3)}  ·  ${ratio <= 0.5 ? 'stable (r ≤ 0.5)' : 'UNSTABLE (r > 0.5)'}`;
  stabilityReadout.dataset.state = ratio <= 0.5 ? 'stable' : 'unstable';
}

function resetSimulation() {
  simulation.setParameters({
    alpha: Number(alphaControl.value),
    dt: Number(dtControl.value),
    dx: Number(dxControl.value),
    source: Number(sourceControl.value),
    profile: lessons[state.current].initialProfile ?? (profileControl.value === 'step' ? 1 : 0),
  });
  simulation.initialize();
  simulation.setRunning(true);
  simulation.unlocked = true;
  state.rendered = true;
  placeholder.hidden = true;
  startButton.textContent = 'Pause simulation';
  resetButton.disabled = false;
  stateLabel.textContent = 'simulation running';
  stepsLabel.textContent = '0 GPU steps';
  const next = state.current + 1;
  state.completed.add(state.current);
  if (next < lessons.length && state.unlockedThrough <= state.current) {
    state.unlockedThrough = next;
  }
  renderNavigation();
  completionBadge.textContent = 'module complete';
  completionBadge.classList.add('is-complete');
}

let simulation;
try {
  simulation = new HeatSimulation(document.querySelector('#heat-canvas'), (message) => {
    stateLabel.textContent = message;
  });
} catch (error) {
  stateLabel.textContent = error.message;
  stateLabel.dataset.state = 'error';
  startButton.disabled = true;
  placeholder.textContent = error.message;
  throw error;
}

document.querySelector('#kernel-source').textContent = updateFragment;
recallForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const lesson = lessons[state.current];
  if (!recallForm.reportValidity()) return;
  let allCorrect = true;
  const feedback = lesson.questions.map((question, index) => {
    const select = recallForm.querySelector(`#prediction-${index}`);
    const correct = Number(select.value) === question.answer;
    if (!correct) allCorrect = false;
    select.setAttribute('aria-invalid', String(!correct));
    return `${correct ? 'Correct' : 'Review'} ${index + 1}: ${question.explanation}`;
  });
  state.challengeComplete = true;
  simulation.unlocked = true;
  startButton.disabled = false;
  startButton.textContent = 'Start simulation';
  resetButton.disabled = true;
  recallFeedback.textContent = `${allCorrect ? 'Both predictions are correct.' : 'Predictions recorded; compare with the reasoning below.'} ${feedback.join(' ')}`;
  recallFeedback.dataset.state = allCorrect ? 'success' : 'error';
});

startButton.addEventListener('click', () => {
  if (!state.challengeComplete) return;
  if (!state.rendered) {
    resetSimulation();
    return;
  }
  const running = !simulation.running;
  simulation.setRunning(running);
  startButton.textContent = running ? 'Pause simulation' : 'Resume simulation';
  stateLabel.textContent = running ? 'simulation running' : 'simulation paused';
});
resetButton.addEventListener('click', resetSimulation);

const controls = [alphaControl, dtControl, dxControl, sourceControl, profileControl];
controls.forEach((control) => control.addEventListener('input', () => {
  updateControlsForLesson(lessons[state.current]);
  if (state.rendered) {
    simulation.setRunning(false);
    startButton.textContent = 'Run with new parameters';
    stateLabel.textContent = 'parameters changed / reset to apply';
  }
}));

const stepCounter = setInterval(() => {
  if (simulation && state.rendered) stepsLabel.textContent = `${simulation.steps.toLocaleString()} GPU steps`;
}, 250);
window.addEventListener('pagehide', () => {
  clearInterval(stepCounter);
  if (simulation) {
    cancelAnimationFrame(simulation.animation);
    simulation.resizeObserver.disconnect();
    simulation.gl.deleteProgram(simulation.updateProgram);
    simulation.gl.deleteProgram(simulation.viewProgram);
    simulation.textures.forEach((texture) => simulation.gl.deleteTexture(texture));
    simulation.framebuffers.forEach((framebuffer) => simulation.gl.deleteFramebuffer(framebuffer));
    simulation.gl.deleteBuffer(simulation.vertexBuffer);
    simulation.gl.deleteVertexArray(simulation.vertexArray);
  }
});
renderLesson();
