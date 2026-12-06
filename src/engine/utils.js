export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function parsePositiveFloat(el, fallback, minVal, maxVal) {
  let val = parseFloat(el.value);
  if (isNaN(val)) val = fallback;
  if (val < minVal) val = minVal;
  if (val > maxVal) val = maxVal;
  return val;
}

export function parseMmToMeters(el, fallbackMm, minMm, maxMm) {
  return parsePositiveFloat(el, fallbackMm, minMm, maxMm) / 1000;
}

export function parseCmToMeters(el, fallbackCm, minCm, maxCm) {
  return parsePositiveFloat(el, fallbackCm, minCm, maxCm) / 100;
}
