// The desktop app's own settings, in <userData>/settings.json. For now that's
// the appearance (design and accent colour; src/lib/appearance.ts): the
// page keeps its copy in localStorage, but the launch intro plays before
// the page exists, so main needs to know which intro to show.
//
// The Windows installer asks which design to use (build/installer.nsh) and
// leaves the answer in <userData>/installer-theme.txt. It's taken in on the
// next start, then deleted: a fresh install starts with that design, and
// choosing again in a reinstall switches to it.

const fs = require('node:fs');
const path = require('node:path');

const THEMES = new Set(['classic', 'metro']);
const HEX = /^#[0-9a-f]{6}$/;
const DEFAULT_ACCENT = '#ff9900';

/** A cleaned appearance, or null if it isn't one. */
function cleanAppearance(value) {
  if (!value || typeof value !== 'object' || !THEMES.has(value.theme)) return null;
  const accent = typeof value.accent === 'string' ? value.accent.toLowerCase() : '';
  return { theme: value.theme, accent: HEX.test(accent) ? accent : DEFAULT_ACCENT };
}

function createSettings({ dir, log = () => {} }) {
  const file = path.join(dir, 'settings.json');
  const installerFile = path.join(dir, 'installer-theme.txt');

  let data = {};
  try {
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (parsed && typeof parsed === 'object') data = parsed;
  } catch {
    // First run, or unreadable: start empty.
  }

  const write = () => {
    try {
      fs.mkdirSync(dir, { recursive: true });
      const tmp = `${file}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
      fs.renameSync(tmp, file);
    } catch (err) {
      log(`settings: could not save (${err.message})`);
    }
  };

  // The installer's answer, once.
  try {
    const theme = fs.readFileSync(installerFile, 'utf8').trim().toLowerCase();
    if (THEMES.has(theme)) {
      const current = cleanAppearance(data.appearance);
      data.appearance = { theme, accent: current?.accent ?? DEFAULT_ACCENT };
      write();
    }
    fs.rmSync(installerFile, { force: true });
  } catch {
    // Not installed with a choice (macOS, Linux, silent updates).
  }

  return {
    /** The saved appearance, or null if none was chosen yet. */
    getAppearance: () => cleanAppearance(data.appearance),
    /** Saves it; false if it wasn't a valid appearance. */
    setAppearance(value) {
      const clean = cleanAppearance(value);
      if (!clean) return false;
      data.appearance = clean;
      write();
      return true;
    },
  };
}

module.exports = { createSettings, cleanAppearance };
