const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';

function createSvgElement(tag, attributes = {}, text = '') {
  const element = document.createElementNS(SVG_NAMESPACE, tag);
  Object.entries(attributes).forEach(([name, value]) => element.setAttribute(name, String(value)));
  if (text) element.textContent = text;
  return element;
}

function addBond(svg, first, second, className = 'biomolecule-bond') {
  svg.append(createSvgElement('line', {
    class: className,
    x1: first.x,
    y1: first.y,
    x2: second.x,
    y2: second.y,
  }));
}

function addLabel(svg, point, text, className = 'biomolecule-label', anchor = 'middle') {
  svg.append(createSvgElement('text', {
    class: className,
    x: point.x,
    y: point.y,
    'text-anchor': anchor,
  }, text));
}

function addHaworthRing(svg, item) {
  const shorthand = item.structure.notation ?? item.prompt;
  const ringType = shorthand.includes('f') ? 'furanose' : 'pyranose';
  const fructose = shorthand.includes('Fruf');
  const galactose = shorthand.includes('Galp');
  const deoxyribose = shorthand.includes('deoxy');
  const beta = shorthand.startsWith('β');
  const vertices = ringType === 'pyranose'
    ? [
      { x: 560, y: 145, label: 'O' },
      { x: 700, y: 225, label: 'C1' },
      { x: 700, y: 385, label: 'C2' },
      { x: 560, y: 465, label: 'C3' },
      { x: 420, y: 385, label: 'C4' },
      { x: 420, y: 225, label: 'C5' },
    ]
    : [
      { x: 560, y: 145, label: 'O' },
      { x: 710, y: 255, label: fructose ? 'C2' : 'C1' },
      { x: 645, y: 425, label: fructose ? 'C3' : 'C2' },
      { x: 475, y: 425, label: fructose ? 'C4' : 'C3' },
      { x: 410, y: 255, label: fructose ? 'C5' : 'C4' },
    ];
  const bonds = createSvgElement('g', { class: 'biomolecule-bonds' });
  vertices.forEach((vertex, index) => {
    const next = vertices[(index + 1) % vertices.length];
    bonds.append(createSvgElement('line', {
      x1: vertex.x, y1: vertex.y, x2: next.x, y2: next.y,
    }));
  });
  svg.append(bonds);
  vertices.forEach((vertex) => {
    if (vertex.label === 'O') {
      addLabel(svg, { x: vertex.x, y: vertex.y - 8 }, 'O');
    }
  });

  const carbonVertices = vertices.slice(1);
  const anomericIndex = 0;
  carbonVertices.forEach((vertex, index) => {
    const carbonNumber = index + (fructose ? 2 : 1);
    let direction = index % 2 === 0 ? -1 : 1;
    if (index === anomericIndex) direction = beta ? -1 : 1;
    if (ringType === 'pyranose' && carbonNumber === 4) direction = galactose ? -1 : 1;
    if (ringType === 'furanose' && carbonNumber === 4) direction = -1;
    if (fructose && carbonNumber === 2) direction = beta ? -1 : 1;
    const hasHydroxyl = !(deoxyribose && carbonNumber === 2);
    const isHydroxymethyl = ringType === 'pyranose' && carbonNumber === 5 ||
      ringType === 'furanose' && carbonNumber === 4;
    const group = isHydroxymethyl ? 'CH₂OH' : hasHydroxyl ? 'OH' : 'H';
    const offsetX = fructose && carbonNumber === 2 ? 18 : 0;
    const start = { x: vertex.x + offsetX, y: vertex.y };
    const end = { x: start.x, y: start.y + (direction * 54) };
    addBond(svg, start, end, 'biomolecule-substituent-bond');
    addLabel(svg, { x: end.x, y: end.y + (direction < 0 ? -10 : 24) }, group);
  });

  if (fructose) {
    const vertex = carbonVertices[0];
    const direction = beta ? 1 : -1;
    const start = { x: vertex.x - 12, y: vertex.y };
    const end = { x: start.x, y: start.y + (direction * 54) };
    addBond(svg, start, end, 'biomolecule-substituent-bond');
    addLabel(svg, { x: end.x - 4, y: end.y + (direction < 0 ? -10 : 24) }, 'CH₂OH');
  }
}

function addPurineTemplate(svg) {
  const sixRing = [
    { x: 440, y: 215 }, { x: 545, y: 155 }, { x: 650, y: 215 },
    { x: 650, y: 335 }, { x: 545, y: 395 }, { x: 440, y: 335 },
  ];
  const fiveRing = [
    sixRing[1], sixRing[2], sixRing[3],
    { x: 750, y: 395 }, { x: 750, y: 275 },
  ];
  [sixRing, fiveRing].forEach((ring) => {
    ring.forEach((vertex, index) => addBond(svg, vertex, ring[(index + 1) % ring.length], 'biomolecule-bond'));
  });
  [
    [{ x: 450, y: 225 }, { x: 535, y: 175 }],
    [{ x: 640, y: 230 }, { x: 640, y: 320 }],
    [{ x: 735, y: 290 }, { x: 735, y: 375 }],
  ].forEach(([first, second]) => addBond(svg, first, second, 'biomolecule-double-bond'));
  [
    [{ x: 440, y: 215 }, 'N'],
    [{ x: 650, y: 215 }, 'N'],
    [{ x: 750, y: 275 }, 'N'],
    [{ x: 750, y: 395 }, 'N'],
  ].forEach(([point, label]) => addLabel(svg, { x: point.x, y: point.y + 5 }, label));
}

function addPyrimidineTemplate(svg) {
  const ring = [
    { x: 440, y: 215 }, { x: 545, y: 155 }, { x: 650, y: 215 },
    { x: 650, y: 335 }, { x: 545, y: 395 }, { x: 440, y: 335 },
  ];
  ring.forEach((vertex, index) => addBond(svg, vertex, ring[(index + 1) % ring.length], 'biomolecule-bond'));
  [
    [{ x: 450, y: 225 }, { x: 535, y: 175 }],
    [{ x: 640, y: 230 }, { x: 640, y: 320 }],
    [{ x: 450, y: 325 }, { x: 535, y: 375 }],
  ].forEach(([first, second]) => addBond(svg, first, second, 'biomolecule-double-bond'));
  addLabel(svg, { x: 440, y: 220 }, 'N');
  addLabel(svg, { x: 650, y: 340 }, 'N');
}

export function renderBiomoleculePrompt(svg, item) {
  if (item.family !== 'monosaccharide') return false;
  const shorthand = item.structure.notation ?? item.prompt ?? item.name;
  svg.replaceChildren();
  addLabel(svg, { x: 560, y: 70 }, shorthand, 'biomolecule-tag');
  addHaworthRing(svg, item);
  svg.setAttribute('viewBox', '350 35 420 490');
  svg.setAttribute('aria-label', `Haworth projection for ${shorthand}`);
  return true;
}

export function renderHeterocyclicTemplate(svg, item) {
  const family = item.family;
  if (!['purine', 'pyrimidine'].includes(family)) return false;
  const shorthand = item.structure.notation ?? item.prompt ?? item.name;
  svg.replaceChildren();
  addLabel(svg, { x: 560, y: 70 }, shorthand, 'biomolecule-tag');
  if (family === 'purine') addPurineTemplate(svg);
  if (family === 'pyrimidine') addPyrimidineTemplate(svg);
  svg.setAttribute('viewBox', '350 35 420 490');
  svg.setAttribute('aria-label', `${family} ring template: ${shorthand}`);
  return true;
}
