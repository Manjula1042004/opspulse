import { test } from 'node:test';
import assert from 'node:assert';
import { duration, formatDate } from '../src/utils/format.js';

const after = (seconds) => duration(0, seconds * 1000);

test('formats durations', () => {
  assert.strictEqual(after(45), '45s');
  assert.strictEqual(after(300), '5m');
  assert.strictEqual(after(3900), '1h 5m');
});

test('shows Never for a missing date', () => {
  assert.strictEqual(formatDate(undefined), 'Never');
});
