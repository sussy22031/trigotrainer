(() => {
  const methods = window.MatrixMethods;
  const params = new URLSearchParams(window.location.search);
  const method = methods.find((entry) => entry.id === params.get('method'));
  const title = document.querySelector('#method-title');
  if (!method) {
    title.textContent = 'Product not found.';
    document.querySelector('#method-category').textContent = 'Matrix products';
    document.querySelector('#method-definition').textContent = 'Choose a multiplication method from the product folders.';
    document.querySelector('#question-context').textContent = 'This method link is missing or invalid.';
    document.querySelector('#answer-form').hidden = true;
    document.querySelector('#matrix-question').textContent = 'Return to the product folders to choose a method.';
    return;
  }

  const questionElement = document.querySelector('#matrix-question');
  const answerForm = document.querySelector('#answer-form');
  const answerInputs = document.querySelector('#answer-inputs');
  const interaction = document.querySelector('#operation-interaction');
  const feedback = document.querySelector('#math-feedback');
  const scoreElement = document.querySelector('#score');
  const streakElement = document.querySelector('#streak');
  const accuracyElement = document.querySelector('#accuracy');
  const skipButton = document.querySelector('#skip-question');
  const applicationSwitcher = document.querySelector('#application-switcher');
  const bankSelector = document.querySelector('#question-bank');
  const applications = method.apps.map(([vibe, heading, context, prompt]) => ({ vibe, heading, context, prompt }));
  const requestedBank = params.get('bank');
  let activeBank = method.banks.includes(requestedBank) ? requestedBank : method.defaultBank;
  const promptFrames = [
    'Use the displayed values to work out the result.',
    'A new set of field measurements is ready. Calculate the output.',
    'Apply the operation shown below and enter the complete result.',
  ];
  let activeApplication = 0;
  let question;
  let round = 0;
  let score = 0;
  let streak = 0;
  let answered = 0;
  let locked = false;
  let advanceTimer;
  const wikiCache = new Map();
  let wikiRequest = 0;

  title.textContent = method.title + '.';
  document.title = `${method.title} | Mathematics Practice`;
  document.querySelector('#method-category').textContent = method.category;
  document.querySelector('#method-definition').textContent = `${method.description}  ${method.formula}`;
  document.querySelector('#footer-method').textContent = `${method.title} / exact integer practice`;
  document.querySelector('#operation-label').textContent = method.formula;

  window.MatrixQuestionBanks
    .filter((bank) => method.banks.includes(bank.id))
    .forEach((bank) => {
      const option = document.createElement('option');
      option.value = bank.id;
      option.textContent = bank.label;
      option.selected = bank.id === activeBank;
      bankSelector.append(option);
    });

  applications.forEach((application, index) => {
    const button = document.createElement('button');
    button.className = 'application-button';
    button.type = 'button';
    button.textContent = application.vibe;
    button.setAttribute('aria-pressed', String(index === activeApplication));
    button.addEventListener('click', () => selectApplication(index));
    applicationSwitcher.append(button);
  });

  function randomInteger(minimum, maximum) {
    return Math.floor(Math.random() * (maximum - minimum + 1)) + minimum;
  }

  function randomMatrix(rows, columns, minimum = -3, maximum = 3) {
    return Array.from({ length: rows }, () => (
      Array.from({ length: columns }, () => randomInteger(minimum, maximum))
    ));
  }

  function multiplyMatrices(left, right) {
    return left.map((row) => right[0].map((_, column) => (
      row.reduce((sum, value, index) => sum + value * right[index][column], 0)
    )));
  }

  function subtractMatrices(left, right) {
    return left.map((row, i) => row.map((value, j) => value - right[i][j]));
  }

  function addMatrices(left, right) {
    return left.map((row, i) => row.map((value, j) => value + right[i][j]));
  }

  function kron(left, right) {
    const result = Array.from({ length: left.length * right.length }, () => (
      Array(left[0].length * right[0].length).fill(0)
    ));
    left.forEach((row, i) => row.forEach((value, j) => {
      right.forEach((rightRow, k) => rightRow.forEach((rightValue, l) => {
        result[i * right.length + k][j * right[0].length + l] = value * rightValue;
      }));
    }));
    return result;
  }

  function formatMatrix(matrix) {
    return matrix.map((row) => `[ ${row.map((value) => String(value).padStart(3, ' ')).join(', ')} ]`).join('\n');
  }

  function randomVector(size, minimum = -3, maximum = 3) {
    return Array.from({ length: size }, () => randomInteger(minimum, maximum));
  }

  function matrixQuestion(label, matrices, answer) {
    return {
      display: `${matrices.map(([name, matrix]) => `${name} =\n${formatMatrix(matrix)}`).join('\n\n')}\n\n${label} = ?`,
      answer,
      kind: 'matrix',
    };
  }

  function generateQuestion() {
    let a;
    let b;
    let result;
    let label;
    switch (method.id) {
      case 'standard': {
        if (activeBank === 'matrix-vector') {
          a = randomMatrix(2, 2);
          b = randomVector(2).map((value) => [value]);
          return matrixQuestion('A × v', [['A', a], ['v', b]], multiplyMatrices(a, b));
        }
        if (activeBank === 'vector-matrix') {
          a = [randomVector(2)];
          b = randomMatrix(2, 2);
          return matrixQuestion('uᵀ × B', [['uᵀ', a], ['B', b]], multiplyMatrices(a, b));
        }
        a = randomMatrix(2, 2);
        b = randomMatrix(2, 2);
        return matrixQuestion('A × B', [['A', a], ['B', b]], multiplyMatrices(a, b));
      }
      case 'outer': {
        const u = randomVector(2);
        const v = randomVector(2);
        result = u.map((value) => v.map((entry) => value * entry));
        return matrixQuestion('uvᵀ', [[`u = [${u.join(', ')}]ᵀ`, u.map((value) => [value])], [`vᵀ = [${v.join(', ')}]`, [v]],], result);
      }
      case 'frobenius':
        a = randomMatrix(2, 2);
        b = randomMatrix(2, 2);
        result = a.reduce((sum, row, i) => sum + row.reduce((rowSum, value, j) => rowSum + value * b[i][j], 0), 0);
        return {
          display: `A =\n${formatMatrix(a)}\n\nB =\n${formatMatrix(b)}\n\n⟨A, B⟩F = ?`,
          answer: result,
          kind: 'scalar',
          inputs: { a, b },
        };
      case 'cross': {
        const u = randomVector(3);
        const v = randomVector(3);
        result = [
          u[1] * v[2] - u[2] * v[1],
          u[2] * v[0] - u[0] * v[2],
          u[0] * v[1] - u[1] * v[0],
        ];
        const skew = [[0, -u[2], u[1]], [u[2], 0, -u[0]], [-u[1], u[0], 0]];
        return matrixQuestion(`[u]×v`, [[`[u]× for u = [${u.join(', ')}]`, skew], [`v = [${v.join(', ')}]ᵀ`, v.map((value) => [value])],], [result]);
      }
      case 'hadamard':
        a = randomMatrix(2, 2);
        b = randomMatrix(2, 2);
        return matrixQuestion('A ⊙ B', [['A', a], ['B', b]], a.map((row, i) => row.map((value, j) => value * b[i][j])));
      case 'kronecker':
        a = randomMatrix(2, 2, -2, 2);
        b = randomMatrix(2, 2, -2, 2);
        return { ...matrixQuestion('A ⊗ B', [['A', a], ['B', b]], kron(a, b)), inputs: { a, b } };
      case 'khatri-rao': {
        a = randomMatrix(2, 2, -2, 2);
        b = randomMatrix(2, 2, -2, 2);
        const columns = [0, 1].map((column) => kron(a.map((row) => [row[column]]), b.map((row) => [row[column]])));
        result = Array.from({ length: 4 }, (_, row) => columns.map((column) => column[row][0]));
        return matrixQuestion('A ⊙ₖ B', [['A (matching columns)', a], ['B (matching columns)', b]], result);
      }
      case 'face-splitting':
        a = randomMatrix(2, 2, -2, 2);
        b = randomMatrix(2, 2, -2, 2);
        result = a.map((row, i) => [...row.flatMap((value) => b[i].map((entry) => value * entry))]);
        return matrixQuestion('A ⋉ B', [['A (matching rows)', a], ['B (matching rows)', b]], result);
      case 'tracy-singh': {
        const left = [randomVector(4, -2, 2)];
        const right = randomMatrix(2, 2, -2, 2);
        const output = Array.from({ length: 2 }, () => Array(8).fill(0));
        for (let blockRow = 0; blockRow < 2; blockRow += 1) {
          for (let blockColumn = 0; blockColumn < 2; blockColumn += 1) {
            const leftBlock = [left[0].slice(blockColumn * 2, blockColumn * 2 + 2)];
            const rightBlock = [right[blockRow]];
            const product = kron(leftBlock, rightBlock);
            output[blockRow].splice(blockColumn * 4, 4, ...product[0]);
          }
        }
        return matrixQuestion('A ⋈ B (A: 1×2 blocks; B: 2×1 blocks)', [['A', left], ['B', right]], output);
      }
      case 'kronecker-sum': {
        a = randomMatrix(2, 2, -2, 2);
        b = randomMatrix(2, 2, -2, 2);
        const identity = [[1, 0], [0, 1]];
        return matrixQuestion('A ⊕ B', [['A', a], ['B', b]], addMatrices(kron(a, identity), kron(identity, b)));
      }
      case 'commutator':
      case 'anticommutator':
      case 'jordan': {
        if (method.id === 'jordan') {
          const x = randomMatrix(2, 2, -2, 2).map((row) => row.map((value) => value * 2));
          const y = randomMatrix(2, 2, -2, 2).map((row) => row.map((value) => value * 2));
          a = [[x[0][0], x[0][1]], [x[0][1], x[1][1]]];
          b = [[y[0][0], y[0][1]], [y[0][1], y[1][1]]];
        } else {
          a = randomMatrix(2, 2, -2, 2);
          b = randomMatrix(2, 2, -2, 2);
        }
        const ab = multiplyMatrices(a, b);
        const ba = multiplyMatrices(b, a);
        if (method.id === 'commutator') {
          label = '[A, B]';
          result = subtractMatrices(ab, ba);
        } else {
          label = method.id === 'jordan' ? 'A ∘ B' : '{A, B}';
          result = addMatrices(ab, ba);
          if (method.id === 'jordan') result = result.map((row) => row.map((value) => value / 2));
        }
        return { ...matrixQuestion(label, [['A', a], ['B', b]], result), inputs: { a, b } };
      }
      case 'boolean':
        a = randomMatrix(2, 2, 0, 1);
        b = randomMatrix(2, 2, 0, 1);
        result = a.map((row) => b[0].map((_, j) => Number(row.some((value, k) => value === 1 && b[k][j] === 1))));
        return { ...matrixQuestion('A ⊙bool B (OR / AND)', [['A', a], ['B', b]], result), mode: 'boolean' };
      case 'min-plus':
      case 'max-plus':
      case 'max-min':
        a = randomMatrix(2, 2, 0, 9);
        b = randomMatrix(2, 2, 0, 9);
        result = a.map((row) => b[0].map((_, j) => {
          const candidates = row.map((value, k) => (
            method.id === 'max-min' ? Math.min(value, b[k][j]) : value + b[k][j]
          ));
          return method.id === 'min-plus' ? Math.min(...candidates) : Math.max(...candidates);
        }));
        label = method.id === 'min-plus' ? 'A ⊗min+ B (min / +)' : method.id === 'max-plus' ? 'A ⊗max+ B (max / +)' : 'A ⊗max-min B (max / min)';
        return matrixQuestion(label, [['A', a], ['B', b]], result);
      case 'modular': {
        const modulus = 7;
        a = randomMatrix(2, 2, 0, modulus - 1);
        b = randomMatrix(2, 2, 0, modulus - 1);
        result = multiplyMatrices(a, b).map((row) => row.map((value) => ((value % modulus) + modulus) % modulus));
        return {
          ...matrixQuestion(`A × B mod ${modulus}`, [['A', a], ['B', b]], result),
          display: `A =\n${formatMatrix(a)}\n\nB =\n${formatMatrix(b)}\n\nA × B mod ${modulus} = ?`,
        };
      }
      case 'convolution': {
        const input = randomMatrix(3, 3, 0, 5);
        const kernel = randomMatrix(2, 2, -2, 2);
        const flip = Math.random() < 0.5;
        const appliedKernel = flip ? kernel.slice().reverse().map((row) => row.slice().reverse()) : kernel;
        result = Array.from({ length: 2 }, (_, i) => Array.from({ length: 2 }, (_, j) => (
          appliedKernel.reduce((sum, row, r) => sum + row.reduce((rowSum, value, c) => rowSum + value * input[i + r][j + c], 0), 0)
        )));
        return {
          ...matrixQuestion(flip ? 'X * K (convolution; kernel flipped)' : 'X ⋆ K (cross-correlation; no flip)', [['X (input)', input], ['K (kernel)', kernel]], result),
          display: `${formatMatrix(input)}\nX (input)\n\n${formatMatrix(kernel)}\nK (kernel)\n\n${flip ? 'X * K (convolution; kernel flipped)' : 'X ⋆ K (cross-correlation; no flip)'} = ?`,
          inputs: { input, appliedKernel },
        };
      }
      case 'circulant': {
        const firstRow = randomVector(3, -2, 2);
        const vector = randomVector(3, -2, 2);
        const circulant = firstRow.map((_, row) => firstRow.map((__, column) => firstRow[(column - row + firstRow.length) % firstRow.length]));
        result = multiplyMatrices(circulant, vector.map((value) => [value]));
        return matrixQuestion('C × x', [['C (circulant)', circulant], [`x = [${vector.join(', ')}]ᵀ`, vector.map((value) => [value])],], result);
      }
      case 'tensor': {
        const tensorX = Array.from({ length: 2 }, () => randomMatrix(2, 2, -2, 2));
        const tensorY = Array.from({ length: 2 }, () => randomMatrix(2, 2, -2, 2));
        result = Array.from({ length: 2 }, (_, i) => Array.from({ length: 2 }, (_, j) => {
          let sum = 0;
          for (let k = 0; k < 2; k += 1) {
            for (let l = 0; l < 2; l += 1) sum += tensorX[i][k][l] * tensorY[l][k][j];
          }
          return sum;
        }));
        const formatTensor = (tensor) => tensor.map((layer, index) => `layer ${index}:\n${formatMatrix(layer)}`).join('\n');
        return {
          display: `X (indices i,k,l) =\n${formatTensor(tensorX)}\n\nY (indices l,k,j) =\n${formatTensor(tensorY)}\n\neinsum("ikl,lkj->ij", X, Y) = ?`,
          answer: result,
          kind: 'matrix',
        };
      }
      default:
        throw new Error(`No question generator exists for matrix method "${method.id}".`);
    }
  }

  function sameMatrix(first, second) {
    return first.length === second.length
      && first.every((row, i) => row.length === second[i].length
        && row.every((value, j) => value === second[i][j]));
  }

  function makeButton(text, className = 'operation-tool') {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = className;
    button.textContent = text;
    return button;
  }

  function addMatrixAnswerGrid(matrix, booleanMode = false) {
    answerInputs.replaceChildren();
    const grid = document.createElement('div');
    grid.className = 'answer-grid';
    grid.style.setProperty('--answer-columns', String(matrix[0].length));
    grid.style.setProperty('--answer-min-width', `${matrix[0].length * 49}px`);
    grid.setAttribute('role', 'group');
    grid.setAttribute('aria-label', 'Result matrix');

    matrix.forEach((row, rowIndex) => {
      row.forEach((value, columnIndex) => {
        const label = document.createElement('label');
        label.className = 'answer-cell-label';
        const coordinate = `row ${rowIndex + 1}, column ${columnIndex + 1}`;
        if (booleanMode) {
          const button = makeButton('0', 'boolean-cell');
          button.dataset.value = '0';
          button.setAttribute('aria-label', `${coordinate}: false`);
          button.setAttribute('aria-pressed', 'false');
          button.addEventListener('click', () => {
            const next = button.dataset.value === '0' ? '1' : '0';
            button.dataset.value = next;
            button.textContent = next;
            button.setAttribute('aria-label', `${coordinate}: ${next === '1' ? 'true' : 'false'}`);
            button.setAttribute('aria-pressed', String(next === '1'));
          });
          label.append(button);
        } else {
          label.append(document.createTextNode(`c${rowIndex + 1}${columnIndex + 1}`));
          const input = document.createElement('input');
          input.type = 'number';
          input.step = '1';
          input.required = true;
          input.inputMode = 'numeric';
          input.setAttribute('aria-label', coordinate);
          label.append(input);
        }
        grid.append(label);
      });
    });
    answerInputs.append(grid);
  }

  function renderOperationInteraction() {
    interaction.replaceChildren();
    const instruction = document.querySelector('#answer-instruction');
    const instructions = {
      standard: 'Calculate each row–column pairing, then enter the result matrix.',
      outer: 'Pair every entry of u with every entry of v; fill the resulting rank-one matrix.',
      frobenius: 'Select matching entry pairs to accumulate their products, then enter the scalar total.',
      cross: 'Use the skew-symmetric operator on v, then enter the three components of the cross product.',
      hadamard: 'Multiply entries at matching positions; enter each output cell independently.',
      kronecker: 'Choose an entry of A to preview its scaled B block, then fill the expanded matrix.',
      'khatri-rao': 'Combine matching columns with a Kronecker product and enter the expanded columns.',
      'face-splitting': 'Combine matching rows with a Kronecker product and enter the expanded rows.',
      'tracy-singh': 'Compute each pair of blocks and place the products in their block positions.',
      'kronecker-sum': 'Add the two identity-expanded operators and enter all output cells.',
      commutator: 'Inspect the forward and reversed products, then enter AB − BA.',
      anticommutator: 'Inspect both product orders, then enter their sum AB + BA.',
      jordan: 'Inspect both product orders, average their sum, then enter the symmetric result.',
      boolean: 'Toggle each output cell to false (0) or true (1) after checking the possible paths.',
      'min-plus': 'For each cell, add along each intermediate route and keep the minimum.',
      'max-plus': 'For each cell, add along each intermediate route and keep the maximum.',
      'max-min': 'For each route take its weaker link, then keep the strongest bottleneck.',
      modular: 'Multiply and add as usual, then reduce each result entry modulo 7.',
      convolution: 'Select each valid window to inspect its local kernel response, then fill the output map.',
      circulant: 'Apply the cyclic shifts in the structured matrix to the input vector.',
      tensor: 'Multiply matching indexed tensor entries and sum over the shared indices.',
    };
    instruction.textContent = instructions[method.id] ?? 'Compute the operation and enter its result.';

    if (method.id === 'frobenius' && question.inputs) {
      const { a, b } = question.inputs;
      const builder = document.createElement('div');
      builder.className = 'pair-builder';
      const total = document.createElement('p');
      total.className = 'pair-total';
      total.textContent = 'Accumulated total: 0';
      let sum = 0;
      a.forEach((row, i) => row.forEach((value, j) => {
        const product = value * b[i][j];
        const button = makeButton('', 'pair-cell');
        button.setAttribute('aria-pressed', 'false');
        const term = document.createElement('span');
        term.textContent = `A${i + 1}${j + 1} × B${i + 1}${j + 1}`;
        const values = document.createElement('strong');
        values.textContent = `${value} × ${b[i][j]} = ${product}`;
        button.append(term, values);
        button.addEventListener('click', () => {
          const selected = button.getAttribute('aria-pressed') === 'true';
          button.setAttribute('aria-pressed', String(!selected));
          sum += selected ? -product : product;
          total.textContent = `Accumulated total: ${sum}`;
        });
        builder.append(button);
      }));
      interaction.append(builder, total);
    }

    if (['commutator', 'anticommutator', 'jordan'].includes(method.id) && question.inputs) {
      const { a, b } = question.inputs;
      const products = document.createElement('div');
      products.className = 'operation-tools';
      const preview = document.createElement('pre');
      preview.className = 'operation-preview';
      const forward = makeButton('Inspect AB');
      const reverse = makeButton('Inspect BA');
      forward.addEventListener('click', () => {
        preview.textContent = `AB =\n${formatMatrix(multiplyMatrices(a, b))}`;
      });
      reverse.addEventListener('click', () => {
        preview.textContent = `BA =\n${formatMatrix(multiplyMatrices(b, a))}`;
      });
      products.append(forward, reverse);
      interaction.append(products, preview);
    }

    if (method.id === 'kronecker' && question.inputs) {
      const { a, b } = question.inputs;
      const buttons = document.createElement('div');
      buttons.className = 'operation-tools';
      const preview = document.createElement('pre');
      preview.className = 'operation-preview';
      a.forEach((row, i) => row.forEach((value, j) => {
        const button = makeButton(`A${i + 1}${j + 1} = ${value}`);
        button.addEventListener('click', () => {
          preview.textContent = `A${i + 1}${j + 1} × B =\n${formatMatrix(b.map((bRow) => bRow.map((entry) => value * entry)))}`;
        });
        buttons.append(button);
      }));
      interaction.append(buttons, preview);
    }

    if (method.id === 'convolution' && question.inputs) {
      const { input, appliedKernel } = question.inputs;
      const buttons = document.createElement('div');
      buttons.className = 'operation-tools';
      const preview = document.createElement('pre');
      preview.className = 'operation-preview';
      for (let i = 0; i < input.length - appliedKernel.length + 1; i += 1) {
        for (let j = 0; j < input[0].length - appliedKernel[0].length + 1; j += 1) {
          const row = i;
          const column = j;
          const button = makeButton(`Window ${row + 1},${column + 1}`);
          button.addEventListener('click', () => {
            let sum = 0;
            for (let r = 0; r < appliedKernel.length; r += 1) {
              for (let c = 0; c < appliedKernel[0].length; c += 1) {
                sum += input[row + r][column + c] * appliedKernel[r][c];
              }
            }
            preview.textContent = `Input window at (${row + 1}, ${column + 1}) ⋅ kernel = ${sum}`;
          });
          buttons.append(button);
        }
      }
      interaction.append(buttons, preview);
    }
  }

  function playSound(element) {
    if (!document.querySelector('#sound-toggle').checked) return;
    element.currentTime = 0;
    element.play().catch((error) => console.warn('Matrix practice sound could not be played.', error));
  }

  async function loadReferences(application) {
    const requestId = ++wikiRequest;
    const wikiHeading = document.querySelector('#wiki-heading');
    const wikiTopic = document.querySelector('#wiki-topic');
    const wikiOverview = document.querySelector('#wiki-overview');
    const wikiExtract = document.querySelector('#wiki-extract');
    const wikiStatus = document.querySelector('#wiki-status');
    const articleLink = document.querySelector('#wiki-article-link');
    const photos = document.querySelector('#wiki-photos');
    const commonsLink = document.querySelector('#commons-search');
    const term = `${application.heading} ${application.vibe}`;
    wikiHeading.textContent = `${application.vibe} field notes`;
    wikiTopic.textContent = application.heading;
    wikiOverview.textContent = application.context;
    wikiExtract.textContent = 'Loading sourced references…';
    wikiStatus.textContent = 'Loading article and photo references…';
    articleLink.hidden = true;
    photos.hidden = true;
    photos.replaceChildren();

    const mediaSearch = new URL('https://commons.wikimedia.org/w/index.php');
    mediaSearch.search = new URLSearchParams({ search: term, title: 'Special:MediaSearch', type: 'image' }).toString();
    commonsLink.href = mediaSearch.href;

    let data = wikiCache.get(term);
    if (!data) {
      const wikiParams = new URLSearchParams({
        action: 'query',
        generator: 'search',
        gsrsearch: `${application.vibe} ${method.title}`,
        gsrnamespace: '0',
        gsrlimit: '1',
        prop: 'extracts|info',
        inprop: 'url',
        exintro: '1',
        explaintext: '1',
        format: 'json',
        origin: '*',
      });
      const commonsParams = new URLSearchParams({
        action: 'query',
        generator: 'search',
        gsrsearch: `${application.heading.split(/\s+/).slice(0, 3).join(' ')} filetype:bitmap`,
        gsrnamespace: '6',
        gsrlimit: '3',
        prop: 'imageinfo',
        iiprop: 'url|extmetadata',
        iiurlwidth: '640',
        format: 'json',
        origin: '*',
      });
      const fetchJson = async (url) => {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`Reference service returned HTTP ${response.status}.`);
        return response.json();
      };
      const references = await Promise.all([
        fetchJson(`https://en.wikipedia.org/w/api.php?${wikiParams}`).then((result) => ({ result }), (error) => ({ error })),
        fetchJson(`https://commons.wikimedia.org/w/api.php?${commonsParams}`).then((result) => ({ result }), (error) => ({ error })),
      ]);
      const pages = references[0].result?.query?.pages;
      const article = pages ? Object.values(pages)[0] : null;
      const files = references[1].result?.query?.pages;
      data = {
        article,
        articleError: references[0].error,
        images: files ? Object.values(files).map((file) => file.imageinfo?.[0]).filter((image) => image?.thumburl) : [],
        imageError: references[1].error,
      };
      if (!data.articleError && !data.imageError) wikiCache.set(term, data);
    }

    if (requestId !== wikiRequest) return;
    if (data.article?.extract) wikiExtract.textContent = data.article.extract;
    else if (data.articleError) wikiExtract.textContent = `Wikipedia reference unavailable: ${data.articleError.message}`;
    else wikiExtract.textContent = 'No matching Wikipedia article summary was found. The application context above is still available.';
    if (data.article?.fullurl) {
      articleLink.href = data.article.fullurl;
      articleLink.hidden = false;
    }

    data.images.forEach((imageInfo) => {
      const figure = document.createElement('figure');
      figure.className = 'wiki-photo';
      const imageLink = document.createElement('a');
      imageLink.target = '_blank';
      imageLink.rel = 'noopener noreferrer';
      imageLink.href = imageInfo.descriptionurl ?? imageInfo.url;
      const image = document.createElement('img');
      image.loading = 'lazy';
      image.src = imageInfo.thumburl;
      image.alt = `Photo reference: ${imageInfo.extmetadata?.ObjectName?.value ?? imageInfo.canonicaltitle ?? application.heading}`;
      imageLink.append(image);
      const caption = document.createElement('figcaption');
      const metadataText = (key) => {
        const raw = imageInfo.extmetadata?.[key]?.value;
        if (!raw) return '';
        return new DOMParser().parseFromString(raw, 'text/html').body.textContent.trim();
      };
      const artist = metadataText('Artist');
      const license = metadataText('LicenseShortName');
      caption.textContent = [artist && `Credit: ${artist}`, license && `License: ${license}`, 'Wikimedia Commons'].filter(Boolean).join(' · ');
      figure.append(imageLink, caption);
      photos.append(figure);
    });
    photos.hidden = data.images.length === 0;
    const statuses = [];
    if (data.articleError) statuses.push('Wikipedia unavailable');
    else if (!data.article?.extract) statuses.push('no article match');
    if (data.imageError) statuses.push('Wikimedia Commons unavailable');
    else if (!data.images.length) statuses.push('no photo match');
    wikiStatus.textContent = statuses.length ? statuses.join(' · ') : `References loaded · ${data.images.length} photo${data.images.length === 1 ? '' : 's'} credited below`;
    if (statuses.length) {
      wikiExtract.textContent += ` ${statuses.join('; ')}.`;
    }
  }

  function selectApplication(index) {
    activeApplication = index;
    const application = applications[index];
    document.body.dataset.vibe = ['observatory', 'studio', 'field'][index];
    document.querySelectorAll('.application-button').forEach((button, buttonIndex) => {
      button.setAttribute('aria-pressed', String(buttonIndex === index));
    });
    document.querySelector('#application-kicker').textContent = application.vibe;
    document.querySelector('#application-title').textContent = application.heading;
    document.querySelector('#application-context').textContent = application.context;
    document.querySelector('#application-action').textContent = application.prompt;
    loadReferences(application);
    renderQuestion();
  }

  function updateStats() {
    scoreElement.textContent = String(score);
    streakElement.textContent = String(streak);
    accuracyElement.textContent = `${answered ? Math.round((score / answered) * 100) : 0}%`;
  }

  function renderQuestion() {
    window.clearTimeout(advanceTimer);
    question = generateQuestion();
    round += 1;
    questionElement.textContent = `${promptFrames[randomInteger(0, promptFrames.length - 1)]}\n\n${question.display}`;
    document.querySelector('#question-context').textContent = applications[activeApplication].prompt;
    document.querySelector('#round-label').textContent = `round ${String(round).padStart(2, '0')}`;
    if (question.kind === 'scalar') {
      answerInputs.replaceChildren();
      const wrapper = document.createElement('label');
      wrapper.className = 'answer-scalar';
      wrapper.append(document.createTextNode('Scalar result'));
      const input = document.createElement('input');
      input.type = 'number';
      input.step = '1';
      input.required = true;
      input.inputMode = 'numeric';
      input.setAttribute('aria-label', 'Scalar result');
      wrapper.append(input);
      answerInputs.append(wrapper);
    } else {
      addMatrixAnswerGrid(question.answer, question.mode === 'boolean');
    }
    renderOperationInteraction();
    feedback.textContent = '';
    feedback.className = 'math-feedback';
    locked = false;
  }

  bankSelector.addEventListener('change', () => {
    activeBank = bankSelector.value;
    params.set('bank', activeBank);
    const newUrl = new URL(window.location.href);
    newUrl.searchParams.set('bank', activeBank);
    window.history.replaceState(null, '', newUrl);
    renderQuestion();
  });

  answerForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (locked) return;
    answered += 1;
    let submitted;
    if (question.kind === 'scalar') {
      const value = answerInputs.querySelector('input').value;
      submitted = /^[+-]?\d+$/.test(value.trim()) ? Number(value) : null;
    } else if (question.mode === 'boolean') {
      const cells = [...answerInputs.querySelectorAll('.boolean-cell')];
      submitted = question.answer.map((row, rowIndex) => (
        row.map((_, columnIndex) => Number(cells[rowIndex * row.length + columnIndex].dataset.value))
      ));
    } else {
      const cells = [...answerInputs.querySelectorAll('.answer-grid input')];
      submitted = question.answer.map((row, rowIndex) => (
        row.map((_, columnIndex) => Number(cells[rowIndex * row.length + columnIndex].value))
      ));
    }
    const correct = question.kind === 'scalar'
      ? submitted === question.answer
      : submitted !== null && sameMatrix(submitted, question.answer);
    if (correct) {
      score += 1;
      streak += 1;
      locked = true;
      feedback.textContent = 'Correct — the operation is applied in the right structure.';
      feedback.className = 'math-feedback good';
      playSound(document.querySelector('#correct-sound'));
      advanceTimer = window.setTimeout(renderQuestion, 900);
    } else {
      streak = 0;
      feedback.textContent = `Not quite. The result is:\n${question.kind === 'scalar' ? question.answer : formatMatrix(question.answer)}`;
      feedback.className = 'math-feedback bad';
      playSound(document.querySelector('#incorrect-sound'));
    }
    updateStats();
  });

  skipButton.addEventListener('click', renderQuestion);
  document.addEventListener('keydown', (event) => {
    if (!event.repeat && event.key.toLowerCase() === 'q'
      && !(event.target instanceof HTMLInputElement)
      && !(event.target instanceof HTMLTextAreaElement)
      && !(event.target instanceof HTMLSelectElement)) renderQuestion();
  });
  selectApplication(activeApplication);
})();
