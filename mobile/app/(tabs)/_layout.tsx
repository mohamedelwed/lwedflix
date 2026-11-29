import React from 'react';
import { StyleSheet, View, type ColorValue } from 'react-native';
import { Tabs } from 'expo-router';
import { BlurView } from 'expo-blur';
import { Download, Film, Home, Sparkles, Tv, type LucideIcon } from 'lucide-react-native';
import { colors, fonts } from '@/theme';
import { isMetro } from '@/lib/appearance';
import { useActiveDownloads } from '@/downloads/store';

/**
 * Classic: frosted glass, the current tab in the accent colour. Metro (the
 * design board's tab bar): solid black, the current tab white with the
 * accent as a short line above it, lowercase labels.
 */
function icon(Icon: LucideIcon) {
  function TabIcon({ color, size, focused }: { color: ColorValue; size: number; focused: boolean }) {
    if (!isMetro) return <Icon color={color as string} size={size - 2} />;
    return (
      <View style={{ alignItems: 'center' }}>
        <View style={[styles.metroLine, { backgroundColor: focused ? colors.accent : 'transparent' }]} />
        <Icon color={color as string} size={size - 2} strokeWidth={1.8} />
      </View>
    );
  }
  return TabIcon;
}

export default function TabsLayout() {
  const active = useActiveDownloads();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: isMetro ? '#ffffff' : colors.accent,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: isMetro
          ? { fontSize: 11, fontFamily: fonts.regular, textTransform: 'lowercase' }
          : { fontSize: 10, fontWeight: '600' },
        tabBarStyle: isMetro
          ? { position: 'absolute', borderTopColor: colors.hairline, backgroundColor: '#000', elevation: 0 }
          : { position: 'absolute', borderTopColor: colors.hairline, backgroundColor: 'transparent', elevation: 0 },
        tabBarBackground: isMetro
          ? undefined
          : () => <BlurView intensity={50} tint="dark" style={[StyleSheet.absoluteFill, { backgroundColor: colors.glass }]} />,
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: icon(Home) }} />
      <Tabs.Screen name="movies" options={{ title: 'Movies', tabBarIcon: icon(Film) }} />
      <Tabs.Screen name="tv" options={{ title: 'TV Shows', tabBarIcon: icon(Tv) }} />
      <Tabs.Screen name="anime" options={{ title: 'Anime', tabBarIcon: icon(Sparkles) }} />
      <Tabs.Screen
        name="downloads"
        options={{
          title: 'Downloads',
          tabBarIcon: icon(Download),
          tabBarBadge: active > 0 ? active : undefined,
          tabBarBadgeStyle: isMetro
            ? { backgroundColor: colors.accent, color: '#000', fontSize: 11, fontFamily: fonts.dots }
            : { backgroundColor: colors.accent, color: '#000', fontSize: 10 },
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  metroLine: { width: 22, height: 2, marginTop: -8, marginBottom: 6 },
});
