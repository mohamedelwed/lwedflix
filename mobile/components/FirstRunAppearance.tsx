import React, { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DEFAULT_APPEARANCE } from '@shared/lib/appearance';
import AppearancePicker from './AppearancePicker';
import { applyAppearance, chosenAppearance } from '@/lib/appearance';
import { colors, space } from '@/theme';

/**
 * The first launch asks which design to use. Continue saves it and reloads
 * the app in it (styles are built at start-up), which then plays that
 * design's intro. Later changes are in You → Appearance.
 */
export default function FirstRunAppearance() {
  const insets = useSafeAreaInsets();
  const [draft, setDraft] = useState(DEFAULT_APPEARANCE);
  const [saving, setSaving] = useState(false);
  if (chosenAppearance) return null;

  return (
    <View style={[StyleSheet.absoluteFill, styles.wrap]}>
      <ScrollView contentContainerStyle={{ padding: space.xl, paddingTop: insets.top + space.xxl, paddingBottom: insets.bottom + space.xl, gap: space.xl }}>
        <View style={{ gap: 6 }}>
          <Text style={[styles.kicker, { color: draft.accent }]}>Welcome to Lwedflix</Text>
          <Text style={styles.title}>Choose your design</Text>
          <Text style={styles.subtitle}>You can change both any time in You → Appearance.</Text>
        </View>
        <AppearancePicker value={draft} onChange={setDraft} />
        <Pressable
          accessibilityRole="button"
          disabled={saving}
          onPress={() => {
            setSaving(true);
            applyAppearance(draft).catch(() => setSaving(false));
          }}
          style={[styles.button, { backgroundColor: draft.accent }]}
        >
          {saving ? <ActivityIndicator color="#000" /> : <Text style={styles.buttonText}>Continue</Text>}
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: colors.background, zIndex: 50 },
  kicker: { fontSize: 11, fontWeight: '800', letterSpacing: 2, textTransform: 'uppercase' },
  title: { color: colors.foreground, fontSize: 28, fontWeight: '800', letterSpacing: -0.6 },
  subtitle: { color: colors.white60, fontSize: 14 },
  button: { height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: '#000', fontSize: 16, fontWeight: '800' },
});
