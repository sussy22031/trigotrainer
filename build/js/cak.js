const SUPER_DIGITS = '⁰¹²³⁴⁵⁶⁷⁸⁹';

function gcd(a, b) {
  let left = a < 0n ? -a : a;
  let right = b < 0n ? -b : b;
  while (right !== 0n) [left, right] = [right, left % right];
  return left || 1n;
}

function rational(numerator, denominator = 1n) {
  if (denominator === 0n) throw new Error('Cannot divide by zero.');
  if (denominator < 0n) {
    numerator = -numerator;
    denominator = -denominator;
  }
  const divisor = gcd(numerator, denominator);
  return { numerator: numerator / divisor, denominator: denominator / divisor };
}

function add(first, second) {
  return rational(
    first.numerator * second.denominator + second.numerator * first.denominator,
    first.denominator * second.denominator,
  );
}

function multiply(first, second) {
  return rational(first.numerator * second.numerator, first.denominator * second.denominator);
}

function rationalPower(value, exponent) {
  return rational(
    value.numerator ** BigInt(exponent),
    value.denominator ** BigInt(exponent),
  );
}

function toRational(value) {
  const text = String(value);
  const match = text.match(/^([+-]?)(\d+)(?:\.(\d+))?$/);
  if (!match) throw new Error(`Invalid Cak coefficient: ${text}`);
  const places = match[3]?.length ?? 0;
  const denominator = 10n ** BigInt(places);
  const sign = match[1] === '-' ? -1n : 1n;
  const whole = BigInt(match[2]);
  const decimal = BigInt(match[3] ?? '0');
  return rational(sign * (whole * denominator + decimal), denominator);
}

function formatRational(value) {
  return value.denominator === 1n
    ? String(value.numerator)
    : `${value.numerator}/${value.denominator}`;
}

function formatPower(exponent) {
  if (exponent === 0 || exponent === 1) return '';
  if (exponent < 0 && -exponent < SUPER_DIGITS.length) return `⁻${SUPER_DIGITS[-exponent]}`;
  if (exponent >= 0 && exponent < SUPER_DIGITS.length) return SUPER_DIGITS[exponent];
  return `^${exponent < 0 ? `−${-exponent}` : exponent}`;
}

function formatTerm(coefficient, exponent, includeSign = false) {
  if (coefficient === 0) return includeSign ? '+ 0' : '0';
  const magnitude = Math.abs(coefficient);
  const sign = coefficient < 0 ? '−' : '+';
  const variable = exponent === 0 ? '' : `x${formatPower(exponent)}`;
  const numeric = magnitude === 1 && variable ? '' : String(magnitude);
  return `${includeSign ? `${sign} ` : coefficient < 0 ? '−' : ''}${numeric}${variable}`;
}

export function readIntegerRange(minimumInput, maximumInput, label, minimumAllowed = -1000) {
  if (!minimumInput.value.trim() || !maximumInput.value.trim()
    || !minimumInput.validity.valid || !maximumInput.validity.valid) {
    throw new Error(`${label} values must be whole numbers from ${minimumAllowed} to 1000.`);
  }
  const minimum = Number(minimumInput.value);
  const maximum = Number(maximumInput.value);
  if (!Number.isInteger(minimum) || !Number.isInteger(maximum)
    || minimum < minimumAllowed || maximum > 1000 || minimum > maximum) {
    throw new Error(`${label} values must be whole numbers from ${minimumAllowed} to 1000, with minimum no greater than maximum.`);
  }
  return { minimum, maximum };
}

function randomInteger(range, random) {
  return Math.floor(random() * (range.maximum - range.minimum + 1)) + range.minimum;
}

function randomCoefficient(range, allowDecimal, random) {
  if (!allowDecimal) return randomInteger(range, random);
  const minimum = Math.ceil(range.minimum * 10);
  const maximum = Math.floor(range.maximum * 10);
  if (minimum > maximum) throw new Error('Coefficient range has no values at one decimal place.');
  return randomInteger({ minimum, maximum }, random) / 10;
}

export function generateCak(settings, random = Math.random) {
  const y = randomInteger(settings.yRange, random);
  const zRange = settings.zRange;
  let z = randomInteger(zRange, random);
  if (z === y && zRange.minimum < zRange.maximum) {
    z = randomInteger({ minimum: zRange.minimum, maximum: zRange.maximum - 1 }, random);
    if (z >= y) z += 1;
  }
  return {
    n: randomCoefficient(settings.nRange, settings.nDecimal, random),
    y,
    m: randomCoefficient(settings.mRange, settings.mDecimal, random),
    z,
    w: randomInteger(settings.wRange, random),
  };
}

export function formatCak(cak, { squareRoot = false } = {}) {
  const n = Number(cak.n);
  const m = Number(cak.m);
  const first = formatTerm(n, cak.y);
  const second = formatTerm(-m, cak.z, true);
  const base = `(${first} ${second})`;
  if (squareRoot) return `√${base}`;
  if (cak.w === 1) return base;
  return `${base}${formatPower(cak.w)}`;
}

function expandCak(cak) {
  const terms = new Map();
  const n = toRational(cak.n);
  const negativeM = toRational(-Number(cak.m));
  let binomial = 1n;
  for (let index = 0; index <= cak.w; index += 1) {
    if (index > 0) binomial = (binomial * BigInt(cak.w - index + 1)) / BigInt(index);
    const exponent = index * cak.y + (cak.w - index) * cak.z;
    const term = multiply(
      rational(binomial),
      multiply(rationalPower(n, index), rationalPower(negativeM, cak.w - index)),
    );
    terms.set(exponent, add(terms.get(exponent) ?? rational(0n), term));
  }
  return terms;
}

export function coefficientOfProduct(first, second, targetPower) {
  const firstTerms = expandCak(first);
  const secondTerms = expandCak(second);
  let result = rational(0n);
  for (const [firstPower, firstCoefficient] of firstTerms) {
    for (const [secondPower, secondCoefficient] of secondTerms) {
      if (firstPower + secondPower === targetPower) {
        result = add(result, multiply(firstCoefficient, secondCoefficient));
      }
    }
  }
  return result;
}

export function productPowerRange(first, second) {
  const powers = [];
  for (const firstPower of expandCak(first).keys()) {
    for (const secondPower of expandCak(second).keys()) powers.push(firstPower + secondPower);
  }
  return { minimum: Math.min(...powers), maximum: Math.max(...powers) };
}

export function formatCoefficient(value) {
  return formatRational(value);
}
