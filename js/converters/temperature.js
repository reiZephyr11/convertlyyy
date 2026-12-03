const routes = {
  'c-f': (value) => value * 9 / 5 + 32,
  'f-c': (value) => (value - 32) * 5 / 9,
  'c-k': (value) => value + 273.15,
  'k-c': (value) => value - 273.15,
};
const units = { 'c-f': '°F', 'f-c': '°C', 'c-k': 'K', 'k-c': '°C' };

export function convertTemperature(id, input) {
  const value = Number(input.trim());
  if (!input.trim() || !Number.isFinite(value)) throw new Error('Enter a valid temperature.');
  if (value < -273.15 && (id === 'c-f' || id === 'c-k')) throw new Error('Temperature cannot be below absolute zero.');
  if (value < -459.67 && id === 'f-c') throw new Error('Temperature cannot be below absolute zero.');
  if (value < 0 && id === 'k-c') throw new Error('Kelvin cannot be below zero.');
  const convert = routes[id];
  if (!convert) throw new Error('Unsupported temperature conversion.');
  const result = convert(value);
  return `${Number(result.toFixed(8)).toString()} ${units[id]}`;
}
