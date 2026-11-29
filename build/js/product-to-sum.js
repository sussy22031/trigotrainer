const prompts = [
  { prompt: 'sin[a] × sin[b]', answers: ['[c[a-b]-c[a+b]]'] },
  { prompt: 'cos[a] × cos[b]', answers: ['[c[a-b]+c[a+b]]', '[c[a+b]+c[a-b]]'] },
  { prompt: 'sin[a] × cos[b]', answers: ['[s[a+b]+s[a-b]]', '[s[a-b]+s[a+b]]'] }
];
let current, score = 0, streak = 0, total = 0;
const entry = document.querySelector('#equation-entry');
const feedback = document.querySelector('#builder-feedback');
function nextQuestion() { current = prompts[Math.floor(Math.random() * prompts.length)]; document.querySelector('#product-prompt').innerHTML = current.prompt.replace(' × ', ' <span class="operator">×</span> '); entry.value = ''; feedback.textContent = ''; feedback.className = 'builder-feedback'; }
function normalize(value) { return value.toLowerCase().replace(/\s/g, '').replace(/−/g, '-').replace(/×/g, 'x').replace(/sine|sin/g, 's').replace(/cosine|cos/g, 'c').replace(/tangent|tan/g, 't').replace(/\[?1\/2\]?x?/g, ''); }
function check() { const value = normalize(entry.value); if (!value) return; total += 1; const correct = current.answers.some((answer) => normalize(answer) === value); if (correct) { score += 1; streak += 1; feedback.textContent = streak > 1 ? `Correct. ${streak} in a row.` : 'Correct. Identity built.'; feedback.className = 'builder-feedback good'; document.querySelector('#product-score').textContent = score; document.querySelector('#product-streak').textContent = streak; document.querySelector('#product-total').textContent = total; setTimeout(nextQuestion, 850); } else { streak = 0; feedback.textContent = 'Check the function pair and the + / − pattern.'; feedback.className = 'builder-feedback bad'; document.querySelector('#product-streak').textContent = streak; document.querySelector('#product-total').textContent = total; } }
document.querySelectorAll('[data-token]').forEach((button) => button.addEventListener('click', () => { const start = entry.selectionStart; entry.value = entry.value.slice(0, start) + button.dataset.token + entry.value.slice(entry.selectionEnd); entry.focus(); entry.selectionStart = entry.selectionEnd = start + button.dataset.token.length; }));
document.querySelector('#check-equation').addEventListener('click', check);
document.querySelector('#clear-equation').addEventListener('click', () => { entry.value = ''; entry.focus(); });
entry.addEventListener('keydown', (event) => { if (event.key === 'Enter') { event.preventDefault(); check(); } });
nextQuestion();
