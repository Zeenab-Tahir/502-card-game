// Game setup: your name and how many bot opponents (1–5, so 2–6 players).
import { useState } from 'react';
import { router } from 'expo-router';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated';
import { GameButton } from '../components/GameButton';
import { PageDecor } from '../components/PageDecor';
import { BOT_NAMES, COLORS } from '../constants/theme';

export default function SetupScreen() {
  const [name, setName] = useState('');
  const [bots, setBots] = useState(3);

  const start = () => {
    router.push({ pathname: '/game', params: { name: name.trim() || 'You', bots: String(bots) } });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <PageDecor page="setup" />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>

        <Animated.View entering={FadeInDown} style={styles.panel}>
          <Text style={styles.title}>New game</Text>

          <Text style={styles.label}>Your name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="You"
            placeholderTextColor={COLORS.muted}
            maxLength={12}
            style={styles.input}
          />

          <Text style={styles.label}>Opponents</Text>
          <View style={styles.counts}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Pressable
                key={n}
                onPress={() => setBots(n)}
                style={[styles.count, bots === n && styles.countActive]}
              >
                <Text style={[styles.countText, bots === n && styles.countTextActive]}>{n}</Text>
              </Pressable>
            ))}
          </View>

          <Animated.View layout={LinearTransition} style={styles.table}>
            <View style={[styles.chip, styles.youChip]}>
              <Text style={styles.youText}>{name.trim() || 'You'}</Text>
            </View>
            {BOT_NAMES.slice(0, bots).map((b, i) => (
              <Animated.View key={b} entering={FadeInDown.delay(i * 60)} style={styles.chip}>
                <Text style={styles.chipText}>🤖 {b}</Text>
              </Animated.View>
            ))}
          </Animated.View>
          <Text style={styles.hint}>{bots + 1} players · 7 cards each · reach 502 and you are out</Text>
        </Animated.View>

        <GameButton title="Deal cards" onPress={start} />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, padding: 20 },
  flex: { flex: 1, justifyContent: 'space-between', gap: 16 },
  back: { color: COLORS.yellow, fontSize: 18, fontWeight: '800' },
  panel: {
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    padding: 22,
    gap: 10,
  },
  title: { color: COLORS.yellow, fontSize: 30, fontWeight: '900', marginBottom: 6 },
  label: { color: COLORS.muted, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1.5, fontSize: 12, marginTop: 8 },
  input: {
    backgroundColor: '#000',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: COLORS.red,
    color: COLORS.text,
    fontSize: 18,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  counts: { flexDirection: 'row', gap: 10 },
  count: {
    flex: 1,
    aspectRatio: 1,
    maxHeight: 60,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: COLORS.red,
    backgroundColor: '#000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  countActive: { backgroundColor: COLORS.yellow, borderColor: COLORS.yellow },
  countText: { color: COLORS.text, fontSize: 22, fontWeight: '900' },
  countTextActive: { color: '#1A1200' },
  table: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  chip: { backgroundColor: COLORS.surfaceLight, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 7 },
  chipText: { color: COLORS.text, fontWeight: '700' },
  youChip: { backgroundColor: COLORS.red },
  youText: { color: '#fff', fontWeight: '900' },
  hint: { color: COLORS.muted, fontSize: 12, marginTop: 4 },
});
