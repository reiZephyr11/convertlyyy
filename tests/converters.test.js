import test from 'node:test';
import assert from 'node:assert/strict';
import { convertNumber } from '../js/converters/number.js';
import { convertUnit } from '../js/converters/unit.js';
import { convertTemperature } from '../js/converters/temperature.js';
import { convertDeveloper } from '../js/converters/developer.js';

test('number conversions preserve large integer precision and validate bases', () => {
  assert.equal(convertNumber('decimal-binary', '9007199254740993'), '100000000000000000000000000000000000000000000000000001');
  assert.equal(convertNumber('hex-decimal', 'FF'), '255');
  assert.equal(convertNumber('binary-decimal', '11111111'), '255');
  assert.equal(convertNumber('octal-decimal', '17'), '15');
  assert.throws(() => convertNumber('binary-decimal', '102'), /valid binary integer/);
});

test('all number conversion directions return the requested base', () => {
  const cases = [
    ['decimal-binary', '10', '1010'], ['binary-decimal', '1010', '10'],
    ['decimal-hex', '255', 'FF'], ['hex-decimal', 'FF', '255'],
    ['decimal-octal', '8', '10'], ['octal-decimal', '10', '8'],
  ];
  for (const [id, input, expected] of cases) assert.equal(convertNumber(id, input), expected);
});

test('unit conversions use the expected ratios', () => {
  assert.equal(convertUnit('km-meter', '1.25'), '1250 m');
  assert.equal(convertUnit('kg-gram', '2'), '2000 g');
  assert.equal(convertUnit('km-mile', '1'), '0.621371192237 mi');
  assert.throws(() => convertUnit('km-meter', 'not a number'), /valid number/);
});

test('all listed unit conversions use their correct ratios', () => {
  const cases = [
    ['km-meter', '1', '1000 m'], ['meter-cm', '1', '100 cm'],
    ['kg-gram', '1', '1000 g'], ['liter-ml', '1.5', '1500 mL'],
    ['inch-cm', '12', '30.48 cm'], ['km-mile', '1', '0.621371192237 mi'],
  ];
  for (const [id, input, expected] of cases) assert.equal(convertUnit(id, input), expected);
});

test('temperature conversions validate absolute zero', () => {
  assert.equal(convertTemperature('c-f', '0'), `32 ${String.fromCodePoint(176)}F`);
  assert.equal(convertTemperature('k-c', '0'), `-273.15 ${String.fromCodePoint(176)}C`);
  assert.throws(() => convertTemperature('k-c', '-1'), /below zero/);
});

test('all listed temperature directions use their correct formula', () => {
  assert.equal(convertTemperature('c-f', '100'), `212 ${String.fromCodePoint(176)}F`);
  assert.equal(convertTemperature('f-c', '32'), `0 ${String.fromCodePoint(176)}C`);
  assert.equal(convertTemperature('c-k', '0'), '273.15 K');
  assert.equal(convertTemperature('k-c', '273.15'), `0 ${String.fromCodePoint(176)}C`);
});

test('developer converters format, encode, and reject malformed input', () => {
  assert.equal(convertDeveloper('json-minify', JSON.stringify({ a: 1 }, null, 2)), '{"a":1}');
  assert.equal(convertDeveloper('base64-decode', '4pyT'), String.fromCodePoint(0x2713));
  assert.equal(convertDeveloper('base64-encode', 'hello ✓'), 'aGVsbG8g4pyT');
  assert.equal(convertDeveloper('base64-decode', convertDeveloper('base64-encode', 'x'.repeat(100_000))), 'x'.repeat(100_000));
  assert.equal(convertDeveloper('url-decode', 'hello%20world'), 'hello world');
  assert.equal(convertDeveloper('url-encode', 'hello world'), 'hello%20world');
  assert.equal(convertDeveloper('html-format', '<div><span>Hi</span></div>'), '<div>\n  <span>\n    Hi\n  </span>\n</div>');
  assert.equal(convertDeveloper('html-minify', '<div>  <b>ok</b> </div>'), '<div><b>ok</b></div>');
  assert.throws(() => convertDeveloper('json-format', '{'), /Invalid JSON/);
});
