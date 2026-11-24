// Shown after you choose to play a Jack: pick the suit the next player must follow.
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { COLORS } from '../constants/theme';
import { isRedSuit, SUIT_NAME, SUIT_SYMBOL, SUITS } from '../logic/deck';
import { Suit } from '../logic/types';
import { GameButton } from './GameButton';

interface Props {
  visible: boolean;
  onPick: (suit: Suit) => void;
  onCancel: () => void;
}

export function SuitPickerModal({ visible, onPick, onCancel }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <Animated.View entering={ZoomIn.springify()} style={styles.box}>
          <Text style={styles.title}>Jack is wild!</Text>
          <Text style={styles.subtitle}>Choose the suit the next player must follow</Text>
          <View style={styles.grid}>
            {SUITS.map((suit) => (
              <Pressable
                key={suit}
                onPress={() => onPick(suit)}
                style={({ pressed }) => [
                  styles.suit,
                  isRedSuit(suit) ? styles.redSuit : styles.blackSuit,
                  pressed && { transform: [{ scale: 0.92 }] },
                ]}
              >
                <Text style={[styles.symbol, { color: isRedSuit(suit) ? COLORS.text : COLORS.yellow }]}>
                  {SUIT_SYMBOL[suit]}
                </Text>
                <Text style={styles.suitName}>{SUIT_NAME[suit]}</Text>
              </Pressable>
            ))}
          </View>
          <GameButton title="Cancel" variant="ghost" small onPress={onCancel} />
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', alignItems: 'center', justifyContent: 'center', padding: 20 },
  box: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: COLORS.surfaceSolid,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: COLORS.yellow,
    padding: 22,
    alignItems: 'center',
    gap: 14,
  },
  title: { color: COLORS.yellow, fontSize: 26, fontWeight: '900' },
  subtitle: { color: COLORS.muted, textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center' },
  suit: {
    width: 130,
    height: 100,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  redSuit: { backgroundColor: COLORS.red, borderColor: COLORS.yellow },
  blackSuit: { backgroundColor: '#000', borderColor: COLORS.red },
  symbol: { fontSize: 44 },
  suitName: { color: COLORS.text, fontWeight: '800', marginTop: 2 },
});
