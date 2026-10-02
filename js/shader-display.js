import { defaultShader, shaders } from './shaders.js';
import { ShaderRenderer } from './webgl-renderer.js';

const status = document.querySelector('#display-status');
const shaderName = document.querySelector('#display-name');
const source = new URLSearchParams(window.location.search).get('code');

try {
  const selected = source || shaders[defaultShader].source;
  new ShaderRenderer(document.querySelector('#display-canvas'), selected, (message) => {
    status.textContent = message;
  });
  shaderName.textContent = source ? 'Your shader' : shaders[defaultShader].name;
} catch (error) {
  status.textContent = error.message;
  status.dataset.state = 'error';
}

document.querySelector('#fullscreen-display').addEventListener('click', async () => {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  } catch (error) {
    status.textContent = `Could not change fullscreen mode: ${error.message}`;
    status.dataset.state = 'error';
  }
});

document.addEventListener('fullscreenchange', () => {
  document.querySelector('#fullscreen-display').textContent = document.fullscreenElement
    ? 'Exit fullscreen'
    : 'Fullscreen';
});
