import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Check } from 'lucide-react-native';
import { ACCENT_PRESETS, THEMES, type Appearance, type ThemeName } from '@shared/lib/appearance';
import { colors, space } from '@/theme';

/**
 * Pick a design and an accent (the first-launch screen and Settings).
 * Controlled; applying it is the caller's (lib/appearance.ts reloads the
 * app in the new design). Drawn with fixed shapes, so the Classic card
 * stays rounded and the Metro card square whichever design is on.
 */
export default function AppearancePicker({ value, onChange }: { value: Appearance; onChange: (next: Appearance) => void }) {
  return (
    <View style={{ gap: space.xl }}>
      <View style={{ gap: space.sm }}>
        <Text style={styles.label}>Design</Text>
        <View style={styles.cards}>
          {THEMES.map((theme) => {
            const selected = value.theme === theme.id;
            return (
              <Pressable
                key={theme.id}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                onPress={() => onChange({ ...value, theme: theme.id })}
                style={[styles.card, selected && { borderColor: value.accent }]}
              >
                <Preview theme={theme.id} accent={value.accent} />
                <View style={styles.cardHead}>
                  <Text style={styles.cardTitle}>{theme.name}</Text>
                  {selected && (
                    <View style={[styles.check, { backgroundColor: value.accent }]}>
                      <Check size={12} color="#000" strokeWidth={3} />
                    </View>
                  )}
                </View>
                <Text style={styles.cardText}>{theme.description}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={{ gap: space.sm }}>
        <Text style={styles.label}>Accent colour</Text>
        <View style={styles.swatches}>
          {ACCENT_PRESETS.map((preset) => {
            const selected = value.accent === preset.value;
            return (
              <Pressable
                key={preset.value}
                accessibilityLabel={preset.name}
                accessibilityState={{ selected }}
                hitSlop={4}
                onPress={() => onChange({ ...value, accent: preset.value })}
                style={[styles.swatch, { backgroundColor: preset.value }, selected && styles.swatchSelected]}
              >
                {selected && <Check size={16} color="#000" strokeWidth={3} />}
              </Pressable>
            );
          })}
        </View>
        <Text style={styles.hint}>Orange is the original Lwedflix colour.</Text>
      </View>
    </View>
  );
}

function Preview({ theme, accent }: { theme: ThemeName; accent: string }) {
  if (theme === 'metro') {
    return (
      <View style={[styles.preview, { backgroundColor: '#000', borderRadius: 0 }]}>
        <Text style={{ color: '#fff', fontSize: 18, fontWeight: '300', letterSpacing: -0.6 }}>
          home <Text style={{ color: '#333' }}>movies</Text>
        </Text>
        <View style={{ flexDirection: 'row', gap: 3, marginTop: 6 }}>
          <View style={{ flex: 2, height: 40, backgroundColor: '#161616' }} />
          <View style={{ flex: 1, gap: 3 }}>
            <View style={{ flex: 1, backgroundColor: '#fff' }} />
            <View style={{ flex: 1, backgroundColor: '#1d1d1d', alignItems: 'flex-end', padding: 2 }}>
              <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: accent }} />
            </View>
          </View>
        </View>
      </View>
    );
  }
  return (
    <View style={[styles.preview, { backgroundColor: '#0a0a0a', borderRadius: 12 }]}>
      <View style={{ height: 8, width: 48, borderRadius: 4, backgroundColor: accent }} />
      <View style={{ flexDirection: 'row', gap: 4, marginTop: 6 }}>
        {[0, 1, 2].map((i) => (
          <View key={i} style={{ flex: 1, height: 34, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' }} />
        ))}
      </View>
      <View style={{ height: 14, width: 60, borderRadius: 7, backgroundColor: accent, marginTop: 6 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  label: { color: colors.white60, fontSize: 11, fontWeight: '700', letterSpacing: 1.6, textTransform: 'uppercase' },
  cards: { flexDirection: 'row', gap: space.sm },
  card: { flex: 1, borderWidth: 1.5, borderColor: colors.white10, borderRadius: 14, padding: space.sm, backgroundColor: colors.white5, gap: 4 },
  preview: { height: 92, padding: 8, overflow: 'hidden' },
  cardHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 },
  cardTitle: { color: colors.foreground, fontSize: 15, fontWeight: '700' },
  cardText: { color: colors.white60, fontSize: 12, lineHeight: 16 },
  check: { width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  swatch: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  swatchSelected: { borderWidth: 3, borderColor: '#fff' },
  hint: { color: colors.white60, fontSize: 12 },
});
