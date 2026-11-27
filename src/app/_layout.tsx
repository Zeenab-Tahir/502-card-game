// Root layout: animated card background + per-page doodles behind every screen + stack navigation.
import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { AnimatedBackground } from '../components/AnimatedBackground';
import { COLORS } from '../constants/theme';

// Transparent navigation theme, so the screens never paint an opaque
// (light grey) layer over the animated background.
const NAV_THEME = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: 'transparent', card: 'transparent' },
};

export default function RootLayout() {
  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <AnimatedBackground />
      <ThemeProvider value={NAV_THEME}>
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'fade',
          contentStyle: { backgroundColor: 'transparent' },
        }}
      />
      </ThemeProvider>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
});
