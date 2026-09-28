const modeList = document.querySelector('.mode-list');
const sortKeySelect = document.querySelector('#mode-sort-key');
const sortDirectionButton = document.querySelector('#mode-sort-direction');
const sortDirectionIcon = document.querySelector('#sort-direction-icon');
const sortDirectionLabel = document.querySelector('#sort-direction-label');
const modeCards = [...modeList.querySelectorAll(':scope > .mode-card')];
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

function updateSortDirection() {
  const ascending = sortDirection === 1;
  const label = ascending ? 'Ascending' : 'Descending';
  sortDirectionIcon.textContent = ascending ? '↑' : '↓';
  sortDirectionLabel.textContent = label;
  sortDirectionButton.setAttribute('aria-label', `Sort ${label.toLowerCase()}`);
  sortDirectionButton.title = `Sort ${label.toLowerCase()}`;
}

sortKeySelect.addEventListener('change', sortModes);
sortDirectionButton.addEventListener('click', () => {
  sortDirection *= -1;
  updateSortDirection();
  sortModes();
});

sortModes();