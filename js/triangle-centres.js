const svg = document.querySelector('#triangle-plot');
const prompt = document.querySelector('#prompt-label');
const vertexList = document.querySelector('#vertex-list');
const answerForm = document.querySelector('#answer-form');
const feedback = document.querySelector('#feedback');
const centreNames = ['orthocentre', 'circumcentre', 'incentre', 'centroid'];
const scoreElement = document.querySelector('#score');
const streakElement = document.querySelector('#streak');
const accuracyElement = document.querySelector('#accuracy');
let question;
let rounds = 0;
let score = 0;
let streak = 0;
let answered = 0;
let locked = false;

function rounded(value) {
  return Math.round(value * 100) / 100;
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function makeTriangle() {
  let points;
  let centres;
  do {
    points = Array.from({ length: 3 }, () => ({
      x: Math.floor(Math.random() * 13) - 6,
      y: Math.floor(Math.random() * 13) - 6,
    }));
    const areaTwice = Math.abs((points[1].x - points[0].x) * (points[2].y - points[0].y)
      - (points[1].y - points[0].y) * (points[2].x - points[0].x));
    centres = areaTwice >= 5 ? getCentres(points) : null;
  } while (!centres || Math.abs(centres.circumcentre.x) > 8 || Math.abs(centres.circumcentre.y) > 8);
  return points;
}

function getCentres([a, b, c]) {
  const determinant = 2 * (a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y));
  const aSquared = a.x ** 2 + a.y ** 2;
  const bSquared = b.x ** 2 + b.y ** 2;
  const cSquared = c.x ** 2 + c.y ** 2;
  const circumcentre = {
    x: (aSquared * (b.y - c.y) + bSquared * (c.y - a.y) + cSquared * (a.y - b.y)) / determinant,
    y: (aSquared * (c.x - b.x) + bSquared * (a.x - c.x) + cSquared * (b.x - a.x)) / determinant,
  };
  const lengths = [distance(b, c), distance(a, c), distance(a, b)];
  const perimeter = lengths.reduce((sum, length) => sum + length, 0);
  const incentre = {
    x: (lengths[0] * a.x + lengths[1] * b.x + lengths[2] * c.x) / perimeter,
    y: (lengths[0] * a.y + lengths[1] * b.y + lengths[2] * c.y) / perimeter,
  };
  return {
    orthocentre: { x: a.x + b.x + c.x - 2 * circumcentre.x, y: a.y + b.y + c.y - 2 * circumcentre.y },
    circumcentre,
    incentre,
    centroid: { x: (a.x + b.x + c.x) / 3, y: (a.y + b.y + c.y) / 3 },
  };
}

function plotTriangle(points) {
  const toSvg = ({ x, y }) => ({ x: 250 + x * 18, y: 180 - y * 18 });
  const screenPoints = points.map(toSvg);
  const lines = [];
  for (let x = 34; x <= 466; x += 36) lines.push(`<line class="triangle-grid" x1="${x}" y1="18" x2="${x}" y2="342"/>`);
  for (let y = 18; y <= 342; y += 36) lines.push(`<line class="triangle-grid" x1="34" y1="${y}" x2="466" y2="${y}"/>`);
  lines.push('<line class="triangle-axis" x1="34" y1="180" x2="466" y2="180"/>', '<line class="triangle-axis" x1="250" y1="18" x2="250" y2="342"/>');
  lines.push(`<polygon class="triangle-edge" points="${screenPoints.map((point) => `${point.x},${point.y}`).join(' ')}"/>`);
  screenPoints.forEach((point, index) => {
    lines.push(`<circle class="triangle-vertex" cx="${point.x}" cy="${point.y}" r="5"/>`);
    lines.push(`<text class="triangle-plot-label vertex" x="${point.x + 8}" y="${point.y - 8}">${String.fromCharCode(65 + index)}</text>`);
  });
  svg.innerHTML = lines.join('');
}

function updateStats() {
  scoreElement.textContent = String(score);
  streakElement.textContent = String(streak);
  accuracyElement.textContent = `${answered ? Math.round((score / answered) * 100) : 0}%`;
}

function nextQuestion() {
  const points = makeTriangle();
  const centres = getCentres(points);
  const type = centreNames[Math.floor(Math.random() * centreNames.length)];
  question = { type, answer: centres[type] };
  rounds += 1;
  document.querySelector('#round-label').textContent = `round ${String(rounds).padStart(2, '0')}`;
  prompt.textContent = `Find the ${type} of triangle ABC.`;
  vertexList.textContent = points.map((point, index) => `${String.fromCharCode(65 + index)} = (${point.x}, ${point.y})`).join('     ');
  plotTriangle(points);
  feedback.textContent = '';
  feedback.className = 'feedback';
  answerForm.reset();
  locked = false;
}

answerForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (locked) return;
  answered += 1;
  const x = Number(document.querySelector('#x-answer').value);
  const y = Number(document.querySelector('#y-answer').value);
  if (Math.abs(x - rounded(question.answer.x)) <= 0.01 && Math.abs(y - rounded(question.answer.y)) <= 0.01) {
    score += 1;
    streak += 1;
    feedback.textContent = `Correct. The ${question.type} is (${rounded(question.answer.x).toFixed(2)}, ${rounded(question.answer.y).toFixed(2)}).`;
    feedback.className = 'feedback good';
    locked = true;
    window.setTimeout(nextQuestion, 900);
  } else {
    streak = 0;
    feedback.textContent = 'Not quite. Check the construction and try another centre.';
    feedback.className = 'feedback bad';
  }
  updateStats();
});

nextQuestion();
