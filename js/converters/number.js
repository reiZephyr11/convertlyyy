const bases = { binary: 2, decimal: 10, hexadecimal: 16, octal: 8 };
const routes = {
  'decimal-binary': ['decimal', 'binary'],
  'binary-decimal': ['binary', 'decimal'],
  'decimal-hex': ['decimal', 'hexadecimal'],
  'hex-decimal': ['hexadecimal', 'decimal'],
  'decimal-octal': ['decimal', 'octal'],
  'octal-decimal': ['octal', 'decimal'],
};

function parseInteger(value, base) {
  const negative = value.startsWith('-');
  const unsigned = value.replace(/^[+-]/, '').replace(/^(?:0[xX]|0[bB]|0[oO])/, '').toLowerCase();
  let result = 0n;
  for (const digit of unsigned) {
    const digitValue = BigInt(parseInt(digit, 16));
    result = result * BigInt(base) + digitValue;
  }
  return negative ? -result : result;
}

export function convertNumber(id, input) {
  const [from, to] = routes[id] ?? [];
  if (!from) throw new Error('Unsupported number conversion.');
  const value = input.trim().replaceAll('_', '');
  if (!value) throw new Error('Enter a number to convert.');
  const digits = { 2: '[01]+', 8: '[0-7]+', 10: '[0-9]+', 16: '[0-9a-fA-F]+' }[bases[from]];
  const pattern = new RegExp(`^[+-]?(?:0[xX]|0[bB]|0[oO])?${digits}$`);
  if (!pattern.test(value)) throw new Error(`Enter a valid ${from} integer.`);
  let result;
  try { result = parseInteger(value, bases[from]); }
  catch { throw new Error('This number is outside the supported range.'); }
  return result.toString(bases[to]).toUpperCase();
}
