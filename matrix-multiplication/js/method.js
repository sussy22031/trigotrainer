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
  const answerEntry = document.querySelector('#answer-entry');
  const feedback = document.querySelector('#math-feedback');
  const scoreElement = document.querySelector('#score');
  const streakElement = document.querySelector('#streak');
  const accuracyElement = document.querySelector('#accuracy');
  const skipButton = document.querySelector('#skip-question');
  const applicationSwitcher = document.querySelector('#application-switcher');
  const applications = method.apps.map(([vibe, heading, context, prompt]) => ({ vibe, heading, context, prompt }));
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

  title.textContent = method.title + '.';
  document.title = `${method.title} | Mathematics Practice`;
  document.querySelector('#method-category').textContent = method.category;
  document.querySelector('#method-definition').textContent = `${method.description}  ${method.formula}`;
  document.querySelector('#footer-method').textContent = `${method.title} / exact integer practice`;
  document.querySelector('#operation-label').textContent = method.formula;
  document.querySelector('#answer-label').textContent = 'Your result; enter matrix rows separated by semicolons and entries by commas';
  answerEntry.placeholder = 'e.g. 1, 2; 3, 4';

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
      case 'standard':
        a = randomMatrix(2, 2);
        b = randomMatrix(2, 2);
        return matrixQuestion('A × B', [['A', a], ['B', b]], multiplyMatrices(a, b));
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
        return { display: `A =\n${formatMatrix(a)}\n\nB =\n${formatMatrix(b)}\n\n⟨A, B⟩F = ?`, answer: result, kind: 'scalar' };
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
        return matrixQuestion('A ⊗ B', [['A', a], ['B', b]], kron(a, b));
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
        return matrixQuestion(label, [['A', a], ['B', b]], result);
      }
      case 'boolean':
        a = randomMatrix(2, 2, 0, 1);
        b = randomMatrix(2, 2, 0, 1);
        result = a.map((row) => b[0].map((_, j) => Number(row.some((value, k) => value === 1 && b[k][j] === 1))));
        return matrixQuestion('A ⊙bool B (OR / AND)', [['A', a], ['B', b]], result);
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

  function parseMatrix(value) {
    const rows = value.trim().split(/[;\n]+/).map((row) => row.trim());
    if (!rows.length || rows.some((row) => !row)) return null;
    const matrix = rows.map((row) => {
      const entries = row.split(/[,\s]+/).filter(Boolean);
      if (!entries.length || entries.some((entry) => !/^[+-]?\d+$/.test(entry))) return null;
      return entries.map(Number);
    });
    if (matrix.some((row) => row === null)) return null;
    const columns = matrix[0].length;
    if (matrix.some((row) => row.length !== columns)) return null;
    return matrix;
  }

  function sameMatrix(first, second) {
    return first.length === second.length
      && first.every((row, i) => row.length === second[i].length
        && row.every((value, j) => value === second[i][j]));
  }

  function playSound(element) {
    if (!document.querySelector('#sound-toggle').checked) return;
    element.currentTime = 0;
    element.play().catch((error) => console.warn('Matrix practice sound could not be played.', error));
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
    answerEntry.value = '';
    feedback.textContent = '';
    feedback.className = 'math-feedback';
    locked = false;
  }

  answerForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (locked) return;
    answered += 1;
    const submitted = question.kind === 'scalar'
      ? (/^[+-]?\d+$/.test(answerEntry.value.trim()) ? Number(answerEntry.value.trim()) : null)
      : parseMatrix(answerEntry.value);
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
