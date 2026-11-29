// The design + accent choice: cleaning what's stored, accent readability,
// and the desktop main process's copy (with the Windows installer's answer).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  ACCENT_PRESETS,
  DEFAULT_ACCENT,
  accentInk,
  accentShades,
  isReadableAccent,
  normalizeHex,
  parseAppearance,
  serializeAppearance,
} from '../src/lib/appearance.ts';
import { createSettings } from '../electron/settings.js';

test('parses what was stored, and nothing chosen stays null', () => {
  assert.deepEqual(parseAppearance('{"theme":"metro","accent":"#5AAEFF"}'), { theme: 'metro', accent: '#5aaeff' });
  assert.deepEqual(parseAppearance({ theme: 'classic', accent: '#fd0' }), { theme: 'classic', accent: '#ffdd00' });
  assert.equal(parseAppearance(null), null);
  assert.equal(parseAppearance('not json'), null);
  assert.equal(parseAppearance({ theme: 'neon', accent: '#ff9900' }), null);
  const round = { theme: 'metro', accent: '#ff6fae' } as const;
  assert.deepEqual(parseAppearance(serializeAppearance(round)), round);
});

test('a missing or unreadable accent falls back to orange, keeping the design', () => {
  assert.deepEqual(parseAppearance({ theme: 'metro' }), { theme: 'metro', accent: DEFAULT_ACCENT });
  assert.deepEqual(parseAppearance({ theme: 'metro', accent: '#101010' }), { theme: 'metro', accent: DEFAULT_ACCENT });
  assert.equal(normalizeHex('red'), null);
});

test('every swatch reads on black; dark colours are refused', () => {
  for (const preset of ACCENT_PRESETS) assert.ok(isReadableAccent(preset.value), preset.name);
  assert.equal(isReadableAccent('#1d3557'), false);
  assert.equal(isReadableAccent('#000000'), false);
});

test('the original orange keeps its white text and its own gradient', () => {
  assert.equal(accentInk(DEFAULT_ACCENT), '#ffffff');
  assert.deepEqual(accentShades(DEFAULT_ACCENT), { light: '#ffc24d', deep: '#ff6200' });
  assert.equal(accentInk('#ffffff'), '#000000');
  assert.equal(accentInk('#ffd60a'), '#000000');
});

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'lwf-settings-'));

test('desktop settings: nothing chosen at first, then saved across starts', () => {
  const dir = tempDir();
  assert.equal(createSettings({ dir }).getAppearance(), null);
  assert.equal(createSettings({ dir }).setAppearance({ theme: 'metro', accent: '#5AAEFF' }), true);
  assert.deepEqual(createSettings({ dir }).getAppearance(), { theme: 'metro', accent: '#5aaeff' });
  assert.equal(createSettings({ dir }).setAppearance({ theme: 'other' }), false);
});

test("the Windows installer's choice is taken in once, keeping the accent", () => {
  const dir = tempDir();
  createSettings({ dir }).setAppearance({ theme: 'classic', accent: '#ff6fae' });
  fs.writeFileSync(path.join(dir, 'installer-theme.txt'), 'metro\r\n');
  assert.deepEqual(createSettings({ dir }).getAppearance(), { theme: 'metro', accent: '#ff6fae' });
  assert.equal(fs.existsSync(path.join(dir, 'installer-theme.txt')), false);

  const fresh = tempDir();
  fs.writeFileSync(path.join(fresh, 'installer-theme.txt'), 'classic');
  assert.deepEqual(createSettings({ dir: fresh }).getAppearance(), { theme: 'classic', accent: DEFAULT_ACCENT });
});
