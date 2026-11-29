import { pickAcid, pickBase } from './compound-randomizer.js';
import { pickDistinct } from './random-utils.js';

const formats = [
  { title: 'Buret run', description: 'A measured analyte aliquot reaches its equivalence point during a standard buret run.', layout: 1 },
  { title: 'Aliquot worksheet', description: 'Use the recorded aliquot and standard solution values to complete the calculation.', layout: 2 },
  { title: 'Standardization record', description: 'A laboratory standard was used to determine one unknown quantity in this titration.', layout: 3 },
  { title: 'Quality-control sample', description: 'The sample passed to quality control has the following measured titration data.', layout: 4 },
  { title: 'Analyst notebook', description: 'An analyst recorded these values at the endpoint. Determine the requested result.', layout: 5 },
  { title: 'Assay report', description: 'The endpoint data below are from an acid–base assay of the sample.', layout: 6 },
  { title: 'Equivalence-point check', description: 'At equivalence, acid and base equivalents are equal. Use the data to find the unknown.', layout: 7 },
];

const variables = [
  { key: 'analyteConcentration', label: 'Analyte concentration', answerUnit: 'M' },
  { key: 'titrantConcentration', label: 'Titrant concentration', answerUnit: 'M' },
  { key: 'analyteVolume', label: 'Analyte aliquot volume', answerUnit: 'mL' },
  { key: 'titrantVolume', label: 'Titrant volume at equivalence', answerUnit: 'mL' },
  { key: 'analyteMoles', label: 'Amount of analyte', answerUnit: 'mol' },
  { key: 'titrantMoles', label: 'Amount of titrant', answerUnit: 'mol' },
  { key: 'analyteMass', label: 'Analyte mass in the aliquot', answerUnit: 'g' },
];

let score = 0;
let streak = 0;
let answered = 0;
let locked = false;
let currentAnswer = 0;
let currentUnit = '';

const titrationForm = document.querySelector('#titration-form');
const answerInput = document.querySelector('#titration-answer');
const feedback = document.querySelector('#feedback');
const questionNote = document.querySelector('#question-note');
const typeCheckboxes = [...document.querySelectorAll('.titration-type-list input[type="checkbox"]')];

function randomItem(items) {
  return pickDistinct(items);
}

function randomConcentration() {
  return randomItem([0.050, 0.075, 0.100, 0.125, 0.150, 0.200, 0.250, 0.400, 0.500]);
}

function formatGivenValue(value, unit) {
  if (unit === 'M') return `${value.toFixed(3)} M`;
  if (unit === 'mL') return `${value.toFixed(2)} mL`;
  if (unit === 'mol') return `${value.toPrecision(4)} mol`;
  return `${value.toFixed(3)} ${unit}`;
}

function makeScenario() {
  const acid = pickAcid();
  const base = pickBase();
  const analyteConcentration = randomConcentration();
  const analyteVolume = randomItem([10, 15, 20, 25, 30, 35, 40]);
  const titrantConcentration = randomConcentration();
  const analyteMoles = analyteConcentration * (analyteVolume / 1000);
  const titrantMoles = analyteMoles * acid.acidEquivalents / base.baseEquivalents;
  const titrantVolume = Number((titrantMoles / titrantConcentration * 1000).toFixed(2));
  return { acid, base, analyteConcentration, analyteVolume, titrantConcentration, titrantVolume };
}

function calculateTarget(scenario, variable) {
  const { acid, base, analyteConcentration, analyteVolume, titrantConcentration, titrantVolume } = scenario;
  const analyteMolesFromTitrant = titrantConcentration * (titrantVolume / 1000) * base.baseEquivalents / acid.acidEquivalents;
  const titrantMolesFromAnalyte = analyteConcentration * (analyteVolume / 1000) * acid.acidEquivalents / base.baseEquivalents;
  const calculations = {
    analyteConcentration: analyteMolesFromTitrant / (analyteVolume / 1000),
    titrantConcentration: titrantMolesFromAnalyte / (titrantVolume / 1000),
    analyteVolume: analyteMolesFromTitrant / analyteConcentration * 1000,
    titrantVolume: titrantMolesFromAnalyte / titrantConcentration * 1000,
    analyteMoles: analyteMolesFromTitrant,
    titrantMoles: titrantMolesFromAnalyte,
    analyteMass: analyteMolesFromTitrant * acid.molarMass,
  };
  return calculations[variable.key];
}

function renderGivens(scenario, variable) {
  const values = [
    { key: 'analyteConcentration', label: 'Analyte concentration', value: scenario.analyteConcentration, unit: 'M' },
    { key: 'analyteVolume', label: 'Analyte volume', value: scenario.analyteVolume, unit: 'mL' },
    { key: 'titrantConcentration', label: 'Titrant concentration', value: scenario.titrantConcentration, unit: 'M' },
    { key: 'titrantVolume', label: 'Titrant volume', value: scenario.titrantVolume, unit: 'mL' },
  ].filter((item) => item.key !== variable.key);
  const givenValues = document.querySelector('#given-values');
  givenValues.replaceChildren();
  values.forEach((item) => {
    const wrapper = document.createElement('div');
    const term = document.createElement('dt');
    const value = document.createElement('dd');
    term.textContent = item.label;
    value.textContent = formatGivenValue(item.value, item.unit);
    wrapper.append(term, value);
    givenValues.append(wrapper);
  });
}

function showQuestion() {
  const scenario = makeScenario();
  const format = randomItem(formats);
  const enabledVariables = variables.filter((variable) => typeCheckboxes.find((checkbox) => checkbox.value === variable.key)?.checked);
  const variable = randomItem(enabledVariables);
  const questionFormat = document.querySelector('#question-format');
  questionFormat.dataset.layout = String(format.layout);
  document.querySelector('#format-index').textContent = `FORMAT ${String(format.layout).padStart(2, '0')}`;
  document.querySelector('#format-title').textContent = format.title;
  document.querySelector('#format-description').textContent = format.description;
  document.querySelector('#analyte-compound').innerHTML = `${scenario.acid.name} <span>${scenario.acid.formulaHtml}</span>`;
  document.querySelector('#titrant-compound').innerHTML = `${scenario.base.name} <span>${scenario.base.formulaHtml}</span>`;
  const commonDivisor = scenario.acid.acidEquivalents === scenario.base.baseEquivalents ? scenario.acid.acidEquivalents : 1;
  const acidFactor = scenario.base.baseEquivalents / commonDivisor;
  const baseFactor = scenario.acid.acidEquivalents / commonDivisor;
  document.querySelector('#stoichiometric-note').textContent = `At equivalence: ${acidFactor} mol acid : ${baseFactor} mol base`;
  renderGivens(scenario, variable);
  currentAnswer = calculateTarget(scenario, variable);
  currentUnit = variable.answerUnit;
  document.querySelector('#answer-prompt').textContent = `Calculate the ${variable.label.toLowerCase()}.`;
  document.querySelector('#answer-unit').textContent = currentUnit;
  answerInput.value = '';
  answerInput.disabled = false;
  feedback.textContent = '';
  feedback.className = 'feedback';
  questionNote.textContent = 'Use the stoichiometric mole ratio at the equivalence point.';
  locked = false;
  document.querySelector('#round-label').textContent = `round ${String(answered + 1).padStart(2, '0')}`;
  answerInput.focus();
}

function updateStats() {
  document.querySelector('#score').textContent = score;
  document.querySelector('#streak').textContent = streak;
  document.querySelector('#accuracy').textContent = `${answered ? Math.round((score / answered) * 100) : 0}%`;
}

titrationForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (locked) return;
  answered += 1;
  locked = true;
  answerInput.disabled = true;
  const submitted = Number(answerInput.value);
  const tolerance = Math.max(Math.abs(currentAnswer) * 0.005, 0.00001);
  const correct = Math.abs(submitted - currentAnswer) <= tolerance;
  if (correct) {
    score += 1;
    streak += 1;
    feedback.textContent = streak > 1 ? `Correct. ${streak} in a row.` : 'Correct. The equivalence calculation checks out.';
    feedback.className = 'feedback good';
  } else {
    streak = 0;
    feedback.textContent = `Not quite. The answer is ${Number(currentAnswer.toPrecision(5))} ${currentUnit}.`;
    feedback.className = 'feedback bad';
  }
  questionNote.textContent = 'At equivalence, acid equivalents equal base equivalents.';
  updateStats();
});

document.querySelector('#next-question').addEventListener('click', showQuestion);

typeCheckboxes.forEach((checkbox) => {
  let shiftClick = false;
  checkbox.addEventListener('click', (event) => {
    shiftClick = event.shiftKey;
  });
  checkbox.addEventListener('change', (event) => {
    if (shiftClick) {
      shiftClick = false;
      typeCheckboxes.forEach((option) => {
        option.checked = option === checkbox;
      });
    } else if (!typeCheckboxes.some((option) => option.checked)) {
      event.target.checked = true;
      feedback.textContent = 'Keep at least one calculation type enabled.';
      feedback.className = 'feedback bad';
      return;
    }
    showQuestion();
  });
});

showQuestion();