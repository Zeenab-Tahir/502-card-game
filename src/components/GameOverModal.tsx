// End of the game: winner, final standings, score sheet, replay buttons.
import { Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { BounceIn, FadeInUp } from 'react-native-reanimated';
import { COLORS } from '../constants/theme';
import { GameState } from '../logic/types';
import { lastFirebaseError } from '../services/history';
import { GameButton } from './GameButton';
import { ScoreTable } from './ScoreTable';
import { SuitConfetti } from './SuitConfetti';

export type SaveStatus = 'idle' | 'saving' | 'firebase' | 'local';

interface Props {
  visible: boolean;
  state: GameState;
  saveStatus: SaveStatus;
  onPlayAgain: () => void;
  onNewGame: () => void;
  onHistory: () => void;
}

const SAVE_TEXT: Record<SaveStatus, string> = {
  idle: '',
  saving: 'Saving result…',
  firebase: '✓ Result saved to Firebase',
  local: '✓ Result saved on this device',
};

export function GameOverModal({ visible, state, saveStatus, onPlayAgain, onNewGame, onHistory }: Props) {
  if (state.winnerId === null) return null;
  const winner = state.players[state.winnerId];
  const youWon = !winner.isBot;
  // Winner first, then everyone else by lowest total.
  const standings = [...state.players].sort((a, b) =>
    a.id === winner.id ? -1 : b.id === winner.id ? 1 : a.score - b.score,
  );

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        {youWon && <SuitConfetti />}
        <View style={styles.box}>
          <ScrollView contentContainerStyle={styles.content}>
            <Animated.Text entering={BounceIn.duration(900)} style={styles.trophy}>
              {youWon ? '🏆' : '🃏'}
            </Animated.Text>
            <Text style={[styles.title, !youWon && { color: COLORS.red }]}>{youWon ? 'YOU WIN!' : 'GAME OVER'}</Text>
            <Text style={styles.subtitle}>
              {youWon ? 'Last player standing under 502.' : `${winner.name} is the last player standing.`}
            </Text>

            <View style={styles.list}>
              {standings.map((p, i) => (
                <Animated.View key={p.id} entering={FadeInUp.delay(150 * i)} style={[styles.item, i === 0 && styles.first]}>
                  <Text style={[styles.place, i === 0 && { color: '#1A1200' }]}>{i + 1}</Text>
                  <Text style={[styles.itemName, i === 0 && { color: '#1A1200' }]}>
                    {p.name}
                    {p.isBot ? '' : ' (you)'}
                  </Text>
                  <Text style={[styles.itemScore, i === 0 && { color: '#1A1200' }]}>{p.score}</Text>
                </Animated.View>
              ))}
            </View>

            <Text style={styles.section}>Score sheet · {state.history.length} rounds</Text>
            <ScoreTable state={state} />

            <Text style={styles.saved}>
              {SAVE_TEXT[saveStatus]}
              {saveStatus === 'local' && lastFirebaseError ? `\n(Firebase: ${lastFirebaseError})` : ''}
            </Text>

            <GameButton title="Play again" onPress={onPlayAgain} />
            <View style={styles.row}>
              <GameButton title="New game" variant="ghost" small onPress={onNewGame} style={styles.half} />
              <GameButton title="History" variant="danger" small onPress={onHistory} style={styles.half} />
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.82)', justifyContent: 'center', padding: 16 },
  box: {
    maxHeight: '94%',
    backgroundColor: COLORS.surfaceSolid,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: COLORS.yellow,
    overflow: 'hidden',
  },
  content: { padding: 20, gap: 10 },
  trophy: { fontSize: 64, textAlign: 'center' },
  title: { color: COLORS.yellow, fontSize: 36, fontWeight: '900', textAlign: 'center', letterSpacing: 2 },
  subtitle: { color: COLORS.muted, textAlign: 'center' },
  list: { gap: 6, marginTop: 6 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceLight,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    gap: 12,
  },
  first: { backgroundColor: COLORS.yellow },
  place: { color: COLORS.red, fontWeight: '900', fontSize: 18, width: 20 },
  itemName: { flex: 1, color: COLORS.text, fontWeight: '800' },
  itemScore: { color: COLORS.yellow, fontWeight: '900' },
  section: { color: COLORS.text, fontWeight: '900', marginTop: 8 },
  saved: { color: COLORS.muted, textAlign: 'center', fontSize: 12, minHeight: 16 },
  row: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
});
