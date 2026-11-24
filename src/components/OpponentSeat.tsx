// A bot opponent: name, number of cards, score. Pulses when it is their turn.
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { COLORS } from '../constants/theme';
import { TARGET_SCORE } from '../logic/scoring';
import { Player } from '../logic/types';
import { CardBack } from './PlayingCard';

export function OpponentSeat({ player, active }: { player: Player; active: boolean }) {
  const glow = useSharedValue(0);

  useEffect(() => {
    if (active) {
      glow.value = withRepeat(withSequence(withTiming(1, { duration: 500 }), withTiming(0.3, { duration: 500 })), -1);
    } else {
      cancelAnimation(glow);
      glow.value = withTiming(0, { duration: 200 });
    }
  }, [active, glow]);

  const glowStyle = useAnimatedStyle(() => ({
    borderColor: `rgba(255, 193, 7, ${0.15 + glow.value * 0.85})`,
    transform: [{ scale: 1 + glow.value * 0.04 }],
  }));

  const shown = Math.min(player.hand.length, 6);

  return (
    <Animated.View style={[styles.seat, player.eliminated && styles.out, glowStyle]}>
      <Text style={styles.name} numberOfLines={1}>
        {player.name}
      </Text>
      {player.eliminated ? (
        <Text style={styles.outText}>OUT</Text>
      ) : (
        <View style={styles.cards}>
          {Array.from({ length: shown }).map((_, i) => (
            <View key={i} style={{ marginLeft: i === 0 ? 0 : -20 }}>
              <CardBack size="sm" />
            </View>
          ))}
          <Text style={styles.count}>×{player.hand.length}</Text>
        </View>
      )}
      <Text style={[styles.score, player.score >= TARGET_SCORE * 0.8 && styles.danger]}>
        {player.score} / {TARGET_SCORE}
      </Text>
      {active && !player.eliminated && <Text style={styles.thinking}>thinking…</Text>}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  seat: {
    width: 104,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    alignItems: 'center',
    gap: 4,
  },
  out: { opacity: 0.45 },
  name: { color: COLORS.text, fontWeight: '800', fontSize: 13, maxWidth: 92 },
  cards: { flexDirection: 'row', alignItems: 'center', height: 44 },
  count: { color: COLORS.yellow, fontWeight: '900', marginLeft: 4, fontSize: 13 },
  outText: { color: COLORS.red, fontWeight: '900', fontSize: 20, height: 44, textAlignVertical: 'center', lineHeight: 44 },
  score: { color: COLORS.muted, fontSize: 11, fontWeight: '700' },
  danger: { color: COLORS.red },
  thinking: { color: COLORS.yellow, fontSize: 10, fontStyle: 'italic', position: 'absolute', bottom: -14 },
});
