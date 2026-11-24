// The moving background: playing cards and suit symbols slowly floating up
// over a black / red / yellow glow. Rendered once in the root layout so it
// keeps moving while you switch screens.
import { useEffect, useMemo } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  Easing,
  interpolate,
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { COLORS } from '../constants/theme';

const SUITS = ['♠', '♥', '♦', '♣'];
const RANKS = ['A', 'K', 'Q', 'J', '7', '2', '8', '10'];
const ITEM_COUNT = 16;

type Kind = 'face' | 'back' | 'suit';
interface FloatItem {
  key: number;
  kind: Kind;
  x: number; // 0..1 of screen width
  size: number;
  duration: number;
  offset: number; // start somewhere along the path so the screen is never empty
  rotStart: number;
  rotEnd: number;
  sway: number;
  opacity: number;
  suit: string;
  rank: string;
}

function makeItems(): FloatItem[] {
  const kinds: Kind[] = ['face', 'back', 'suit'];
  return Array.from({ length: ITEM_COUNT }, (_, i) => ({
    key: i,
    kind: kinds[i % 3],
    x: (i + 0.5) / ITEM_COUNT + (Math.random() - 0.5) * 0.08,
    size: 34 + Math.random() * 30,
    duration: 16000 + Math.random() * 14000,
    offset: Math.random(),
    rotStart: Math.random() * 60 - 30,
    rotEnd: Math.random() * 360 - 180,
    sway: 10 + Math.random() * 25,
    opacity: 0.12 + Math.random() * 0.2,
    suit: SUITS[i % 4],
    rank: RANKS[i % RANKS.length],
  }));
}

function FloatingCard({ item, clock, width, height }: { item: FloatItem; clock: SharedValue<number>; width: number; height: number }) {
  const style = useAnimatedStyle(() => {
    // Each item moves through its own 0..1 cycle at its own speed.
    const t = (clock.value * (30000 / item.duration) + item.offset) % 1;
    return {
      transform: [
        { translateX: Math.sin(t * Math.PI * 4) * item.sway },
        { translateY: interpolate(t, [0, 1], [height + 120, -160]) },
        { rotate: `${interpolate(t, [0, 1], [item.rotStart, item.rotEnd])}deg` },
      ],
    };
  });

  const red = item.suit === '♥' || item.suit === '♦';
  const w = item.size;
  const h = item.size * 1.42;

  let content;
  if (item.kind === 'suit') {
    content = <Text style={{ fontSize: item.size, color: red ? COLORS.red : COLORS.yellow }}>{item.suit}</Text>;
  } else if (item.kind === 'face') {
    content = (
      <View style={[styles.mini, { width: w, height: h, backgroundColor: COLORS.cardFace }]}>
        <Text style={[styles.miniRank, { color: red ? COLORS.cardRed : COLORS.cardBlack, fontSize: w * 0.3 }]}>{item.rank}</Text>
        <Text style={{ color: red ? COLORS.cardRed : COLORS.cardBlack, fontSize: w * 0.45 }}>{item.suit}</Text>
      </View>
    );
  } else {
    content = (
      <View style={[styles.mini, { width: w, height: h, backgroundColor: COLORS.redDark, borderColor: COLORS.yellow }]}>
        <Text style={{ color: COLORS.yellow, fontSize: w * 0.28, fontWeight: '900' }}>502</Text>
      </View>
    );
  }

  return (
    <Animated.View style={[styles.item, { left: item.x * width - w / 2, opacity: item.opacity }, style]}>
      {content}
    </Animated.View>
  );
}

function Glow({ color, size, top, left, delay }: { color: string; size: number; top: number; left: number; delay: number }) {
  const pulse = useSharedValue(0);
  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(
        withTiming(0, { duration: delay }),
        withTiming(1, { duration: 5000, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 5000, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
    );
  }, [delay, pulse]);
  const style = useAnimatedStyle(() => ({
    opacity: interpolate(pulse.value, [0, 1], [0.35, 0.75]),
    transform: [{ scale: interpolate(pulse.value, [0, 1], [0.9, 1.15]) }],
  }));
  return (
    <Animated.View
      style={[
        styles.glow,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: color, top, left },
        style,
      ]}
    />
  );
}

export function AnimatedBackground() {
  const { width, height } = useWindowDimensions();
  const items = useMemo(makeItems, []);
  // One shared clock drives all floating cards (cheap: a single animation).
  const clock = useSharedValue(0);

  useEffect(() => {
    clock.value = withRepeat(withTiming(1000, { duration: 30000 * 1000, easing: Easing.linear }), -1);
  }, [clock]);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={[COLORS.bgDeep, '#160307', COLORS.bg, '#120A00', COLORS.bgDeep]}
        locations={[0, 0.3, 0.55, 0.8, 1]}
        style={StyleSheet.absoluteFill}
      />
      <Glow color={COLORS.redGlow} size={width * 1.1} top={-width * 0.35} left={-width * 0.4} delay={0} />
      <Glow color={COLORS.yellowGlow} size={width * 0.9} top={height * 0.62} left={width * 0.35} delay={2500} />
      {items.map((item) => (
        <FloatingCard key={item.key} item={item} clock={clock} width={width} height={height} />
      ))}
      <LinearGradient
        colors={['rgba(0,0,0,0.55)', 'transparent', 'transparent', 'rgba(0,0,0,0.6)']}
        locations={[0, 0.2, 0.8, 1]}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  item: { position: 'absolute', top: 0 },
  mini: {
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: 'rgba(0,0,0,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniRank: { fontWeight: '900', marginBottom: -4 },
  glow: { position: 'absolute' },
});
