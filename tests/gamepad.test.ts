// Controller input: presses act once, held directions repeat like a held
// arrow key, sticks count past a threshold, LB/RB step through sections.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BUTTON, REPEAT_DELAY, REPEAT_RATE, createPadReader, heldDirection, nextSection } from '../src/lib/gamepad.ts';

const pad = (pressed: number[] = [], axes: number[] = [0, 0, 0, 0]) => {
  const buttons = Array.from({ length: 17 }, (_, i) => pressed.includes(i));
  return { buttons, axes };
};

test('a button acts once per press, not while held', () => {
  const read = createPadReader();
  assert.deepEqual(read(pad([BUTTON.a]), 0), [{ type: 'select' }]);
  assert.deepEqual(read(pad([BUTTON.a]), 16), []);
  assert.deepEqual(read(pad(), 32), []);
  assert.deepEqual(read(pad([BUTTON.a]), 48), [{ type: 'select' }]);
  assert.deepEqual(read(pad([BUTTON.b, BUTTON.rb]), 64), [{ type: 'back' }, { type: 'section', step: 1 }]);
});

test('a held direction moves, waits, then repeats', () => {
  const read = createPadReader();
  const down = pad([BUTTON.down]);
  assert.deepEqual(read(down, 0), [{ type: 'move', direction: 'down' }]);
  assert.deepEqual(read(down, REPEAT_DELAY - 1), []);
  assert.deepEqual(read(down, REPEAT_DELAY), [{ type: 'move', direction: 'down' }]);
  assert.deepEqual(read(down, REPEAT_DELAY + REPEAT_RATE - 1), []);
  assert.deepEqual(read(down, REPEAT_DELAY + REPEAT_RATE), [{ type: 'move', direction: 'down' }]);
  // Changing direction moves at once.
  assert.deepEqual(read(pad([BUTTON.left]), REPEAT_DELAY + REPEAT_RATE + 1), [{ type: 'move', direction: 'left' }]);
});

test('the left stick counts past halfway, along its stronger axis; the D-pad wins', () => {
  assert.equal(heldDirection(pad([], [0.3, -0.4])), null);
  assert.equal(heldDirection(pad([], [0.9, -0.6])), 'right');
  assert.equal(heldDirection(pad([], [0.2, -0.8])), 'up');
  assert.equal(heldDirection(pad([BUTTON.down], [0.9, 0])), 'down');
});

test('the right stick scrolls past its dead zone', () => {
  const read = createPadReader();
  assert.deepEqual(read(pad([], [0, 0, 0, 0.1]), 0), []);
  const [action] = read(pad([], [0, 0, 0, 1]), 16);
  assert.equal(action.type, 'scroll');
  assert.ok(action.type === 'scroll' && action.amount > 0);
});

test('LB / RB step through the sections, wrapping round', () => {
  assert.equal(nextSection('/', 1), '/movies');
  assert.equal(nextSection('/movie/550', 1), '/tv');
  assert.equal(nextSection('/tv/1399', -1), '/movies');
  assert.equal(nextSection('/', -1), '/history');
  assert.equal(nextSection('/history', 1), '/');
  assert.equal(nextSection('/settings', 1), '/movies');
});
