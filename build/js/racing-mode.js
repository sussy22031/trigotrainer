const racePanelMarkup = `
  <div class="race-top">
    <div><p class="eyebrow">Optional mode</p><h2>Speedrun</h2></div>
    <button class="race-toggle" type="button" aria-pressed="false"><span class="race-indicator"></span><span class="race-toggle-label">Off</span><kbd>M</kbd></button>
  </div>
  <div class="race-clock"><span class="panel-label">Current question</span><strong class="race-timer">00:00</strong></div>
  <div class="race-records">
    <div class="record-row"><span>Personal best</span><strong class="race-best">--</strong></div>
    <div class="record-row"><span>Average</span><strong class="race-average">--</strong></div>
  </div>
  <div class="run-history"><div class="history-heading"><span class="panel-label">Solved times</span><span class="race-count">0</span></div><ol class="race-history"><li class="empty-history">No runs yet</li></ol></div>
  <div class="key-guide"><span class="panel-label">Keyboard</span><div><kbd>M</kbd><span>toggle speedrun</span><kbd>Enter</kbd><span>check answer</span></div></div>`;

function formatTime(seconds) {
  const tenths = Math.max(0, Math.floor(seconds * 10));
  const wholeSeconds = Math.floor(tenths / 10);
  return `${String(Math.floor(wholeSeconds / 60)).padStart(2, '0')}:${String(wholeSeconds % 60).padStart(2, '0')}.${tenths % 10}`;
}

function isSuccessfulFeedback(element) {
  if (!element || element.hidden) return false;
  if (/\b(good|correct|success|positive)\b/i.test(element.className)) return true;
  return /^(correct|well done|balanced|nice work|that'?s right)\b/i.test(element.textContent.trim());
}

function mountPanel() {
  const existing = document.querySelector('.race-panel');
  if (existing) return existing;
  const main = document.querySelector('main');
  const trainer = main?.querySelector('.trainer, .shift-trainer, .transform-trainer, .integral-trainer, .balancing-trainer, .titration-trainer, .naming-trainer')
    ?? main?.querySelector('#answer-form')?.closest('section')
    ?? main?.querySelector('#round-label')?.closest('section')
    ?? main?.querySelector('.builder');
  if (!trainer) return null;

  const panel = document.createElement('aside');
  panel.className = 'race-panel shared-race-panel';
  panel.setAttribute('aria-label', 'Speedrun mode');
  panel.innerHTML = racePanelMarkup;
  trainer.insertAdjacentElement('afterend', panel);
  return panel;
}

function startRacingMode() {
  const panel = mountPanel();
  if (!panel) return;

  const stylesheet = document.createElement('link');
  stylesheet.rel = 'stylesheet';
  stylesheet.href = new URL('../css/racing-mode.css', import.meta.url).href;
  document.head.append(stylesheet);

  const toggle = panel.querySelector('.race-toggle');
  const timer = panel.querySelector('.race-timer, #timer');
  const bestValue = panel.querySelector('.race-best, #personal-best');
  const averageValue = panel.querySelector('.race-average, #average-time');
  const countValue = panel.querySelector('.race-count, #run-count');
  const historyList = panel.querySelector('.race-history, #time-history');
  const toggleLabel = panel.querySelector('.race-toggle-label, #race-toggle-label');
  const feedback = document.querySelector('#feedback, #shift-feedback, #integral-feedback, #transform-feedback, #builder-feedback, #heat-feedback, #math-feedback');
  const round = document.querySelector('#round-label');
  const question = document.querySelector('#shift-question, #function-display, #product-prompt, #sum-prompt, #heat-question, #question-note, #binomial-question, #math-question, #matrix-question, #question, #prompt, .shift-question, .question-area, .naming-prompt');
  const history = [];
  let enabled = false;
  let startedAt = performance.now();
  let previousSuccess = false;

  const renderHistory = () => {
    const best = history.length ? Math.min(...history) : null;
    const average = history.length
      ? history.reduce((sum, value) => sum + value, 0) / history.length
      : null;
    bestValue.textContent = best === null ? '--' : formatTime(best);
    averageValue.textContent = average === null ? '--' : formatTime(average);
    countValue.textContent = String(history.length);
    historyList.innerHTML = history.length
      ? history.slice(-8).reverse().map((seconds, index) => `<li><span>Run ${history.length - index}</span><strong>${formatTime(seconds)}</strong></li>`).join('')
      : '<li class="empty-history">No runs yet</li>';
  };

  const resetClock = () => {
    startedAt = performance.now();
    timer.textContent = '00:00.0';
  };

  const questionKey = () => `${round?.textContent ?? ''}|${question?.textContent ?? ''}`;
  let previousQuestion = questionKey();

  const toggleMode = () => {
    enabled = !enabled;
    toggle.setAttribute('aria-pressed', String(enabled));
    toggleLabel.textContent = enabled ? 'On' : 'Off';
    resetClock();
    previousSuccess = false;
    window.dispatchEvent(new CustomEvent('racing-mode-change', { detail: { enabled } }));
  };

  toggle.addEventListener('click', toggleMode);
  document.addEventListener('keydown', (event) => {
    if (event.repeat || event.ctrlKey || event.altKey || event.metaKey || event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
    if (event.key.toLowerCase() === 'm') {
      toggleMode();
      event.preventDefault();
    }
  });

  window.setInterval(() => {
    if (enabled) timer.textContent = formatTime((performance.now() - startedAt) / 1000);
  }, 100);

  const observer = new MutationObserver(() => {
    const currentQuestion = questionKey();
    if (currentQuestion !== previousQuestion) {
      previousQuestion = currentQuestion;
      resetClock();
      previousSuccess = false;
    }
    const success = isSuccessfulFeedback(feedback);
    if (enabled && success && !previousSuccess) {
      history.push((performance.now() - startedAt) / 1000);
      renderHistory();
    }
    previousSuccess = success;
  });
  observer.observe(document.querySelector('main'), { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class', 'hidden'] });
  renderHistory();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startRacingMode, { once: true });
} else {
  startRacingMode();
}
