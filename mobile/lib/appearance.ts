// The design and accent colour on the phone (../src/lib/appearance.ts has
// the shared rules). React Native styles are built once, when each screen's
// module loads, so the choice is read synchronously at start-up — before
// theme.ts builds its tokens — and a change reloads the app to rebuild them.
import { reloadAppAsync } from 'expo';
import { Storage } from 'expo-sqlite/kv-store';
import { APPEARANCE_KEY, DEFAULT_APPEARANCE, parseAppearance, serializeAppearance, type Appearance } from '@shared/lib/appearance';

function read(): Appearance | null {
  try {
    return parseAppearance(Storage.getItemSync(APPEARANCE_KEY));
  } catch {
    return null;
  }
}

/** What was chosen, as of this start; null on first launch. */
export const chosenAppearance: Appearance | null = read();

/** The appearance this run of the app is drawn in. */
export const appearance: Appearance = chosenAppearance ?? DEFAULT_APPEARANCE;

export const isMetro = appearance.theme === 'metro';

/** Saves a new appearance and reloads the app in it. */
export async function applyAppearance(next: Appearance): Promise<void> {
  Storage.setItemSync(APPEARANCE_KEY, serializeAppearance(next));
  await reloadAppAsync('Appearance changed');
}
