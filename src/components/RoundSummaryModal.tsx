// Shown between rounds: who won the round, points added, eliminations, score sheet.
import { Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { COLORS } from '../constants/theme';
import { GameState } from '../logic/types';
import { GameButton } from './GameButton';
import { ScoreTable } from './ScoreTable';

interface Props {
  visible: boolean;
  state: GameState;
  onNext: () => void;
}

export function RoundSummaryModal({ visible, state, onNext }: Props) {
  const record = state.history[state.history.length - 1];
  if (!record) return null;
  const winner = state.players[record.winnerId];

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <Animated.View entering={ZoomIn.springify()} style={styles.box}>
          <ScrollView contentContainerStyle={styles.content}>
            <Text style={styles.kicker}>ROUND {record.round} OVER</Text>
            <Text style={styles.title}>{winner.isBot ? `${winner.name} wins the round` : 'You win the round!'}</Text>
            <Text style={styles.reason}>
              {record.reason === 'seven' ? 'Ended with the 7♥ — cards still in hand count.' : 'Played their last card.'}
            </Text>

            <View style={styles.list}>
              {state.players.map((p, i) => {
                const pts = record.points[i];
                if (pts === null) return null;
                const out = record.eliminated.includes(p.id);
                return (
                  <Animated.View key={p.id} entering={FadeInDown.delay(120 * i)} style={styles.item}>
                    <Text style={styles.itemName}>
                      {i === record.winnerId ? '★ ' : ''}
                      {p.name}
                    </Text>
                    <Text style={styles.itemPts}>+{pts}</Text>
                    <Text style={[styles.itemTotal, out && styles.outText]}>{p.score}</Text>
                    {out && <Text style={styles.outBadge}>OUT</Text>}
                  </Animated.View>
                );
              })}
            </View>

            {record.eliminated.length > 0 && (
              <Text style={styles.elim}>
                Eliminated (502+): {record.eliminated.map((id) => state.players[id].name).join(', ')}
              </Text>
            )}

            <Text style={styles.section}>Score sheet</Text>
            <ScoreTable state={state} />

            <GameButton title="Next round" onPress={onNext} style={styles.btn} />
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'center', padding: 16 },
  box: {
    maxHeight: '92%',
    backgroundColor: COLORS.surfaceSolid,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: COLORS.yellow,
    overflow: 'hidden',
  },
  content: { padding: 20, gap: 10 },
  kicker: { color: COLORS.red, fontWeight: '900', letterSpacing: 3, textAlign: 'center' },
  title: { color: COLORS.yellow, fontSize: 24, fontWeight: '900', textAlign: 'center' },
  reason: { color: COLORS.muted, textAlign: 'center', marginBottom: 4 },
  list: { gap: 6 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceLight,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  itemName: { flex: 1, color: COLORS.text, fontWeight: '800' },
  itemPts: { color: COLORS.red, fontWeight: '900', width: 56, textAlign: 'right' },
  itemTotal: { color: COLORS.yellow, fontWeight: '900', width: 56, textAlign: 'right' },
  outText: { color: COLORS.red },
  outBadge: {
    marginLeft: 8,
    color: '#fff',
    backgroundColor: COLORS.red,
    fontSize: 10,
    fontWeight: '900',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    overflow: 'hidden',
  },
  elim: { color: COLORS.red, fontWeight: '800', textAlign: 'center' },
  section: { color: COLORS.text, fontWeight: '900', marginTop: 8 },
  btn: { marginTop: 10 },
});
