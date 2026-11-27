// Line-art icons used as background decoration (see PageDecor.tsx).
// Every icon is drawn in a 48×48 box: an outline in `line` plus a filled
// accent in `accent` (yellow or red), like a sticker / doodle style.
import Svg, { Circle, G, Line, Path, Rect } from 'react-native-svg';

export interface IconProps {
  size: number;
  line: string;
  accent: string;
}

const SW = 2.6; // stroke width

function Box({ size, children }: { size: number; children: React.ReactNode }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      {children}
    </Svg>
  );
}

const stroke = (c: string) => ({ stroke: c, strokeWidth: SW, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const });

// ---------- shared ----------
export function PlusIcon({ size, accent }: IconProps) {
  return (
    <Box size={size}>
      <Line x1={24} y1={10} x2={24} y2={38} {...stroke(accent)} strokeWidth={3.2} />
      <Line x1={10} y1={24} x2={38} y2={24} {...stroke(accent)} strokeWidth={3.2} />
    </Box>
  );
}

export function SparkleIcon({ size, accent }: IconProps) {
  return (
    <Box size={size}>
      <Path d="M20 8 C21 19 25 23 36 24 C25 25 21 29 20 40 C19 29 15 25 4 24 C15 23 19 19 20 8 Z" fill={accent} />
      <Path d="M38 4 C38.5 8 40 9.5 44 10 C40 10.5 38.5 12 38 16 C37.5 12 36 10.5 32 10 C36 9.5 37.5 8 38 4 Z" fill={accent} />
      <Path d="M39 33 C39.4 36 40.6 37.2 43.5 37.5 C40.6 37.8 39.4 39 39 42 C38.6 39 37.4 37.8 34.5 37.5 C37.4 37.2 38.6 36 39 33 Z" fill={accent} />
    </Box>
  );
}

export function SquiggleIcon({ size, accent }: IconProps) {
  return (
    <Box size={size}>
      <Path d="M3 28 C9 16 15 16 20 25 C25 34 31 34 36 25 C39 20 42 19 45 21" {...stroke(accent)} strokeWidth={3.2} />
    </Box>
  );
}

// ---------- card suits & cards ----------
export function SpadeIcon({ size, line, accent }: IconProps) {
  return (
    <Box size={size}>
      <Path
        d="M24 5 C18 15 6 21 6 30 C6 36 12 39 18 36 C20 35 22 33 23 31 L20 43 H28 L25 31 C26 33 28 35 30 36 C36 39 42 36 42 30 C42 21 30 15 24 5 Z"
        {...stroke(line)}
      />
      <Path d="M24 13 C21 18 14 22 14 28" {...stroke(accent)} />
    </Box>
  );
}

export function HeartIcon({ size, line, accent }: IconProps) {
  return (
    <Box size={size}>
      <Path d="M24 41 C10 31 4 23 8 14 C12 7 21 8 24 15 C27 8 36 7 40 14 C44 23 38 31 24 41 Z" fill={accent} opacity={0.85} />
      <Path d="M24 41 C10 31 4 23 8 14 C12 7 21 8 24 15 C27 8 36 7 40 14 C44 23 38 31 24 41 Z" {...stroke(line)} />
    </Box>
  );
}

export function DiamondIcon({ size, line, accent }: IconProps) {
  return (
    <Box size={size}>
      <Path d="M24 4 L40 24 L24 44 L8 24 Z" {...stroke(line)} />
      <Path d="M24 13 L32 24 L24 35 L16 24 Z" fill={accent} />
    </Box>
  );
}

export function ClubIcon({ size, line, accent }: IconProps) {
  return (
    <Box size={size}>
      <Circle cx={24} cy={14} r={8} {...stroke(line)} />
      <Circle cx={14} cy={27} r={8} {...stroke(line)} />
      <Circle cx={34} cy={27} r={8} {...stroke(line)} />
      <Path d="M24 26 L20 43 H28 Z" fill={accent} />
    </Box>
  );
}

export function CardsIcon({ size, line, accent }: IconProps) {
  return (
    <Box size={size}>
      <Rect x={8} y={9} width={20} height={29} rx={3} {...stroke(line)} transform="rotate(-14 18 23)" />
      <Rect x={20} y={10} width={20} height={29} rx={3} fill={accent} transform="rotate(10 30 24)" />
      <Rect x={20} y={10} width={20} height={29} rx={3} {...stroke(line)} transform="rotate(10 30 24)" />
      <Path d="M30 30 C26 27 25 24 27 22 C28.5 20.5 30 21.5 30 23 C30 21.5 31.5 20.5 33 22 C35 24 34 27 30 30 Z" fill={line} transform="rotate(10 30 24)" />
    </Box>
  );
}

export function ChipIcon({ size, line, accent }: IconProps) {
  const ticks = [0, 45, 90, 135, 180, 225, 270, 315];
  return (
    <Box size={size}>
      <Circle cx={24} cy={24} r={19} {...stroke(line)} />
      <G>
        {ticks.map((a) => (
          <Line key={a} x1={24} y1={5.5} x2={24} y2={11} {...stroke(accent)} strokeWidth={3.4} transform={`rotate(${a} 24 24)`} />
        ))}
      </G>
      <Circle cx={24} cy={24} r={10} {...stroke(line)} />
      <Circle cx={24} cy={24} r={4.5} fill={accent} />
    </Box>
  );
}

export function CrownIcon({ size, line, accent }: IconProps) {
  return (
    <Box size={size}>
      <Path d="M8 34 L6 15 L17 23 L24 9 L31 23 L42 15 L40 34 Z" fill={accent} opacity={0.9} />
      <Path d="M8 34 L6 15 L17 23 L24 9 L31 23 L42 15 L40 34 Z" {...stroke(line)} />
      <Rect x={8} y={36} width={32} height={6} rx={2} {...stroke(line)} />
      <Circle cx={6} cy={13} r={2.6} fill={line} />
      <Circle cx={24} cy={7} r={2.6} fill={line} />
      <Circle cx={42} cy={13} r={2.6} fill={line} />
    </Box>
  );
}

// ---------- setup ----------
export function UserIcon({ size, line, accent }: IconProps) {
  return (
    <Box size={size}>
      <Circle cx={24} cy={16} r={8} fill={accent} />
      <Circle cx={24} cy={16} r={8} {...stroke(line)} />
      <Path d="M8 42 C8 32 15 27 24 27 C33 27 40 32 40 42" {...stroke(line)} />
    </Box>
  );
}

export function RobotIcon({ size, line, accent }: IconProps) {
  return (
    <Box size={size}>
      <Line x1={24} y1={15} x2={24} y2={9} {...stroke(line)} />
      <Circle cx={24} cy={7} r={2.8} fill={accent} />
      <Rect x={10} y={15} width={28} height={23} rx={6} {...stroke(line)} />
      <Circle cx={18} cy={25} r={3.2} fill={accent} />
      <Circle cx={30} cy={25} r={3.2} fill={accent} />
      <Line x1={19} y1={32} x2={29} y2={32} {...stroke(line)} />
      <Line x1={6} y1={23} x2={6} y2={30} {...stroke(line)} />
      <Line x1={42} y1={23} x2={42} y2={30} {...stroke(line)} />
    </Box>
  );
}

export function PencilIcon({ size, line, accent }: IconProps) {
  return (
    <Box size={size}>
      <Path d="M33 7 L41 15 L18 38 L10 30 Z" fill={accent} />
      <Path d="M33 7 L41 15 L18 38 L10 30 Z" {...stroke(line)} />
      <Path d="M10 30 L18 38 L7 41 Z" {...stroke(line)} />
      <Line x1={29} y1={11} x2={37} y2={19} {...stroke(line)} />
    </Box>
  );
}

export function SlidersIcon({ size, line, accent }: IconProps) {
  return (
    <Box size={size}>
      <Line x1={6} y1={12} x2={42} y2={12} {...stroke(line)} />
      <Line x1={6} y1={24} x2={42} y2={24} {...stroke(line)} />
      <Line x1={6} y1={36} x2={42} y2={36} {...stroke(line)} />
      <Rect x={12} y={8} width={9} height={8} rx={2} fill={accent} />
      <Rect x={27} y={20} width={9} height={8} rx={2} fill={accent} />
      <Rect x={15} y={32} width={9} height={8} rx={2} fill={accent} />
      <Line x1={30} y1={4} x2={30} y2={44} {...stroke(line)} strokeWidth={1.6} opacity={0.6} />
    </Box>
  );
}

export function TableIcon({ size, line, accent }: IconProps) {
  const seats = [0, 72, 144, 216, 288];
  return (
    <Box size={size}>
      <Circle cx={24} cy={24} r={11} fill={accent} opacity={0.85} />
      <Circle cx={24} cy={24} r={11} {...stroke(line)} />
      {seats.map((a) => (
        <Circle key={a} cx={24} cy={5.5} r={3.8} {...stroke(line)} transform={`rotate(${a} 24 24)`} />
      ))}
    </Box>
  );
}

// ---------- game ----------
export function HourglassIcon({ size, line, accent }: IconProps) {
  return (
    <Box size={size}>
      <Line x1={11} y1={5} x2={37} y2={5} {...stroke(line)} />
      <Line x1={11} y1={43} x2={37} y2={43} {...stroke(line)} />
      <Path d="M14 5 C14 16 22 19 22 24 C22 29 14 32 14 43 H34 C34 32 26 29 26 24 C26 19 34 16 34 5 Z" {...stroke(line)} />
      <Path d="M17 41 L24 33 L31 41 Z" fill={accent} />
      <Path d="M19 12 H29 L24 18 Z" fill={accent} />
    </Box>
  );
}

export function CycleIcon({ size, line, accent }: IconProps) {
  return (
    <Box size={size}>
      <Path d="M38 20 A15 15 0 0 0 11 16" {...stroke(line)} />
      <Path d="M10 8 L10 16 L18 16" {...stroke(line)} />
      <Path d="M10 28 A15 15 0 0 0 37 32" {...stroke(accent)} />
      <Path d="M38 40 L38 32 L30 32" {...stroke(accent)} />
    </Box>
  );
}

export function BoltIcon({ size, line, accent }: IconProps) {
  return (
    <Box size={size}>
      <Path d="M28 4 L12 27 H23 L20 44 L37 19 H26 Z" fill={accent} />
      <Path d="M28 4 L12 27 H23 L20 44 L37 19 H26 Z" {...stroke(line)} />
    </Box>
  );
}

export function StopwatchIcon({ size, line, accent }: IconProps) {
  return (
    <Box size={size}>
      <Circle cx={24} cy={27} r={16} {...stroke(line)} />
      <Line x1={20} y1={5} x2={28} y2={5} {...stroke(line)} />
      <Line x1={24} y1={5} x2={24} y2={11} {...stroke(line)} />
      <Line x1={24} y1={27} x2={31} y2={34} {...stroke(accent)} strokeWidth={3.4} />
      <Circle cx={24} cy={27} r={2.6} fill={accent} />
    </Box>
  );
}

// ---------- history ----------
export function TrophyIcon({ size, line, accent }: IconProps) {
  return (
    <Box size={size}>
      <Path d="M14 7 H34 V18 C34 26 29 31 24 31 C19 31 14 26 14 18 Z" fill={accent} />
      <Path d="M14 7 H34 V18 C34 26 29 31 24 31 C19 31 14 26 14 18 Z" {...stroke(line)} />
      <Path d="M14 11 H7 C7 19 10 23 15 23" {...stroke(line)} />
      <Path d="M34 11 H41 C41 19 38 23 33 23" {...stroke(line)} />
      <Line x1={24} y1={31} x2={24} y2={37} {...stroke(line)} />
      <Rect x={15} y={37} width={18} height={6} rx={2} {...stroke(line)} />
    </Box>
  );
}

export function BarChartIcon({ size, line, accent }: IconProps) {
  return (
    <Box size={size}>
      <Path d="M6 5 V42 H44" {...stroke(line)} />
      <Rect x={12} y={26} width={7} height={13} rx={1.5} {...stroke(line)} />
      <Rect x={23} y={17} width={7} height={22} rx={1.5} fill={accent} />
      <Rect x={34} y={9} width={7} height={30} rx={1.5} {...stroke(line)} />
    </Box>
  );
}

export function TrendIcon({ size, line, accent }: IconProps) {
  return (
    <Box size={size}>
      <Path d="M5 5 V42 H44" {...stroke(line)} />
      <Path d="M10 34 L20 23 L27 29 L41 13" {...stroke(accent)} strokeWidth={3.4} />
      <Path d="M32 13 H41 V22" {...stroke(accent)} strokeWidth={3.4} />
    </Box>
  );
}

export function CalendarIcon({ size, line, accent }: IconProps) {
  return (
    <Box size={size}>
      <Rect x={6} y={10} width={36} height={32} rx={4} {...stroke(line)} />
      <Line x1={6} y1={19} x2={42} y2={19} {...stroke(line)} />
      <Line x1={15} y1={5} x2={15} y2={13} {...stroke(line)} />
      <Line x1={33} y1={5} x2={33} y2={13} {...stroke(line)} />
      <Rect x={12} y={24} width={6} height={5} rx={1} fill={line} opacity={0.6} />
      <Rect x={21} y={24} width={6} height={5} rx={1} fill={accent} />
      <Rect x={30} y={24} width={6} height={5} rx={1} fill={line} opacity={0.6} />
      <Rect x={12} y={32} width={6} height={5} rx={1} fill={line} opacity={0.6} />
      <Rect x={21} y={32} width={6} height={5} rx={1} fill={line} opacity={0.6} />
    </Box>
  );
}

export function MedalIcon({ size, line, accent }: IconProps) {
  return (
    <Box size={size}>
      <Path d="M15 4 L21 20" {...stroke(line)} />
      <Path d="M33 4 L27 20" {...stroke(line)} />
      <Circle cx={24} cy={31} r={12} fill={accent} />
      <Circle cx={24} cy={31} r={12} {...stroke(line)} />
      <Path d="M24 24 L26 29 H31 L27 32 L28.5 37 L24 34 L19.5 37 L21 32 L17 29 H22 Z" fill={line} />
    </Box>
  );
}

export function TargetIcon({ size, line, accent }: IconProps) {
  return (
    <Box size={size}>
      <Circle cx={24} cy={24} r={19} {...stroke(line)} />
      <Circle cx={24} cy={24} r={12} {...stroke(line)} />
      <Circle cx={24} cy={24} r={6} fill={accent} />
    </Box>
  );
}
