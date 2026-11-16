const modeList = document.querySelector('.mode-list');
const sortKeySelect = document.querySelector('#mode-sort-key');
const sortDirectionButton = document.querySelector('#mode-sort-direction');
const sortDirectionIcon = document.querySelector('#sort-direction-icon');
const sortDirectionLabel = document.querySelector('#sort-direction-label');
const modeCards = [...modeList.querySelectorAll(':scope > .mode-card')];
const subjectCheckboxes = [...document.querySelectorAll('.subject-filter-list input[type="checkbox"]')];
const subjectByPage = {
  'mathematics/product-to-sum.html': 'mathematics',
  'mathematics/sum-to-product.html': 'mathematics',
  'chemistry/alkane-naming.html': 'chemistry',
  'mathematics/polygon-naming.html': 'mathematics',
  'chemistry/skeletal-naming.html': 'chemistry',
  'chemistry/polymer-naming.html': 'chemistry',
  'mathematics/triangle-centres.html': 'mathematics',
  'mathematics/asymptotes.html': 'mathematics',
  'mathematics/trig-shifts.html': 'mathematics',
  'mathematics/graph-transforms.html': 'mathematics',
  'chemistry/balancing-chemical-equations.html': 'chemistry',
  'chemistry/titration.html': 'chemistry',
  'language/writing-practice.html': 'language',
  'mathematics/heat-equation.html': 'mathematics',
  'computer-science/graphics/shader-toy.html': 'computer-science',
  'mathematics/heat-shader-lab.html': 'mathematics',
  'physics/physics-masterclass.html': 'physics',
  'mathematics/binomial-expansion.html': 'mathematics',
  'mathematics/binomial-race.html': 'mathematics',
  'mathematics/fraction-arithmetic.html': 'mathematics',
  'mathematics/ncr-memorisation.html': 'mathematics',
  'mathematics/trig-substitution.html': 'mathematics',
  'mathematics/definite-integration.html': 'mathematics',
  'mathematics/addition-pairs.html': 'mathematics',
  'mathematics/non-x-calculus.html': 'mathematics',
  'chemistry/hydrocarbon-isomerism.html': 'chemistry',
  'mathematics/matrix-multiplication/index.html': 'mathematics',
};
modeCards.forEach((card) => {
  card.dataset.subject = subjectByPage[card.getAttribute('href')] ?? '';
  const subjectBadge = document.createElement('span');
  subjectBadge.className = 'mode-subject';
  subjectBadge.dataset.subject = card.dataset.subject;
  subjectBadge.textContent = card.dataset.subject;
  card.querySelector('.mode-number').after(subjectBadge);
});
const originalOrder = new Map(modeCards.map((card, index) => [card, index]));
let sortDirection = 1;

function getRating(card, key) {
  const selector = key === 'number' ? '.mode-number' : `.metadata-${key}`;
  const rating = card.querySelector(selector)?.textContent ?? '';
  const match = rating.match(/\d+(?:\.\d+)?/);
  return match ? Number(match[0]) : null;
}

function sortModes() {
  const key = sortKeySelect.value;
  const sortedCards = [...modeCards].sort((first, second) => {
    const firstRating = getRating(first, key);
    const secondRating = getRating(second, key);
    if (firstRating === null || secondRating === null) {
      if (firstRating === secondRating) return originalOrder.get(first) - originalOrder.get(second);
      return firstRating === null ? 1 : -1;
    }
    return sortDirection * (firstRating - secondRating) || originalOrder.get(first) - originalOrder.get(second);
  });

  sortedCards.forEach((card) => modeList.append(card));
}

function filterSubjects() {
  const selectedSubjects = new Set(subjectCheckboxes.filter((checkbox) => checkbox.checked).map((checkbox) => checkbox.value));
  let visibleCount = 0;
  modeCards.forEach((card) => {
    card.hidden = !selectedSubjects.has(card.dataset.subject);
    if (!card.hidden) visibleCount += 1;
  });
  document.querySelector('#subject-filter-status').textContent = `${visibleCount} practice ${visibleCount === 1 ? 'mode' : 'modes'}`;
}

function updateSortDirection() {
  const ascending = sortDirection === 1;
  const label = ascending ? 'Ascending' : 'Descending';
  sortDirectionIcon.textContent = ascending ? '↑' : '↓';
  sortDirectionLabel.textContent = label;
  sortDirectionButton.setAttribute('aria-label', `Sort ${label.toLowerCase()}`);
  sortDirectionButton.title = `Sort ${label.toLowerCase()}`;
}

sortKeySelect.addEventListener('change', sortModes);
subjectCheckboxes.forEach((checkbox) => checkbox.addEventListener('change', filterSubjects));
sortDirectionButton.addEventListener('click', () => {
  sortDirection *= -1;
  updateSortDirection();
  sortModes();
});

sortModes();
filterSubjects();