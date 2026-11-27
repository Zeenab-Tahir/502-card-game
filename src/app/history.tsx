// BONUS: list of past games loaded from Firebase Firestore (or the device as a fallback).
import { useCallback, useState } from 'react';
import { router, useFocusEffect } from 'expo-router';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { PageDecor } from '../components/PageDecor';
import { COLORS } from '../constants/theme';
import { GameRecord, HistorySource, isFirebaseConfigured, loadGameRecords } from '../services/history';

function formatDate(ms: number) {
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} · ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function HistoryScreen() {
  const [records, setRecords] = useState<GameRecord[]>([]);
  const [source, setSource] = useState<HistorySource>('local');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const result = await loadGameRecords();
    setRecords(result.records);
    setSource(result.source);
  }, []);

  // Reload every time the screen is opened.
  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      load().finally(() => setLoading(false));
    }, [load]),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const wins = records.filter((r) => r.humanWon).length;
  const winRate = records.length ? Math.round((wins / records.length) * 100) : 0;

  return (
    <SafeAreaView style={styles.safe}>
      <PageDecor page="history" />
      <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} hitSlop={10}>
        <Text style={styles.back}>‹ Back</Text>
      </Pressable>
      <Text style={styles.title}>Score history</Text>

      <View style={[styles.source, source === 'firebase' ? styles.sourceCloud : styles.sourceLocal]}>
        <Text style={styles.sourceText}>
          {source === 'firebase'
            ? '☁ Synced with Firebase Firestore'
            : isFirebaseConfigured
              ? '⚠ Could not reach Firebase — showing games saved on this device'
              : '📱 Saved on this device (add Firebase keys in src/services/firebaseConfig.ts)'}
        </Text>
      </View>

      <View style={styles.stats}>
        <View style={styles.stat}>
          <Text style={styles.statNum}>{records.length}</Text>
          <Text style={styles.statLabel}>Played</Text>
        </View>
        <View style={styles.stat}>
          <Text style={[styles.statNum, { color: COLORS.yellow }]}>{wins}</Text>
          <Text style={styles.statLabel}>Won</Text>
        </View>
        <View style={styles.stat}>
          <Text style={[styles.statNum, { color: COLORS.red }]}>{winRate}%</Text>
          <Text style={styles.statLabel}>Win rate</Text>
        </View>
      </View>

      {loading ? (
        <ActivityIndicator color={COLORS.yellow} size="large" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={records}
          keyExtractor={(r) => r.id}
          contentContainerStyle={{ gap: 12, paddingBottom: 30 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.yellow} />}
          ListEmptyComponent={
            <Text style={styles.empty}>No games yet. Finish a game and it will show up here.</Text>
          }
          renderItem={({ item, index }) => (
            <Animated.View entering={FadeInDown.delay(Math.min(index, 8) * 70)} style={styles.card}>
              <View style={styles.cardHead}>
                <Text style={styles.date}>{formatDate(item.playedAt)}</Text>
                <Text style={[styles.badge, item.humanWon ? styles.win : styles.loss]}>
                  {item.humanWon ? 'WIN' : 'LOSS'}
                </Text>
              </View>
              <Text style={styles.winner}>
                🏆 {item.winnerName} · {item.rounds} round{item.rounds === 1 ? '' : 's'}
              </Text>
              <View style={styles.players}>
                {[...item.players]
                  .sort((a, b) => a.score - b.score)
                  .map((p, i) => (
                    <View key={`${p.name}-${i}`} style={[styles.pChip, !p.isBot && styles.pChipYou]}>
                      <Text style={[styles.pName, p.eliminated && styles.pOut]}>{p.name}</Text>
                      <Text style={styles.pScore}>{p.score}</Text>
                    </View>
                  ))}
              </View>
            </Animated.View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, paddingHorizontal: 16, paddingTop: 10 },
  back: { color: COLORS.yellow, fontSize: 18, fontWeight: '800' },
  title: { color: COLORS.yellow, fontSize: 32, fontWeight: '900', marginTop: 8 },
  source: { borderRadius: 12, padding: 10, marginTop: 10 },
  sourceCloud: { backgroundColor: 'rgba(255,193,7,0.15)' },
  sourceLocal: { backgroundColor: 'rgba(225,29,46,0.18)' },
  sourceText: { color: COLORS.text, fontSize: 12, fontWeight: '600' },
  stats: { flexDirection: 'row', gap: 10, marginVertical: 14 },
  stat: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    paddingVertical: 12,
  },
  statNum: { color: COLORS.text, fontSize: 26, fontWeight: '900' },
  statLabel: { color: COLORS.muted, fontSize: 11, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1 },
  empty: { color: COLORS.muted, textAlign: 'center', marginTop: 40 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: 'rgba(225,29,46,0.4)',
    padding: 14,
    gap: 8,
  },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  date: { color: COLORS.muted, fontSize: 12, fontWeight: '700' },
  badge: { fontWeight: '900', fontSize: 11, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, overflow: 'hidden' },
  win: { backgroundColor: COLORS.yellow, color: '#1A1200' },
  loss: { backgroundColor: COLORS.red, color: '#fff' },
  winner: { color: COLORS.text, fontWeight: '800', fontSize: 15 },
  players: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  pChip: { flexDirection: 'row', gap: 6, backgroundColor: COLORS.surfaceLight, borderRadius: 10, paddingHorizontal: 9, paddingVertical: 4 },
  pChipYou: { borderWidth: 1, borderColor: COLORS.yellow },
  pName: { color: COLORS.text, fontSize: 12, fontWeight: '700' },
  pOut: { color: COLORS.muted, textDecorationLine: 'line-through' },
  pScore: { color: COLORS.yellow, fontSize: 12, fontWeight: '900' },
});
