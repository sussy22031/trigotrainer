import { polymerPairs as pairs } from './polymer-pairs.js';

const promptLabel = document.querySelector('#prompt-label');
const givenElement = document.querySelector('#polymer-given');
const answerForm = document.querySelector('#answer-form');
const answerEntry = document.querySelector('#answer-entry');
const feedback = document.querySelector('#feedback');
const modeButtons = [...document.querySelectorAll('[data-mode]')];
const scoreElement = document.querySelector('#score');
const streakElement = document.querySelector('#streak');
const accuracyElement = document.querySelector('#accuracy');
let mode = 'monomer';
let current;
let rounds = 0;
let score = 0;
let streak = 0;
let answered = 0;
let locked = false;

function normalize(value) {
  return value.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[()]/g, '').replace(/[\s-]+/g, '').replace(/[–−]/g, '-');
}

function nextQuestion() {
  current = pairs[Math.floor(Math.random() * pairs.length)];
  rounds += 1;
  document.querySelector('#round-label').textContent = `round ${String(rounds).padStart(2, '0')}`;
  promptLabel.textContent = mode === 'monomer' ? 'Name a monomer that forms this polymer.' : 'Name the polymer formed by this monomer.';
  givenElement.textContent = mode === 'monomer' ? current.polymer : current.monomer;
  answerForm.reset();
  feedback.textContent = '';
  feedback.className = 'feedback';
  locked = false;
}

function updateStats() {
  scoreElement.textContent = String(score);
  streakElement.textContent = String(streak);
  accuracyElement.textContent = `${answered ? Math.round((score / answered) * 100) : 0}%`;
}

modeButtons.forEach((button) => {
  button.addEventListener('click', () => {
    mode = button.dataset.mode;
    modeButtons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
    nextQuestion();
  });
});

answerForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (locked) return;
  answered += 1;
  const answers = mode === 'monomer'
    ? [current.monomer, ...current.monomerAliases]
    : [current.polymer, ...current.polymerAliases];
  const isCorrect = answers.some((answer) => normalize(answerEntry.value) === normalize(answer));
  if (isCorrect) {
    score += 1;
    streak += 1;
    feedback.textContent = `Correct. ${answers[0]} is an accepted answer.`;
    feedback.className = 'feedback good';
    locked = true;
    window.setTimeout(nextQuestion, 850);
  } else {
    streak = 0;
    feedback.textContent = `Not quite. An accepted answer is ${answers.join(' or ')}.`;
    feedback.className = 'feedback bad';
  }
  updateStats();
});

nextQuestion();
