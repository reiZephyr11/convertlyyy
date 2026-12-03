const conversions = {
  'km-meter': [1000, 1, 'm'],
  'meter-cm': [1, 0.01, 'cm'],
  'kg-gram': [1, 0.001, 'g'],
  'liter-ml': [1, 0.001, 'mL'],
  'inch-cm': [0.0254, 0.01, 'cm'],
  'km-mile': [1000, 1609.344, 'mi'],
};

export function convertUnit(id, input) {
  const conversion = conversions[id];
  const value = Number(input.trim());
  if (!input.trim() || !Number.isFinite(value)) throw new Error('Enter a valid number.');
  const [sourceFactor, destinationFactor, suffix] = conversion ?? [];
  if (!sourceFactor) throw new Error('Unsupported unit conversion.');
  const result = value * sourceFactor / destinationFactor;
  return `${Number(result.toPrecision(12)).toString()} ${suffix}`;
}
