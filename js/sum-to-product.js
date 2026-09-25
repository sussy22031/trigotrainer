const prompts = [
  { prompt: 'sin[a] + sin[b]', answer: '[s[a+b]xc[a-b]]' },
  { prompt: 'sin[a] - sin[b]', answer: '[c[a+b]xs[a-b]]' },
  { prompt: 'cos[a] + cos[b]', answer: '[c[a+b]xc[a-b]]' },
  { prompt: 'cos[a] - cos[b]', answer: '-[s[a+b]xs[a-b]]' }
];
let current, score = 0, streak = 0, total = 0;
const entry = document.querySelector('#equation-entry');
const feedback = document.querySelector('#builder-feedback');
function nextQuestion() { current = prompts[Math.floor(Math.random() * prompts.length)]; document.querySelector('#sum-prompt').innerHTML = current.prompt.replace(' + ', ' <span class="operator">+</span> ').replace(' - ', ' <span class="operator">−</span> '); entry.value = ''; feedback.textContent = ''; feedback.className = 'builder-feedback'; }
function check() { const value = entry.value.replace(/\s/g, '').toLowerCase(); if (!value) return; total += 1; if (value === current.answer) { score += 1; streak += 1; feedback.textContent = streak > 1 ? `Correct. ${streak} in a row.` : 'Correct. Sum folded.'; feedback.className = 'builder-feedback good'; document.querySelector('#sum-score').textContent = score; document.querySelector('#sum-streak').textContent = streak; document.querySelector('#sum-total').textContent = total; setTimeout(nextQuestion, 850); } else { streak = 0; feedback.textContent = 'Check the sign and the order of the half-angle factors.'; feedback.className = 'builder-feedback bad'; document.querySelector('#sum-streak').textContent = streak; document.querySelector('#sum-total').textContent = total; } }
document.querySelectorAll('[data-token]').forEach((button) => button.addEventListener('click', () => { const start = entry.selectionStart; entry.value = entry.value.slice(0, start) + button.dataset.token + entry.value.slice(entry.selectionEnd); entry.focus(); entry.selectionStart = entry.selectionEnd = start + button.dataset.token.length; }));
document.querySelector('#check-equation').addEventListener('click', check);
document.querySelector('#clear-equation').addEventListener('click', () => { entry.value = ''; entry.focus(); });
entry.addEventListener('keydown', (event) => { if (event.key === 'Enter') { event.preventDefault(); check(); } });
nextQuestion();
