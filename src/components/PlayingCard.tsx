// A single playing card (face up or face down) in three sizes.
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { COLORS } from '../constants/theme';
import { isRedSuit, SUIT_SYMBOL } from '../logic/deck';
import { isSevenOfHearts, isWild } from '../logic/rules';
import { Card } from '../logic/types';

export type CardSize = 'sm' | 'md' | 'lg';

export const CARD_SIZES: Record<CardSize, { w: number; h: number; rank: number; corner: number; center: number }> = {
  sm: { w: 30, h: 44, rank: 10, corner: 8, center: 14 },
  md: { w: 62, h: 90, rank: 16, corner: 12, center: 32 },
  lg: { w: 84, h: 122, rank: 21, corner: 15, center: 46 },
};

interface Props {
  card?: Card;
  faceDown?: boolean;
  size?: CardSize;
  playable?: boolean; // glowing yellow border
  dimmed?: boolean; // greyed out (cannot be played now)
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function CardBack({ size = 'md' }: { size?: CardSize }) {
  const s = CARD_SIZES[size];
  return (
    <View style={[styles.card, styles.back, { width: s.w, height: s.h, borderRadius: s.w * 0.12 }]}>
      <View style={[styles.backInner, { borderRadius: s.w * 0.08 }]}>
        {size !== 'sm' && (
          <>
            <Text style={[styles.backSuits, { fontSize: s.corner }]}>♠ ♥</Text>
            <Text style={[styles.backLogo, { fontSize: s.rank }]}>502</Text>
            <Text style={[styles.backSuits, { fontSize: s.corner }]}>♦ ♣</Text>
          </>
        )}
      </View>
    </View>
  );
}

export function PlayingCard({ card, faceDown, size = 'md', playable, dimmed, onPress, style }: Props) {
  const s = CARD_SIZES[size];

  let body;
  if (faceDown || !card) {
    body = <CardBack size={size} />;
  } else {
    const color = isRedSuit(card.suit) ? COLORS.cardRed : COLORS.cardBlack;
    const symbol = SUIT_SYMBOL[card.suit];
    const special = isWild(card);
    body = (
      <View
        style={[
          styles.card,
          styles.face,
          { width: s.w, height: s.h, borderRadius: s.w * 0.12 },
          special && styles.special,
          isSevenOfHearts(card) && styles.sevenHearts,
          playable && styles.playable,
          dimmed && styles.dimmed,
        ]}
      >
        <View style={styles.cornerTop}>
          <Text style={[styles.rank, { color, fontSize: s.rank }]}>{card.rank}</Text>
          <Text style={[{ color, fontSize: s.corner, marginTop: -3 }]}>{symbol}</Text>
        </View>
        <Text style={[{ color, fontSize: s.center }]}>{card.rank === 'J' ? '★' : symbol}</Text>
        <View style={styles.cornerBottom}>
          <Text style={[styles.rank, { color, fontSize: s.rank }]}>{card.rank}</Text>
          <Text style={[{ color, fontSize: s.corner, marginTop: -3 }]}>{symbol}</Text>
        </View>
      </View>
    );
  }

  if (!onPress) return <View style={style}>{body}</View>;
  return (
    <Pressable onPress={onPress} style={style} hitSlop={4}>
      {body}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.5,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 5,
  },
  face: {
    backgroundColor: COLORS.cardFace,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.2)',
  },
  special: { borderWidth: 2, borderColor: COLORS.yellow },
  sevenHearts: { borderWidth: 2, borderColor: COLORS.red, backgroundColor: '#FFF1F1' },
  playable: {
    borderWidth: 3,
    borderColor: COLORS.yellow,
    shadowColor: COLORS.yellow,
    shadowOpacity: 0.9,
    shadowRadius: 10,
  },
  dimmed: { opacity: 0.45 },
  cornerTop: { position: 'absolute', top: 3, left: 5, alignItems: 'center' },
  cornerBottom: { position: 'absolute', bottom: 3, right: 5, alignItems: 'center', transform: [{ rotate: '180deg' }] },
  rank: { fontWeight: '900' },
  back: {
    backgroundColor: COLORS.red,
    borderWidth: 2,
    borderColor: COLORS.yellow,
    padding: 3,
  },
  backInner: {
    flex: 1,
    alignSelf: 'stretch',
    backgroundColor: COLORS.redDark,
    borderWidth: 1,
    borderColor: COLORS.yellowLight,
    alignItems: 'center',
    justifyContent: 'space-evenly',
  },
  backLogo: { color: COLORS.yellow, fontWeight: '900', letterSpacing: 1 },
  backSuits: { color: 'rgba(255,224,130,0.7)' },
});
