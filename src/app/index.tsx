// Home screen.
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { GameButton } from '../components/GameButton';
import { Logo } from '../components/Logo';
import { PlayingCard } from '../components/PlayingCard';
import { PageDecor } from '../components/PageDecor';
import { COLORS } from '../constants/theme';

const FAN = [
  { id: 'JS', suit: 'S', rank: 'J' },
  { id: '7H', suit: 'H', rank: '7' },
  { id: 'AS', suit: 'S', rank: 'A' },
  { id: '2D', suit: 'D', rank: '2' },
  { id: '8C', suit: 'C', rank: '8' },
] as const;

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <PageDecor page="home" />
      <View style={styles.top}>
        <Animated.View entering={FadeInDown.duration(700)}>
          <Logo />
        </Animated.View>
        <Animated.Text entering={FadeInDown.delay(250)} style={styles.tagline}>
          Empty your hand. Stay under 502.
        </Animated.Text>
      </View>

      <View style={styles.fan}>
        {FAN.map((card, i) => (
          <Animated.View
            key={card.id}
            entering={FadeInUp.delay(400 + i * 120).springify()}
            style={{ transform: [{ rotate: `${(i - 2) * 12}deg` }, { translateY: Math.abs(i - 2) * 10 }], marginLeft: i ? -22 : 0 }}
          >
            <PlayingCard card={{ ...card }} size="lg" />
          </Animated.View>
        ))}
      </View>

      <Animated.View entering={FadeInUp.delay(900)} style={styles.buttons}>
        <GameButton title="Play" onPress={() => router.push('/setup')} />
        <GameButton title="Score history" variant="ghost" onPress={() => router.push('/history')} />
      </Animated.View>

      <Text style={styles.footer}>2–6 players · You vs bots</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, paddingHorizontal: 24, justifyContent: 'space-between', paddingVertical: 20 },
  top: { alignItems: 'center', marginTop: 24 },
  tagline: { color: COLORS.text, fontSize: 16, marginTop: 14, letterSpacing: 1, fontWeight: '600' },
  fan: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-start', height: 150 },
  buttons: { gap: 14, width: '100%', maxWidth: 420, alignSelf: 'center' },
  footer: { color: COLORS.muted, textAlign: 'center', fontSize: 12 },
});
