// The game table: opponents on top, draw & discard piles in the middle, your hand at the bottom.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeOutUp,
  LinearTransition,
  ZoomIn,
} from 'react-native-reanimated';
import { ConfirmModal } from '../components/ConfirmModal';
import { GameButton } from '../components/GameButton';
import { GameOverModal, SaveStatus } from '../components/GameOverModal';
import { OpponentSeat } from '../components/OpponentSeat';
import { PlayingCard } from '../components/PlayingCard';
import { RoundSummaryModal } from '../components/RoundSummaryModal';
import { SuitPickerModal } from '../components/SuitPickerModal';
import { PageDecor } from '../components/PageDecor';
import { BOT_NAMES, COLORS } from '../constants/theme';
import { useGame } from '../hooks/useGame';
import { isRedSuit, sortHand, SUIT_NAME, SUIT_SYMBOL } from '../logic/deck';
import { topCard } from '../logic/engine';
import { canPlayCard, isJack } from '../logic/rules';
import { handPoints, TARGET_SCORE } from '../logic/scoring';
import { Card, PlayerSetup, Suit } from '../logic/types';
import { buildRecord, saveGameRecord } from '../services/history';

const HUMAN = 0; // the human is always player 0

function buildSetup(name: string | undefined, bots: number): PlayerSetup[] {
  const count = Number.isFinite(bots) ? Math.min(5, Math.max(1, Math.round(bots))) : 3;
  return [
    { name: name || 'You', isBot: false },
    ...BOT_NAMES.slice(0, count).map((n) => ({ name: n, isBot: true })),
  ];
}

export default function GameScreen() {
  const params = useLocalSearchParams<{ name?: string; bots?: string }>();
  const setup = useMemo(() => buildSetup(params.name, Number(params.bots)), [params.name, params.bots]);
  const { state, dispatch } = useGame(setup);

  const [jackToPlay, setJackToPlay] = useState<Card | null>(null);
  const [confirm, setConfirm] = useState<'restart' | 'leave' | null>(null);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const savedGameId = useRef<string | null>(null);
  // The game-over box is a Modal, which always sits on top of everything, so it
  // has to be closed before going to another screen or it would cover it.
  const [gameOverHidden, setGameOverHidden] = useState(false);

  // Coming back to this screen (e.g. Back from History) shows the result again.
  useFocusEffect(useCallback(() => setGameOverHidden(false), []));

  const leaveGameOver = (go: () => void) => {
    setGameOverHidden(true);
    setTimeout(go, 150); // let the modal close first
  };

  const me = state.players[HUMAN];
  const top = topCard(state);
  const previous = state.discard.length > 1 ? state.discard[state.discard.length - 2] : null;
  const isMyTurn = state.phase === 'playing' && state.current === HUMAN && !me.eliminated;
  const opponents = state.players.filter((p) => p.id !== HUMAN);
  const hand = useMemo(() => sortHand(me.hand), [me.hand]);

  // Save the result once when the game ends (BONUS: score history).
  useEffect(() => {
    if (state.phase !== 'gameOver' || savedGameId.current === state.gameId) return;
    savedGameId.current = state.gameId;
    setSaveStatus('saving');
    saveGameRecord(buildRecord(state))
      .then(setSaveStatus)
      .catch(() => setSaveStatus('idle'));
  }, [state]);

  const canPlay = (c: Card) => isMyTurn && canPlayCard(c, top, state.activeSuit, state.pending);

  const onCardPress = (c: Card) => {
    if (!canPlay(c)) return;
    if (isJack(c)) setJackToPlay(c); // ask for the suit first
    else dispatch({ type: 'MOVE', player: HUMAN, move: { type: 'play', cardId: c.id } });
  };

  const onPickSuit = (suit: Suit) => {
    if (jackToPlay) dispatch({ type: 'MOVE', player: HUMAN, move: { type: 'play', cardId: jackToPlay.id, suit } });
    setJackToPlay(null);
  };

  const onDrawOrAccept = () => {
    if (!isMyTurn) return;
    dispatch({ type: 'MOVE', player: HUMAN, move: state.pending ? { type: 'accept' } : { type: 'draw' } });
  };

  const restart = () => {
    setConfirm(null);
    setSaveStatus('idle');
    dispatch({ type: 'RESTART', setup });
  };

  // ---- labels
  let actionLabel = 'Draw card';
  if (state.pending?.kind === 'draw') actionLabel = `Take +${state.pending.amount}`;
  if (state.pending?.kind === 'skip') actionLabel = 'Accept skip';

  let pendingText = '';
  if (state.pending?.kind === 'draw' && state.pending.source === '2')
    pendingText = `+${state.pending.amount} stack! Add a 2 or draw them all`;
  if (state.pending?.kind === 'draw' && state.pending.source === 'A')
    pendingText = '+5 from A♠! Pass it with any Ace or draw 5';
  if (state.pending?.kind === 'skip') pendingText = 'Skip! Play an 8 to pass it on';

  let turnText = `${state.players[state.current].name}'s turn`;
  if (isMyTurn) turnText = 'YOUR TURN';
  if (me.eliminated) turnText = "You're out — the bots finish the game";

  const playableCount = hand.filter(canPlay).length;
  const scorePct = Math.min(1, me.score / TARGET_SCORE);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <PageDecor page="game" />
      {/* Top bar */}
      <View style={styles.topBar}>
        <GameButton title="⌂ Home" variant="ghost" small onPress={() => setConfirm('leave')} />
        <View style={styles.roundBox}>
          <Text style={styles.roundLabel}>ROUND</Text>
          <Text style={styles.roundNum}>{state.round}</Text>
        </View>
        <GameButton title="↻ Restart" variant="danger" small onPress={() => setConfirm('restart')} />
      </View>

      {/* Opponents */}
      <View style={styles.opponents}>
        {opponents.map((p) => (
          <OpponentSeat key={p.id} player={p} active={state.phase === 'playing' && state.current === p.id} />
        ))}
      </View>

      {/* Table */}
      <View style={styles.table}>
        <View style={styles.piles}>
          <Pressable onPress={onDrawOrAccept} disabled={!isMyTurn} style={styles.pileCol}>
            <View>
              {state.drawPile.length > 1 && (
                <View style={styles.pileShadow}>
                  <PlayingCard faceDown size="lg" />
                </View>
              )}
              {state.drawPile.length > 0 ? (
                <PlayingCard faceDown size="lg" playable={isMyTurn} />
              ) : (
                <View style={styles.emptyPile}>
                  <Text style={styles.emptyText}>empty</Text>
                </View>
              )}
            </View>
            <Text style={styles.pileLabel}>Draw · {state.drawPile.length}</Text>
          </Pressable>

          <View style={styles.pileCol}>
            <View>
              {previous && (
                <View style={[styles.pileShadow, { transform: [{ rotate: '-10deg' }] }]}>
                  <PlayingCard card={previous} size="lg" />
                </View>
              )}
              <Animated.View key={top.id + state.discard.length} entering={ZoomIn.springify().damping(14)}>
                <PlayingCard card={top} size="lg" />
              </Animated.View>
            </View>
            <View style={[styles.suitBadge, isJack(top) && styles.suitBadgeCalled]}>
              <Text style={[styles.suitBadgeText, { color: isRedSuit(state.activeSuit) ? COLORS.red : COLORS.yellow }]}>
                {SUIT_SYMBOL[state.activeSuit]}
              </Text>
              <Text style={styles.suitBadgeLabel}>
                {isJack(top) ? `Called: ${SUIT_NAME[state.activeSuit]}` : SUIT_NAME[state.activeSuit]}
              </Text>
            </View>
          </View>
        </View>

        {pendingText ? (
          <Animated.View key={pendingText} entering={ZoomIn} style={styles.pending}>
            <Text style={styles.pendingText}>{pendingText}</Text>
          </Animated.View>
        ) : null}

        <Animated.Text key={state.turnId} entering={FadeIn.duration(250)} style={styles.message} numberOfLines={2}>
          {state.message}
        </Animated.Text>
      </View>

      {/* Your area */}
      <View style={[styles.myArea, isMyTurn && styles.myAreaActive]}>
        <View style={styles.myHeader}>
          <Text style={[styles.turn, isMyTurn && styles.turnActive]}>{turnText}</Text>
          <Text style={styles.myScore}>
            {me.score} / {TARGET_SCORE}
          </Text>
        </View>
        <View style={styles.bar}>
          <View
            style={[
              styles.barFill,
              { width: `${scorePct * 100}%`, backgroundColor: scorePct > 0.8 ? COLORS.red : COLORS.yellow },
            ]}
          />
        </View>

        {me.eliminated ? (
          <Text style={styles.outText}>Eliminated at {me.score} points</Text>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hand}>
            {hand.map((c, i) => {
              const ok = canPlay(c);
              return (
                <Animated.View
                  key={c.id}
                  entering={FadeInDown.delay(i * 40)}
                  exiting={FadeOutUp.duration(200)}
                  layout={LinearTransition.springify().damping(16)}
                  style={[styles.handCard, i > 0 && hand.length > 6 && { marginLeft: -16 }, ok && styles.lifted]}
                >
                  <PlayingCard card={c} size="md" playable={ok} dimmed={isMyTurn && !ok} onPress={() => onCardPress(c)} />
                </Animated.View>
              );
            })}
          </ScrollView>
        )}

        <View style={styles.actions}>
          <Text style={styles.hint}>
            {me.eliminated
              ? ''
              : isMyTurn
                ? playableCount
                  ? `${playableCount} playable · tap a card`
                  : 'No match — draw a card'
                : `Cards in hand: ${handPoints(me.hand)} pts`}
          </Text>
          <GameButton
            title={actionLabel}
            small
            variant={state.pending && isMyTurn ? 'danger' : 'primary'}
            disabled={!isMyTurn}
            onPress={onDrawOrAccept}
          />
        </View>
      </View>

      <SuitPickerModal visible={!!jackToPlay} onPick={onPickSuit} onCancel={() => setJackToPlay(null)} />

      <RoundSummaryModal
        visible={state.phase === 'roundOver'}
        state={state}
        onNext={() => dispatch({ type: 'NEXT_ROUND' })}
      />

      <GameOverModal
        visible={state.phase === 'gameOver' && !gameOverHidden}
        state={state}
        saveStatus={saveStatus}
        onPlayAgain={restart}
        onNewGame={() => leaveGameOver(() => router.replace('/setup'))}
        onHistory={() => leaveGameOver(() => router.push('/history'))}
      />

      <ConfirmModal
        visible={confirm !== null}
        title={confirm === 'restart' ? 'Restart game?' : 'Leave game?'}
        message={
          confirm === 'restart'
            ? 'All scores reset to 0 and new cards are dealt.'
            : 'Your current game will be lost.'
        }
        confirmText={confirm === 'restart' ? 'Restart' : 'Leave'}
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          if (confirm === 'restart') restart();
          else {
            setConfirm(null);
            router.replace('/');
          }
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, paddingHorizontal: 12 },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 6 },
  roundBox: { alignItems: 'center' },
  roundLabel: { color: COLORS.muted, fontSize: 10, fontWeight: '900', letterSpacing: 2 },
  roundNum: { color: COLORS.yellow, fontSize: 24, fontWeight: '900', marginTop: -2 },
  opponents: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 4 },
  table: {
    flex: 1,
    marginVertical: 14,
    borderRadius: 28,
    backgroundColor: COLORS.felt,
    borderWidth: 2,
    borderColor: 'rgba(225, 29, 46, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    gap: 10,
  },
  piles: { flexDirection: 'row', gap: 36, alignItems: 'flex-start' },
  pileCol: { alignItems: 'center', gap: 8 },
  pileShadow: { position: 'absolute', top: 3, left: 3, opacity: 0.6 },
  emptyPile: {
    width: 84,
    height: 122,
    borderRadius: 10,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: COLORS.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: { color: COLORS.muted },
  pileLabel: { color: COLORS.text, fontWeight: '800', fontSize: 12 },
  suitBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  suitBadgeCalled: { borderWidth: 1.5, borderColor: COLORS.yellow },
  suitBadgeText: { fontSize: 16 },
  suitBadgeLabel: { color: COLORS.text, fontWeight: '800', fontSize: 12 },
  pending: { backgroundColor: COLORS.red, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 7 },
  pendingText: { color: '#fff', fontWeight: '900', textAlign: 'center' },
  message: { color: COLORS.yellowLight, textAlign: 'center', fontSize: 13, fontWeight: '600', minHeight: 34 },
  myArea: {
    backgroundColor: COLORS.surface,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.08)',
    paddingTop: 10,
    paddingBottom: 10,
    marginBottom: 6,
  },
  myAreaActive: { borderColor: COLORS.yellow },
  myHeader: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 14 },
  turn: { color: COLORS.muted, fontWeight: '900', letterSpacing: 1 },
  turnActive: { color: COLORS.yellow },
  myScore: { color: COLORS.text, fontWeight: '900' },
  bar: { height: 5, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 3, marginHorizontal: 14, marginTop: 6, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 3 },
  hand: { paddingHorizontal: 14, paddingTop: 18, paddingBottom: 6, alignItems: 'flex-end', minWidth: '100%', justifyContent: 'center' },
  handCard: {},
  lifted: { transform: [{ translateY: -12 }] },
  outText: { color: COLORS.red, fontWeight: '900', textAlign: 'center', paddingVertical: 30 },
  actions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, marginTop: 4 },
  hint: { color: COLORS.muted, fontSize: 12, flex: 1 },
});
