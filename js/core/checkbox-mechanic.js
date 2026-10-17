export function attachCheckboxMechanic({
  checkboxes,
  groups,
  hasSelection,
  onSelectionChange,
  onInvalidSelection,
}) {
  const leafCheckboxes = [...checkboxes];
  const groupCheckboxes = groups.map(({ checkbox, leaves }) => ({ checkbox, leaves: [...leaves] }));

  function refresh() {
    groupCheckboxes.forEach(({ checkbox, leaves }) => {
      const selectedCount = leaves.filter((leaf) => leaf.checked).length;
      checkbox.checked = leaves.length > 0 && selectedCount === leaves.length;
      checkbox.indeterminate = selectedCount > 0 && selectedCount < leaves.length;
    });
  }

  leafCheckboxes.forEach((checkbox) => {
    let shiftClick = false;
    checkbox.addEventListener('click', (event) => {
      shiftClick = event.shiftKey;
    });
    checkbox.addEventListener('change', () => {
      if (shiftClick) {
        shiftClick = false;
        leafCheckboxes.forEach((option) => {
          option.checked = option === checkbox;
        });
      } else if (!hasSelection()) {
        checkbox.checked = true;
        refresh();
        onInvalidSelection();
        return;
      }
      refresh();
      onSelectionChange();
    });
  });

  groupCheckboxes.forEach(({ checkbox, leaves }) => {
    let shiftClick = false;
    checkbox.addEventListener('click', (event) => {
      shiftClick = event.shiftKey;
    });
    checkbox.addEventListener('change', () => {
      if (shiftClick) {
        shiftClick = false;
        leafCheckboxes.forEach((option) => {
          option.checked = leaves.includes(option);
        });
      } else {
        leaves.forEach((leaf) => {
          leaf.checked = checkbox.checked;
        });
        if (!hasSelection()) {
          leaves.forEach((leaf) => {
            leaf.checked = true;
          });
          onInvalidSelection();
        }
      }
      refresh();
      onSelectionChange();
    });
  });

  refresh();
  return { refresh };
}
