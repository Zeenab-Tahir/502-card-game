// Victory animation: suit symbols raining down.
import { useEffect, useMemo } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { COLORS } from '../constants/theme';

const SYMBOLS = ['♠', '♥', '♦', '♣', '★'];
const PIECES = 26;

function Piece({ index, width, height }: { index: number; width: number; height: number }) {
  const cfg = useMemo(
    () => ({
      x: Math.random() * width,
      size: 18 + Math.random() * 22,
      duration: 2200 + Math.random() * 2000,
      delay: Math.random() * 1500,
      spin: (Math.random() > 0.5 ? 1 : -1) * (180 + Math.random() * 360),
      color: [COLORS.yellow, COLORS.red, COLORS.text][index % 3],
      symbol: SYMBOLS[index % SYMBOLS.length],
    }),
    [index, width],
  );
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withDelay(cfg.delay, withRepeat(withTiming(1, { duration: cfg.duration, easing: Easing.in(Easing.quad) }), -1));
  }, [cfg, t]);
  const style = useAnimatedStyle(() => ({
    opacity: t.value === 0 ? 0 : 1,
    transform: [{ translateY: -60 + t.value * (height + 120) }, { rotate: `${t.value * cfg.spin}deg` }],
  }));
  return (
    <Animated.View style={[styles.piece, { left: cfg.x }, style]}>
      <Text style={{ fontSize: cfg.size, color: cfg.color }}>{cfg.symbol}</Text>
    </Animated.View>
  );
}

export function SuitConfetti() {
  const { width, height } = useWindowDimensions();
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {Array.from({ length: PIECES }).map((_, i) => (
        <Piece key={i} index={i} width={width} height={height} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  piece: { position: 'absolute', top: 0 },
});
