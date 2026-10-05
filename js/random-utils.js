export function pickDistinct(items, key = (item) => item, previousKey = null) {
  if (!items.length) throw new RangeError('Cannot pick an item from an empty list.');
  const alternatives = items.filter((item) => key(item) !== previousKey);
  const choices = alternatives.length ? alternatives : items;
  return choices[Math.floor(Math.random() * choices.length)];
}

export function shuffle(items) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const otherIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[otherIndex]] = [shuffled[otherIndex], shuffled[index]];
  }
  return shuffled;
}
