const prompts = [
  { prompt: 'sin[a] + sin[b]', answers: ['2sin((a+b)/2)cos((a-b)/2)', '2cos((a-b)/2)sin((a+b)/2)'] },
  { prompt: 'sin[a] - sin[b]', answers: ['2cos((a+b)/2)sin((a-b)/2)', '2sin((a-b)/2)cos((a+b)/2)'] },
  { prompt: 'cos[a] + cos[b]', answers: ['2cos((a+b)/2)cos((a-b)/2)'] },
  { prompt: 'cos[a] - cos[b]', answers: ['-2sin((a+b)/2)sin((a-b)/2)'] }
];
let current, score = 0, streak = 0, total = 0;
const entry = document.querySelector('#equation-entry');
const feedback = document.querySelector('#builder-feedback');
function nextQuestion() { current = prompts[Math.floor(Math.random() * prompts.length)]; document.querySelector('#sum-prompt').innerHTML = current.prompt.replace(' + ', ' <span class="operator">+</span> ').replace(' - ', ' <span class="operator">−</span> '); entry.value = ''; feedback.textContent = ''; feedback.className = 'builder-feedback'; }
function normalize(value) {
  return value.toLowerCase()
    .replace(/−/g, '-')
    .replace(/[×·]/g, '*')
    .replace(/(^|[^a-z])(sine|sin)(?=[^a-z]|$)/g, '$1s')
    .replace(/(^|[^a-z])(cosine|cos)(?=[^a-z]|$)/g, '$1c')
    .replace(/\s/g, '')
    .replace(/\[/g, '(')
    .replace(/\]/g, ')')
    .replace(/\((-?\d+)\)/g, '$1')
    .replace(/[x*]/g, '');
}
function check() { const value = normalize(entry.value); if (!value) return; total += 1; if (current.answers.some((answer) => normalize(answer) === value)) { score += 1; streak += 1; feedback.textContent = streak > 1 ? `Correct. ${streak} in a row.` : 'Correct. Sum folded.'; feedback.className = 'builder-feedback good'; document.querySelector('#sum-score').textContent = score; document.querySelector('#sum-streak').textContent = streak; document.querySelector('#sum-total').textContent = total; setTimeout(nextQuestion, 850); } else { streak = 0; feedback.textContent = 'Check the coefficient, half-angles, and signs.'; feedback.className = 'builder-feedback bad'; document.querySelector('#sum-streak').textContent = streak; document.querySelector('#sum-total').textContent = total; } }
document.querySelectorAll('[data-token]').forEach((button) => button.addEventListener('click', () => { const start = entry.selectionStart; entry.value = entry.value.slice(0, start) + button.dataset.token + entry.value.slice(entry.selectionEnd); entry.focus(); entry.selectionStart = entry.selectionEnd = start + button.dataset.token.length; }));
document.querySelector('#check-equation').addEventListener('click', check);
document.querySelector('#clear-equation').addEventListener('click', () => { entry.value = ''; entry.focus(); });
entry.addEventListener('keydown', (event) => { if (event.key === 'Enter') { event.preventDefault(); check(); } });
nextQuestion();
