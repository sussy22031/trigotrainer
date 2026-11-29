const vertexSource = `
attribute vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}`;

export class ShaderRenderer {
  constructor(canvas, source, onError = () => {}) {
    this.canvas = canvas;
    this.onError = onError;
    this.mouse = [0, 0, 0, 0];
    this.frame = 0;
    this.startedAt = performance.now();
    this.customUniformValues = {};
    this.gl = canvas.getContext('webgl', { alpha: false, antialias: true });
    if (!this.gl) throw new Error('WebGL is unavailable in this browser.');

    this.positionBuffer = this.gl.createBuffer();
    if (!this.positionBuffer) throw new Error('Unable to create the WebGL position buffer.');
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.positionBuffer);
    this.gl.bufferData(
      this.gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      this.gl.STATIC_DRAW,
    );
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas);
    this.onPointerMove = (event) => this.updateMouse(event);
    this.onPointerDown = (event) => {
      canvas.setPointerCapture(event.pointerId);
      this.updateMouse(event, true);
    };
    this.onPointerUp = () => {
      this.mouse[2] = 0;
      this.mouse[3] = 0;
    };
    canvas.addEventListener('pointermove', this.onPointerMove);
    canvas.addEventListener('pointerdown', this.onPointerDown);
    canvas.addEventListener('pointerup', this.onPointerUp);
    canvas.addEventListener('pointercancel', this.onPointerUp);

    this.program = null;
    this.useSource(source);
    this.resize();
    this.render = this.render.bind(this);
    this.animation = requestAnimationFrame(this.render);
  }

  compileShader(type, source) {
    const shader = this.gl.createShader(type);
    if (!shader) throw new Error('Unable to create a WebGL shader.');
    this.gl.shaderSource(shader, source);
    this.gl.compileShader(shader);
    if (!this.gl.getShaderParameter(shader, this.gl.COMPILE_STATUS)) {
      const message = this.gl.getShaderInfoLog(shader) || 'Shader compilation failed.';
      this.gl.deleteShader(shader);
      throw new Error(message.trim());
    }
    return shader;
  }

  useSource(source) {
    const fragmentSource = `
precision highp float;
uniform vec3 iResolution;
uniform float iTime;
uniform vec4 iMouse;
uniform int iFrame;
${source}
void main() {
  vec4 color = vec4(0.0);
  mainImage(color, gl_FragCoord.xy);
  gl_FragColor = color;
}`;
    const vertexShader = this.compileShader(this.gl.VERTEX_SHADER, vertexSource);
    let fragmentShader;
    let nextProgram;
    try {
      fragmentShader = this.compileShader(this.gl.FRAGMENT_SHADER, fragmentSource);
      nextProgram = this.gl.createProgram();
      if (!nextProgram) throw new Error('Unable to create a WebGL program.');
      this.gl.attachShader(nextProgram, vertexShader);
      this.gl.attachShader(nextProgram, fragmentShader);
      this.gl.linkProgram(nextProgram);
      if (!this.gl.getProgramParameter(nextProgram, this.gl.LINK_STATUS)) {
        throw new Error((this.gl.getProgramInfoLog(nextProgram) || 'Shader linking failed.').trim());
      }
    } catch (error) {
      if (nextProgram) this.gl.deleteProgram(nextProgram);
      if (fragmentShader) this.gl.deleteShader(fragmentShader);
      this.gl.deleteShader(vertexShader);
      throw error;
    }

    if (this.program) this.gl.deleteProgram(this.program);
    this.gl.deleteShader(vertexShader);
    this.gl.deleteShader(fragmentShader);
    const attribute = this.gl.getAttribLocation(nextProgram, 'position');
    if (attribute < 0) {
      this.gl.deleteProgram(nextProgram);
      throw new Error('WebGL could not find the position attribute.');
    }
    this.program = nextProgram;
    this.attribute = attribute;
    this.uniforms = {
      resolution: this.gl.getUniformLocation(nextProgram, 'iResolution'),
      time: this.gl.getUniformLocation(nextProgram, 'iTime'),
      mouse: this.gl.getUniformLocation(nextProgram, 'iMouse'),
      frame: this.gl.getUniformLocation(nextProgram, 'iFrame'),
    };
    this.customUniforms = new Map(
      Object.keys(this.customUniformValues).map((name) => [name, this.gl.getUniformLocation(nextProgram, name)]),
    );
    this.frame = 0;
  }

  setUniforms(values) {
    this.customUniformValues = { ...this.customUniformValues, ...values };
    for (const name of Object.keys(values)) {
      if (!this.customUniforms.has(name)) {
        this.customUniforms.set(name, this.gl.getUniformLocation(this.program, name));
      }
    }
  }

  updateMouse(event, pressed = false) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;
    this.mouse[0] = (event.clientX - rect.left) * scaleX;
    this.mouse[1] = this.canvas.height - (event.clientY - rect.top) * scaleY;
    if (pressed) {
      this.mouse[2] = this.mouse[0];
      this.mouse[3] = this.mouse[1];
    }
  }

  resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(this.canvas.clientWidth * ratio));
    const height = Math.max(1, Math.round(this.canvas.clientHeight * ratio));
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
    this.gl.viewport(0, 0, width, height);
  }

  render(now) {
    this.resize();
    this.gl.useProgram(this.program);
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.positionBuffer);
    this.gl.enableVertexAttribArray(this.attribute);
    this.gl.vertexAttribPointer(this.attribute, 2, this.gl.FLOAT, false, 0, 0);
    this.gl.uniform3f(this.uniforms.resolution, this.canvas.width, this.canvas.height, 1);
    this.gl.uniform1f(this.uniforms.time, (now - this.startedAt) / 1000);
    this.gl.uniform4fv(this.uniforms.mouse, this.mouse);
    this.gl.uniform1i(this.uniforms.frame, this.frame++);
    for (const [name, value] of Object.entries(this.customUniformValues)) {
      const location = this.customUniforms.get(name);
      if (location !== null && location !== undefined) this.gl.uniform1f(location, value);
    }
    this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, 4);
    this.animation = requestAnimationFrame(this.render);
  }

  destroy() {
    cancelAnimationFrame(this.animation);
    this.resizeObserver.disconnect();
    this.canvas.removeEventListener('pointermove', this.onPointerMove);
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    this.canvas.removeEventListener('pointerup', this.onPointerUp);
    this.canvas.removeEventListener('pointercancel', this.onPointerUp);
    if (this.program) this.gl.deleteProgram(this.program);
    this.gl.deleteBuffer(this.positionBuffer);
  }
}
