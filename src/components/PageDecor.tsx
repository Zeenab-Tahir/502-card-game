// Background doodles that change per screen: line-art icons related to that
// page (big and small) peeking in from the edges, gently bobbing, plus a
// decorative strip along the bottom. Each screen renders it as its first
// child, so it sits behind that screen's content.
import { ComponentType, useEffect } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { COLORS } from '../constants/theme';
import * as I from './DecorIcons';

export type DecorPage = 'home' | 'setup' | 'game' | 'history';

const LINE = 'rgba(247, 247, 247, 0.8)'; // soft outline colour on the dark background

type Accent = 'y' | 'r';
interface Placement {
  Icon: ComponentType<I.IconProps>;
  side: 'l' | 'r';
  edge: number; // px from that side (negative = bleeds off screen)
  top: number; // 0..1 of screen height
  size: number;
  rot: number; // base rotation, degrees
  accent?: Accent;
  opacity?: number;
}

// Sizes mix big (70–110) and small (26–44) like a sticker sheet.
const PAGES: Record<DecorPage, Placement[]> = {
  home: [
    { Icon: I.CrownIcon, side: 'l', edge: -10, top: 0.04, size: 92, rot: -14 },
    { Icon: I.PlusIcon, side: 'l', edge: 34, top: 0.27, size: 30, rot: 0, accent: 'r' },
    { Icon: I.SpadeIcon, side: 'l', edge: -22, top: 0.44, size: 104, rot: 12 },
    { Icon: I.SparkleIcon, side: 'l', edge: 18, top: 0.7, size: 44, rot: 0 },
    { Icon: I.ChipIcon, side: 'r', edge: -18, top: 0.05, size: 100, rot: 10, accent: 'r' },
    { Icon: I.HeartIcon, side: 'r', edge: 30, top: 0.25, size: 38, rot: 14, accent: 'r' },
    { Icon: I.CardsIcon, side: 'r', edge: -14, top: 0.5, size: 96, rot: -8 },
    { Icon: I.PlusIcon, side: 'r', edge: 40, top: 0.72, size: 26, rot: 0, accent: 'r' },
    { Icon: I.SquiggleIcon, side: 'l', edge: 54, top: 0.84, size: 54, rot: 0 },
  ],
  setup: [
    { Icon: I.UserIcon, side: 'l', edge: -16, top: 0.08, size: 96, rot: -10 },
    { Icon: I.PlusIcon, side: 'l', edge: 30, top: 0.33, size: 28, rot: 0, accent: 'r' },
    { Icon: I.SlidersIcon, side: 'l', edge: -18, top: 0.5, size: 92, rot: 0 },
    { Icon: I.PencilIcon, side: 'r', edge: -8, top: 0.04, size: 84, rot: 6 },
    { Icon: I.RobotIcon, side: 'r', edge: -20, top: 0.3, size: 108, rot: 10, accent: 'r' },
    { Icon: I.SparkleIcon, side: 'r', edge: 24, top: 0.58, size: 40, rot: 0 },
    { Icon: I.TableIcon, side: 'r', edge: -24, top: 0.72, size: 100, rot: 0, accent: 'r' },
    { Icon: I.SquiggleIcon, side: 'l', edge: 20, top: 0.76, size: 50, rot: -10 },
  ],
  // The game table is busy, so fewer and fainter doodles.
  game: [
    { Icon: I.HourglassIcon, side: 'l', edge: -26, top: 0.14, size: 86, rot: -12, opacity: 0.65 },
    { Icon: I.DiamondIcon, side: 'l', edge: -20, top: 0.42, size: 70, rot: 10, accent: 'r', opacity: 0.65 },
    { Icon: I.PlusIcon, side: 'l', edge: 8, top: 0.6, size: 24, rot: 0, accent: 'r', opacity: 0.8 },
    { Icon: I.ChipIcon, side: 'r', edge: -28, top: 0.16, size: 90, rot: 14, opacity: 0.65 },
    { Icon: I.CycleIcon, side: 'r', edge: -18, top: 0.42, size: 72, rot: 0, accent: 'r', opacity: 0.65 },
    { Icon: I.BoltIcon, side: 'r', edge: 6, top: 0.6, size: 34, rot: 12, opacity: 0.8 },
    { Icon: I.ClubIcon, side: 'l', edge: -24, top: 0.88, size: 74, rot: -8, opacity: 0.6 },
    { Icon: I.StopwatchIcon, side: 'r', edge: -22, top: 0.88, size: 74, rot: 10, accent: 'r', opacity: 0.6 },
  ],
  history: [
    { Icon: I.TrophyIcon, side: 'l', edge: -14, top: 0.05, size: 96, rot: -10 },
    { Icon: I.PlusIcon, side: 'l', edge: 28, top: 0.3, size: 28, rot: 0, accent: 'r' },
    { Icon: I.CalendarIcon, side: 'l', edge: -22, top: 0.44, size: 90, rot: 8, accent: 'r' },
    { Icon: I.SquiggleIcon, side: 'l', edge: 14, top: 0.66, size: 50, rot: 0 },
    { Icon: I.TrendIcon, side: 'r', edge: -10, top: 0.04, size: 96, rot: 0 },
    { Icon: I.TargetIcon, side: 'r', edge: -20, top: 0.3, size: 88, rot: 0, accent: 'r' },
    { Icon: I.MedalIcon, side: 'r', edge: 18, top: 0.52, size: 44, rot: 12 },
    { Icon: I.BarChartIcon, side: 'r', edge: -18, top: 0.62, size: 84, rot: -6, accent: 'r' },
    { Icon: I.SparkleIcon, side: 'l', edge: 30, top: 0.12, size: 34, rot: 0 },
  ],
};

export function pageFromPath(pathname: string): DecorPage {
  if (pathname.startsWith('/setup')) return 'setup';
  if (pathname.startsWith('/game')) return 'game';
  if (pathname.startsWith('/history')) return 'history';
  return 'home';
}

function Doodle({ p, index, height }: { p: Placement; index: number; height: number }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withDelay(
      index * 350,
      withRepeat(withTiming(1, { duration: 3200 + (index % 4) * 700, easing: Easing.inOut(Easing.sin) }), -1, true),
    );
  }, [index, t]);

  const big = p.size >= 60;
  const style = useAnimatedStyle(() => ({
    transform: [
      { translateY: interpolate(t.value, [0, 1], big ? [-6, 6] : [-4, 4]) },
      { rotate: `${p.rot + interpolate(t.value, [0, 1], big ? [-4, 4] : [-10, 10])}deg` },
    ],
  }));

  const accent = p.accent === 'r' ? COLORS.red : COLORS.yellow;
  return (
    <Animated.View
      style={[
        styles.doodle,
        { top: p.top * height, opacity: p.opacity ?? (big ? 0.75 : 0.95) },
        p.side === 'l' ? { left: p.edge } : { right: p.edge },
        style,
      ]}
    >
      <p.Icon size={p.size} line={LINE} accent={accent} />
    </Animated.View>
  );
}

// Home: a dashed winding path with dots (a "journey" line).
function WavePath({ width }: { width: number }) {
  const h = 110;
  const pts: string[] = [];
  const steps = 40;
  for (let i = 0; i <= steps; i++) {
    const x = (i / steps) * width;
    const y = h * 0.55 + Math.sin((i / steps) * Math.PI * 3.2) * h * 0.3;
    pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  const dot = (f: number) => h * 0.55 + Math.sin(f * Math.PI * 3.2) * h * 0.3;
  return (
    <Svg width={width} height={h} style={styles.bottom}>
      <Path d={pts.join(' ')} stroke={COLORS.yellow} strokeWidth={4} strokeDasharray="16 12" strokeLinecap="round" fill="none" opacity={0.45} />
      <Circle cx={width * 0.16} cy={dot(0.16)} r={13} fill={COLORS.yellow} opacity={0.7} />
      <Circle cx={width * 0.5} cy={dot(0.5)} r={9} stroke={LINE} strokeWidth={3} fill="none" />
      <Circle cx={width * 0.82} cy={dot(0.82)} r={11} fill={COLORS.red} opacity={0.7} />
    </Svg>
  );
}

// History: equalizer-style bars with a red "now" line (like a score timeline).
function Bars({ width }: { width: number }) {
  const h = 90;
  const gap = 22;
  const count = Math.floor(width / gap);
  const split = Math.floor(count * 0.6);
  return (
    <Svg width={width} height={h} style={[styles.bottom, { opacity: 0.32 }]}>
      {Array.from({ length: count }, (_, i) => {
        const bh = 40 + ((i * 37) % 45);
        return (
          <Rect
            key={i}
            x={i * gap + 6}
            y={h - bh}
            width={10}
            height={bh + 6}
            rx={5}
            fill={i < split ? COLORS.yellow : LINE}
          />
        );
      })}
      <Line x1={split * gap + 1} y1={6} x2={split * gap + 1} y2={h} stroke={COLORS.red} strokeWidth={3} />
    </Svg>
  );
}

// Setup: a dashed rail of seats (one per possible player).
function SeatRail({ width }: { width: number }) {
  const h = 60;
  const seats = 6;
  return (
    <Svg width={width} height={h} style={[styles.bottom, { opacity: 0.6 }]}>
      <Line x1={0} y1={h / 2} x2={width} y2={h / 2} stroke={COLORS.yellow} strokeWidth={3} strokeDasharray="14 10" />
      {Array.from({ length: seats }, (_, i) => (
        <Circle
          key={i}
          cx={((i + 0.5) / seats) * width}
          cy={h / 2}
          r={i === 0 ? 11 : 8}
          fill={i === 0 ? COLORS.red : COLORS.bg}
          stroke={i === 0 ? COLORS.red : LINE}
          strokeWidth={3}
        />
      ))}
    </Svg>
  );
}

export function PageDecor({ page }: { page: DecorPage }) {
  const { width, height } = useWindowDimensions();
  return (
    <Animated.View
      key={page}
      entering={FadeIn.duration(600)}
      exiting={FadeOut.duration(250)}
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
    >
      {PAGES[page].map((p, i) => (
        <Doodle key={`${page}-${i}`} p={p} index={i} height={height} />
      ))}
      {page === 'home' && <WavePath width={width} />}
      {page === 'setup' && <SeatRail width={width} />}
      {page === 'history' && <Bars width={width} />}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  doodle: { position: 'absolute' },
  bottom: { position: 'absolute', bottom: 0, left: 0 },
});

