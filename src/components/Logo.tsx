// Animated "502" title with bouncing suit symbols.
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { COLORS } from '../constants/theme';

function BouncingSuit({ symbol, index }: { symbol: string; index: number }) {
  const y = useSharedValue(0);
  useEffect(() => {
    y.value = withDelay(
      index * 180,
      withRepeat(
        withSequence(
          withTiming(-12, { duration: 380, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: 380, easing: Easing.in(Easing.quad) }),
          withTiming(0, { duration: 900 }),
        ),
        -1,
      ),
    );
  }, [index, y]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  const red = symbol === '♥' || symbol === '♦';
  return (
    <Animated.View style={[styles.suitChip, red ? styles.suitRed : styles.suitDark, style]}>
      <Text style={[styles.suitText, { color: red ? COLORS.text : COLORS.yellow }]}>{symbol}</Text>
    </Animated.View>
  );
}

export function Logo({ compact }: { compact?: boolean }) {
  const pulse = useSharedValue(1);
  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(
        withTiming(1.06, { duration: 1100, easing: Easing.inOut(Easing.sin) }),
        withTiming(1, { duration: 1100, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
    );
  }, [pulse]);
  const titleStyle = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }] }));

  return (
    <View style={styles.wrap}>
      <Animated.Text style={[styles.title, compact && styles.titleCompact, titleStyle]}>502</Animated.Text>
      {!compact && (
        <View style={styles.suits}>
          {['♠', '♥', '♣', '♦'].map((s, i) => (
            <BouncingSuit key={s} symbol={s} index={i} />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center' },
  title: {
    fontSize: 110,
    fontWeight: '900',
    color: COLORS.yellow,
    letterSpacing: 4,
    textShadowColor: COLORS.red,
    textShadowOffset: { width: 4, height: 4 },
    textShadowRadius: 0,
  },
  titleCompact: { fontSize: 56 },
  suits: { flexDirection: 'row', gap: 12, marginTop: 4 },
  suitChip: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  suitRed: { backgroundColor: COLORS.red, borderColor: COLORS.yellow },
  suitDark: { backgroundColor: '#000', borderColor: COLORS.red },
  suitText: { fontSize: 24 },
});
