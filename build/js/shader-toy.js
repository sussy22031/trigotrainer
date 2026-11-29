import { defaultShader, shaders } from './shaders.js';
import { ShaderRenderer } from './webgl-renderer.js';

const editor = document.querySelector('#shader-code');
const presetSelect = document.querySelector('#shader-preset');
const status = document.querySelector('#editor-status');
const canvas = document.querySelector('#preview-canvas');
const lineCount = document.querySelector('#line-count');
const renderer = new ShaderRenderer(canvas, shaders[defaultShader].source, (message) => {
  status.textContent = message;
});

Object.entries(shaders).forEach(([key, shader]) => {
  const option = document.createElement('option');
  option.value = key;
  option.textContent = shader.name;
  presetSelect.append(option);
});
editor.value = shaders[defaultShader].source;

function updateLineCount() {
  lineCount.textContent = `${editor.value.split('\n').length} lines`;
}

function runShader() {
  try {
    renderer.useSource(editor.value);
    status.textContent = 'Shader compiled successfully.';
    status.dataset.state = 'success';
  } catch (error) {
    status.textContent = error.message;
    status.dataset.state = 'error';
  }
}

function openDisplay() {
  const url = new URL('shader-display.html', window.location.href);
  url.searchParams.set('code', editor.value);
  window.open(url, '_blank', 'noopener');
}

document.querySelector('#run-shader').addEventListener('click', runShader);
document.querySelector('#open-display').addEventListener('click', openDisplay);
document.querySelector('#reset-shader').addEventListener('click', () => {
  editor.value = shaders[presetSelect.value].source;
  updateLineCount();
  runShader();
});
document.querySelector('#copy-shader').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(editor.value);
    status.textContent = 'Shader code copied to clipboard.';
    status.dataset.state = 'success';
  } catch (error) {
    status.textContent = `Could not copy shader code: ${error.message}`;
    status.dataset.state = 'error';
  }
});
presetSelect.addEventListener('change', () => {
  editor.value = shaders[presetSelect.value].source;
  updateLineCount();
  runShader();
});
editor.addEventListener('input', updateLineCount);
editor.addEventListener('keydown', (event) => {
  if (event.key === 'Tab') {
    event.preventDefault();
    const start = editor.selectionStart;
    editor.setRangeText('  ', start, editor.selectionEnd, 'end');
  }
});
updateLineCount();
runShader();
