export function attachCheckboxMechanic({
  checkboxes,
  groups,
  isSelectable,
  isGroupEnabled,
  prepareLeaf,
  prepareGroup,
  hasSelection,
  onSelectionChange,
  onInvalidSelection,
}) {
  const leafCheckboxes = [...checkboxes];
  const groupCheckboxes = groups.map(({ checkbox, leaves }) => ({ checkbox, leaves: [...leaves] }));
  const checkedBeforeClick = new Map(leafCheckboxes.map((checkbox) => [checkbox, checkbox.checked]));

  function refresh() {
    leafCheckboxes.forEach((checkbox) => checkedBeforeClick.set(checkbox, checkbox.checked));
    groupCheckboxes.forEach(({ checkbox, leaves }) => {
      const selectableLeaves = leaves.filter(isSelectable);
      const selectedCount = selectableLeaves.filter((leaf) => leaf.checked).length;
      checkbox.disabled = selectableLeaves.length === 0 && !isGroupEnabled();
      const wholeGroupSelected = leaves.length > 0 &&
        leaves.every((leaf) => isSelectable(leaf) && leaf.checked);
      checkbox.checked = wholeGroupSelected;
      checkbox.indeterminate = selectedCount > 0 && !wholeGroupSelected;
    });
  }

  leafCheckboxes.forEach((checkbox) => {
    let shiftClick = false;
    checkbox.addEventListener('click', (event) => {
      shiftClick = event.shiftKey;
      if (prepareLeaf(checkbox, checkedBeforeClick.get(checkbox), event)) return;
      event.preventDefault();
      shiftClick = false;
    });
    checkbox.addEventListener('change', () => {
      if (!isSelectable(checkbox)) {
        checkbox.checked = false;
        refresh();
        onSelectionChange();
        return;
      }
      if (shiftClick) {
        shiftClick = false;
        leafCheckboxes.forEach((option) => {
          option.checked = option === checkbox && isSelectable(option);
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
      const selectableLeaves = leaves.filter(isSelectable);
      const allSelectableSelected = selectableLeaves.length > 0 &&
        selectableLeaves.every((leaf) => leaf.checked);
      const selectGroup = shiftClick || (isGroupEnabled() && leaves.some((leaf) => !isSelectable(leaf))) ||
        !allSelectableSelected;
      if (selectGroup) prepareGroup(leaves, true);
      if (shiftClick) {
        shiftClick = false;
        leafCheckboxes.forEach((option) => {
          option.checked = leaves.includes(option) && isSelectable(option);
        });
      } else {
        selectableLeaves.forEach((leaf) => {
          leaf.checked = selectGroup;
        });
        if (!hasSelection()) {
          selectableLeaves.forEach((leaf) => {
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
