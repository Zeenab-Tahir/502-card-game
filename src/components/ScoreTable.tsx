// Round-by-round score sheet: one row per round, one column per player.
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../constants/theme';
import { GameState } from '../logic/types';

const COL = 68;

export function ScoreTable({ state }: { state: GameState }) {
  const { players, history } = state;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <View>
        <View style={[styles.row, styles.header]}>
          <Text style={[styles.cell, styles.roundCell, styles.headText]}>Rnd</Text>
          {players.map((p) => (
            <Text key={p.id} style={[styles.cell, styles.headText]} numberOfLines={1}>
              {p.name}
            </Text>
          ))}
        </View>
        {history.map((r) => (
          <View key={r.round} style={styles.row}>
            <Text style={[styles.cell, styles.roundCell, styles.muted]}>{r.round}</Text>
            {r.points.map((pts, i) => (
              <Text
                key={i}
                style={[
                  styles.cell,
                  pts === null ? styles.muted : styles.value,
                  r.winnerId === i && styles.winner,
                ]}
              >
                {pts === null ? '—' : r.winnerId === i ? `★${pts}` : `+${pts}`}
              </Text>
            ))}
          </View>
        ))}
        <View style={[styles.row, styles.totalRow]}>
          <Text style={[styles.cell, styles.roundCell, styles.headText]}>Total</Text>
          {players.map((p) => (
            <Text key={p.id} style={[styles.cell, styles.total, p.eliminated && styles.out]}>
              {p.score}
            </Text>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.06)' },
  header: { borderBottomColor: COLORS.yellow },
  totalRow: { borderTopWidth: 1, borderTopColor: COLORS.yellow, borderBottomWidth: 0 },
  cell: { width: COL, paddingVertical: 6, textAlign: 'center', fontSize: 13 },
  roundCell: { width: 46 },
  headText: { color: COLORS.yellow, fontWeight: '900' },
  value: { color: COLORS.text },
  muted: { color: COLORS.muted },
  winner: { color: COLORS.yellow, fontWeight: '900' },
  total: { color: COLORS.text, fontWeight: '900', fontSize: 15 },
  out: { color: COLORS.red, textDecorationLine: 'line-through' },
});
