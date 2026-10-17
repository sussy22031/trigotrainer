const SCALAR_STORAGE_KEY = 'userMaxScalar';
const OVERRIDES_STORAGE_KEY = 'unlockedOverrides';

export class UnlockController {
  constructor(checkboxes, taxonomy) {
    this.checkboxes = [...checkboxes];
    this.scalarById = new Map();
    taxonomy.forEach(({ subgroups }) => {
      subgroups.forEach(({ leaves }) => {
        leaves.forEach(({ id, scalar }) => this.scalarById.set(id, scalar));
      });
    });
    this.leafIds = new Set(this.scalarById.keys());

    const storedScalar = localStorage.getItem(SCALAR_STORAGE_KEY);
    this.userMaxScalar = storedScalar === null ? 0 : Number(storedScalar);
    if (!Number.isFinite(this.userMaxScalar) || this.userMaxScalar < 0 || this.userMaxScalar > 10) {
      throw new Error(`Invalid ${SCALAR_STORAGE_KEY} value in local storage.`);
    }

    const storedOverrides = localStorage.getItem(OVERRIDES_STORAGE_KEY);
    this.unlockedOverrides = storedOverrides === null ? [] : JSON.parse(storedOverrides);
    if (!Array.isArray(this.unlockedOverrides) ||
      this.unlockedOverrides.some((id) => typeof id !== 'string' || !this.leafIds.has(id))) {
      throw new Error(`Invalid ${OVERRIDES_STORAGE_KEY} value in local storage.`);
    }
    this.unlockMode = false;
    this.highestScalarStreak = 0;
    this.apply();
  }

  scalarFor(leafId) {
    const scalar = this.scalarById.get(leafId);
    if (scalar === undefined) throw new Error(`Practice set "${leafId}" has no learning scalar.`);
    return scalar;
  }

  isUnlocked(leafId) {
    return this.scalarFor(leafId) <= this.userMaxScalar || this.unlockedOverrides.includes(leafId);
  }

  setUnlockMode(enabled) {
    this.unlockMode = enabled;
    this.apply();
  }

  unlock(leafId) {
    return this.unlockMany([leafId]).length > 0;
  }

  unlockMany(leafIds) {
    leafIds.forEach((leafId) => {
      if (!this.leafIds.has(leafId)) throw new Error(`Unknown practice set "${leafId}".`);
    });
    const newlyUnlocked = leafIds.filter((leafId) =>
      !this.isUnlocked(leafId) && !this.unlockedOverrides.includes(leafId));
    if (newlyUnlocked.length === 0) return [];
    this.unlockedOverrides.push(...newlyUnlocked);
    this.persistOverrides();
    this.apply();
    return newlyUnlocked;
  }

  lockOverride(leafId) {
    if (!this.leafIds.has(leafId)) throw new Error(`Unknown practice set "${leafId}".`);
    if (this.scalarFor(leafId) <= this.userMaxScalar || !this.unlockedOverrides.includes(leafId)) {
      return false;
    }
    this.unlockedOverrides = this.unlockedOverrides.filter((id) => id !== leafId);
    this.persistOverrides();
    this.apply();
    return true;
  }

  recordCorrect(leafId) {
    const scalar = this.scalarFor(leafId);
    const selectedScalars = this.checkboxes
      .filter((checkbox) => checkbox.checked && this.isUnlocked(checkbox.value))
      .map((checkbox) => this.scalarFor(checkbox.value));
    const highestActiveScalar = Math.max(...selectedScalars);
    if (scalar !== highestActiveScalar || scalar < this.userMaxScalar) {
      this.highestScalarStreak = 0;
      return null;
    }

    this.highestScalarStreak += 1;
    if (this.highestScalarStreak < 3) return null;

    const progressionBase = Math.max(this.userMaxScalar, highestActiveScalar);
    const nextScalar = [...new Set(this.scalarById.values())]
      .sort((first, second) => first - second)
      .find((candidate) => candidate > progressionBase);
    this.highestScalarStreak = 0;
    if (nextScalar === undefined) return null;

    this.userMaxScalar = nextScalar;
    this.persistScalar();
    this.apply();
    return this.checkboxes.find((checkbox) => this.scalarFor(checkbox.value) === nextScalar)?.value ?? null;
  }

  recordIncorrect() {
    this.highestScalarStreak = 0;
  }

  apply() {
    this.checkboxes.forEach((checkbox) => {
      const scalar = this.scalarFor(checkbox.value);
      const locked = !this.isUnlocked(checkbox.value);
      const label = checkbox.closest('label');
      checkbox.dataset.scalar = scalar.toFixed(1);
      checkbox.setAttribute('aria-disabled', String(locked && !this.unlockMode));
      checkbox.classList.toggle('is-locked', locked);
      label.classList.toggle('is-locked', locked);
      label.classList.toggle('next-unlock-target', false);
      label.removeAttribute('title');
    });

    const nextScalar = [...new Set(this.scalarById.values())]
      .filter((scalar) => scalar > this.userMaxScalar)
      .sort((first, second) => first - second)[0];
    if (nextScalar === undefined) return;
    const target = this.checkboxes.find((checkbox) =>
      this.scalarFor(checkbox.value) === nextScalar && !this.isUnlocked(checkbox.value));
    if (target) {
      const label = target.closest('label');
      label.classList.add('next-unlock-target');
      label.title = `Next learning target · scalar ${nextScalar.toFixed(1)}`;
    }
  }

  persistScalar() {
    localStorage.setItem(SCALAR_STORAGE_KEY, String(this.userMaxScalar));
  }

  persistOverrides() {
    localStorage.setItem(OVERRIDES_STORAGE_KEY, JSON.stringify(this.unlockedOverrides));
  }
}
