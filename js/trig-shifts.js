const functions = ['sin', 'cos', 'tan', 'csc', 'sec', 'cot'];
const rules = [
  { value: Math.PI / 2, label: 'π/2', targets: [1, 0, 5, 4, 3, 2] },
  { value: Math.PI / 2, label: 'π/2', targets: [1, 0, 5, 4, 3, 2] },
  { value: Math.PI, label: 'π', targets: [0, 1, 2, 3, 4, 5] },
  { value: Math.PI, label: 'π', targets: [0, 1, 2, 3, 4, 5] },
  { value: 3 * Math.PI / 2, label: '3π/2', targets: [1, 0, 5, 4, 3, 2] },
  { value: 3 * Math.PI / 2, label: '3π/2', targets: [1, 0, 5, 4, 3, 2] },
];

const questionElement = document.querySelector('#shift-question');
const responseElement = document.querySelector('#shift-response');
const feedbackElement = document.querySelector('#shift-feedback');
const scoreElement = document.querySelector('#score');
const streakElement = document.querySelector('#streak');
const accuracyElement = document.querySelector('#accuracy');
const timerElement = document.querySelector('#timer');
const functionButtons = [...document.querySelectorAll('[data-function]')];

let currentQuestion;
let inputFunction = 0;
let inputSign = 1;
let score = 0;
let streak = 0;
let answered = 0;
let roundNumber = 0;
let locked = false;
let answeredThisRound = false;
let raceMode = false;
let elapsedSeconds = 0;
let nextQuestionTimer = null;
const timeHistory = [];

function formatAnswer(sign, functionIndex) {
  return `${sign > 0 ? '+' : '-'}${functions[functionIndex]}(x)`;
}

function generateQuestion() {
  const functionIndex = Math.floor(Math.random() * functions.length);
  const rule = rules[Math.floor(Math.random() * rules.length)];
  const outerSign = Math.random() < 0.5 ? 1 : -1;
  const valueSign = Math.random() < 0.5 ? 1 : -1;
  const xSign = Math.random() < 0.5 ? 1 : -1;
  const inner = `${valueSign > 0 ? '' : '-'}${rule.label}${xSign > 0 ? '+x' : '-x'}`;
  const question = `${outerSign > 0 ? '' : '-'}${functions[functionIndex]}(${inner})`;
  const angle = valueSign * rule.value + xSign * 0.1;
  const sinePositive = Math.sin(angle) > 0;
  const cosinePositive = Math.cos(angle) > 0;
  const functionPositive = [0, 3].includes(functionIndex)
    ? sinePositive
    : [1, 4].includes(functionIndex)
      ? cosinePositive
      : sinePositive === cosinePositive;
  const answerSign = outerSign * (functionPositive ? 1 : -1);

  return {
    question,
    answer: formatAnswer(answerSign, rule.targets[functionIndex]),
  };
}

function renderResponse() {
  responseElement.textContent = formatAnswer(inputSign, inputFunction);
  responseElement.classList.toggle('negative', inputSign < 0);
  functionButtons.forEach((button) => {
    button.setAttribute('aria-pressed', String(Number(button.dataset.function) === inputFunction));
  });
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
}

function updateRaceRecords() {
  const best = timeHistory.length ? Math.min(...timeHistory) : null;
  const average = timeHistory.length
    ? Math.floor(timeHistory.reduce((sum, seconds) => sum + seconds, 0) / timeHistory.length)
    : null;
  document.querySelector('#personal-best').textContent = best === null ? '--' : formatTime(best);
  document.querySelector('#average-time').textContent = average === null ? '--' : formatTime(average);
  document.querySelector('#run-count').textContent = String(timeHistory.length);
  const historyList = document.querySelector('#time-history');
  historyList.innerHTML = timeHistory.length
    ? timeHistory.slice(-8).reverse().map((seconds, index) => `<li><span>Run ${timeHistory.length - index}</span><strong>${formatTime(seconds)}</strong></li>`).join('')
    : '<li class="empty-history">No runs yet</li>';
}

function updateTimer() {
  timerElement.textContent = formatTime(elapsedSeconds);
}

function resetResponse() {
  inputFunction = 0;
  inputSign = 1;
  renderResponse();
}

function nextQuestion() {
  if (nextQuestionTimer !== null) clearTimeout(nextQuestionTimer);
  nextQuestionTimer = null;
  currentQuestion = generateQuestion();
  roundNumber += 1;
  questionElement.textContent = currentQuestion.question;
  document.querySelector('#round-label').textContent = `round ${String(roundNumber).padStart(2, '0')}`;
  feedbackElement.textContent = '';
  feedbackElement.className = 'shift-feedback';
  elapsedSeconds = 0;
  updateTimer();
  locked = false;
  answeredThisRound = false;
  resetResponse();
}

function updateStats() {
  scoreElement.textContent = String(score);
  streakElement.textContent = String(streak);
  accuracyElement.textContent = `${answered ? Math.round((score / answered) * 100) : 0}%`;
}

function checkAnswer() {
  if (locked) return;
  if (!answeredThisRound) {
    answered += 1;
    answeredThisRound = true;
  }

  if (formatAnswer(inputSign, inputFunction) === currentQuestion.answer) {
    locked = true;
    score += 1;
    streak += 1;
    if (raceMode) timeHistory.push(elapsedSeconds);
    feedbackElement.textContent = streak > 1 ? `Correct. ${streak} in a row.` : 'Correct. Nice start.';
    feedbackElement.className = 'shift-feedback good';
    updateStats();
    updateRaceRecords();
    nextQuestionTimer = setTimeout(nextQuestion, 800);
  } else {
    streak = 0;
    feedbackElement.textContent = `Not quite. Expected ${currentQuestion.answer}.`;
    feedbackElement.className = 'shift-feedback bad';
    updateStats();
    resetResponse();
  }
}

function toggleRaceMode() {
  raceMode = !raceMode;
  const raceToggle = document.querySelector('#race-toggle');
  raceToggle.setAttribute('aria-pressed', String(raceMode));
  document.querySelector('#race-toggle-label').textContent = raceMode ? 'On' : 'Off';
  nextQuestion();
}

function skipQuestion() {
  nextQuestion();
}

function handleKeydown(event) {
  if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
  const key = event.key.toLowerCase();
  const functionKeys = { s: event.shiftKey ? 3 : 0, c: event.shiftKey ? 4 : 1, t: event.shiftKey ? 5 : 2 };

  if (Object.hasOwn(functionKeys, key)) {
    inputFunction = functionKeys[key];
    renderResponse();
  } else if (event.key === '+' || (event.key === '=' && event.shiftKey) || event.key === '-') {
    inputSign *= -1;
    renderResponse();
  } else if (key === 'q') {
    skipQuestion();
  } else if (key === 'm') {
    toggleRaceMode();
  } else if (event.key === 'Enter') {
    checkAnswer();
  } else {
    return;
  }
  event.preventDefault();
}

functionButtons.forEach((button) => {
  button.addEventListener('click', () => {
    inputFunction = Number(button.dataset.function);
    renderResponse();
  });
});

document.querySelector('#flip-sign').addEventListener('click', () => {
  inputSign *= -1;
  renderResponse();
});
document.querySelector('#skip-question').addEventListener('click', skipQuestion);
document.querySelector('#check-answer').addEventListener('click', checkAnswer);
document.querySelector('#race-toggle').addEventListener('click', toggleRaceMode);
document.addEventListener('keydown', handleKeydown);
setInterval(() => {
  if (!raceMode || locked) return;
  elapsedSeconds += 1;
  updateTimer();
}, 1000);

updateRaceRecords();
nextQuestion();