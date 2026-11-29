(() => {
  const bankContainer = document.querySelector('#randomizer-banks');
  const feedback = document.querySelector('#randomizer-feedback');
  const launchButton = document.querySelector('#random-question');

  window.MatrixQuestionBanks.forEach((bank) => {
    const label = document.createElement('label');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.value = bank.id;
    checkbox.checked = true;
    label.append(checkbox, document.createTextNode(bank.label));
    bankContainer.append(label);
  });

  launchButton.addEventListener('click', () => {
    const selectedBanks = [...bankContainer.querySelectorAll('input:checked')].map((checkbox) => checkbox.value);
    if (!selectedBanks.length) {
      feedback.textContent = 'Select at least one question bank.';
      return;
    }

    const bank = selectedBanks[Math.floor(Math.random() * selectedBanks.length)];
    const methods = window.MatrixMethods.filter((method) => method.banks.includes(bank));
    if (!methods.length) {
      throw new Error(`Selected question bank "${bank}" contains no methods.`);
    }
    const method = methods[Math.floor(Math.random() * methods.length)];
    window.location.href = `method.html?method=${encodeURIComponent(method.id)}&bank=${encodeURIComponent(bank)}`;
  });
})();
