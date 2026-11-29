import React, { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { Stack } from 'expo-router';
import AppearancePicker from '@/components/AppearancePicker';
import { appearance, applyAppearance } from '@/lib/appearance';
import { colors, radius, space } from '@/theme';

/** You → Appearance: the design and accent. Applying reloads the app in them. */
export default function AppearanceScreen() {
  const [draft, setDraft] = useState(appearance);
  const [saving, setSaving] = useState(false);
  const changed = draft.theme !== appearance.theme || draft.accent !== appearance.accent;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ padding: space.lg, gap: space.xl, paddingBottom: space.xxl }}>
      <Stack.Screen options={{ title: 'Appearance' }} />
      <AppearancePicker value={draft} onChange={setDraft} />
      <Pressable
        accessibilityRole="button"
        disabled={!changed || saving}
        onPress={() => {
          setSaving(true);
          applyAppearance(draft).catch(() => setSaving(false));
        }}
        style={[styles.button, { backgroundColor: draft.accent, opacity: changed ? 1 : 0.4 }]}
      >
        {saving ? <ActivityIndicator color="#000" /> : <Text style={styles.buttonText}>{changed ? 'Apply' : 'In use'}</Text>}
      </Pressable>
      <Text style={styles.note}>Lwedflix restarts for a moment to switch.</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  button: { height: 52, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: '#000', fontSize: 16, fontWeight: '800' },
  note: { color: colors.white60, fontSize: 12, textAlign: 'center' },
});
