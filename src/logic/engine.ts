// The game engine: pure functions that take a GameState and return a new one.
// The UI never changes the state directly — it only calls these functions
// (through the reducer in src/hooks/useGame.ts).
import { cardLabel, createDeck, shuffle, SUIT_NAME, SUIT_SYMBOL } from './deck';
import { canPlayCard, isAceOfSpades, isBadStartCard, isJack, isSevenOfHearts } from './rules';
import { handPoints, TARGET_SCORE } from './scoring';
import { Card, GameState, Move, PlayerSetup, RoundRecord, Suit } from './types';

export const HAND_SIZE = 7;

/** Copy the parts of the state we mutate, so the old state stays untouched. */
function cloneState(s: GameState): GameState {
  return {
    ...s,
    players: s.players.map((p) => ({ ...p, hand: [...p.hand] })),
    drawPile: [...s.drawPile],
    discard: [...s.discard],
    history: [...s.history],
  };
}

export const topCard = (s: GameState): Card => s.discard[s.discard.length - 1];

/** Next player (in one fixed direction) who is still in the game. */
export function nextActive(s: GameState, from: number): number {
  const n = s.players.length;
  for (let step = 1; step <= n; step++) {
    const i = (from + step) % n;
    if (!s.players[i].eliminated) return i;
  }
  return from;
}

function advanceTurn(s: GameState) {
  s.current = nextActive(s, s.current);
}

/** When the draw pile is empty, shuffle the discard pile (except its top card) into a new one. */
function refillDrawPile(s: GameState) {
  if (s.drawPile.length > 0 || s.discard.length <= 1) return;
  const top = s.discard.pop()!;
  s.drawPile = shuffle(s.discard);
  s.discard = [top];
}

/** Draw up to `count` cards into a player's hand. Returns how many were actually drawn. */
function drawCards(s: GameState, playerId: number, count: number): number {
  let drawn = 0;
  for (let i = 0; i < count; i++) {
    refillDrawPile(s);
    const card = s.drawPile.pop();
    if (!card) break;
    s.players[playerId].hand.push(card);
    drawn++;
  }
  return drawn;
}

// ---------------------------------------------------------------- game setup

export function createGame(setup: PlayerSetup[]): GameState {
  const base: GameState = {
    gameId: `${Date.now()}-${Math.floor(Math.random() * 1e6)}`,
    players: setup.map((p, i) => ({
      id: i,
      name: p.name,
      isBot: p.isBot,
      hand: [],
      score: 0,
      eliminated: false,
    })),
    drawPile: [],
    discard: [],
    current: 0,
    activeSuit: 'S',
    pending: null,
    phase: 'playing',
    round: 0,
    history: [],
    winnerId: null,
    message: '',
    turnId: 0,
  };
  // Round 1: the first player to join (you) starts.
  return startRound(base, 0);
}

/** Shuffle, deal 7 cards to every player still in, and turn up the first discard. */
function startRound(state: GameState, starter: number): GameState {
  const s = cloneState(state);

  for (;;) {
    const deck = shuffle(createDeck());
    s.players.forEach((p) => (p.hand = []));
    for (let i = 0; i < HAND_SIZE; i++) {
      for (const p of s.players) if (!p.eliminated) p.hand.push(deck.pop()!);
    }
    // Turn up a card. If it is a 2, Jack, any Ace or the 7♥, put it back
    // (under the pile) and turn up another one.
    let first: Card | undefined;
    for (let tries = 0; tries < deck.length; tries++) {
      const c = deck.pop()!;
      if (!isBadStartCard(c)) {
        first = c;
        break;
      }
      deck.unshift(c);
    }
    if (!first) continue; // practically impossible: only special cards left, deal again
    s.drawPile = deck;
    s.discard = [first];
    s.activeSuit = first.suit;
    break;
  }

  s.pending = null;
  s.phase = 'playing';
  s.round = state.round + 1;
  s.current = starter;
  s.winnerId = null;
  s.message = `Round ${s.round} — ${s.players[starter].name} starts`;
  s.turnId++;
  return s;
}

/** Start the next round. The player with the fewest points last round starts. */
export function nextRound(state: GameState): GameState {
  if (state.phase !== 'roundOver') return state;
  const last = state.history[state.history.length - 1];
  let starter = -1;
  state.players.forEach((p, i) => {
    if (p.eliminated) return;
    const pts = last.points[i] ?? 0;
    if (starter === -1 || pts < (last.points[starter] ?? 0)) starter = i;
  });
  return startRound(state, starter);
}

// ---------------------------------------------------------------- moves

/** Apply a move for a player. Invalid moves are ignored (the same state is returned). */
export function applyMove(state: GameState, playerId: number, move: Move): GameState {
  if (state.phase !== 'playing' || state.current !== playerId) return state;
  if (state.players[playerId].eliminated) return state;
  switch (move.type) {
    case 'play':
      return playCard(state, playerId, move.cardId, move.suit);
    case 'draw':
      return drawTurn(state, playerId);
    case 'accept':
      return acceptPenalty(state, playerId);
  }
}

function playCard(state: GameState, playerId: number, cardId: string, chosenSuit?: Suit): GameState {
  const card = state.players[playerId].hand.find((c) => c.id === cardId);
  if (!card || !canPlayCard(card, topCard(state), state.activeSuit, state.pending)) return state;

  const s = cloneState(state);
  const player = s.players[playerId];
  player.hand = player.hand.filter((c) => c.id !== cardId);
  s.discard.push(card);
  s.turnId++;

  // 7 of Hearts: ends the round at once, this player wins it.
  if (isSevenOfHearts(card)) {
    s.message = `${player.name} played 7♥ and ended the round!`;
    s.pending = null;
    return endRound(s, playerId, 'seven');
  }

  s.activeSuit = isJack(card) ? chosenSuit ?? card.suit : card.suit;
  const previous = s.pending;
  let msg = `${player.name} played ${cardLabel(card)}`;

  if (card.rank === '2') {
    const amount = (previous?.kind === 'draw' ? previous.amount : 0) + 2;
    s.pending = { kind: 'draw', amount, source: '2' };
    msg += ` — next player draws ${amount}`;
  } else if (isAceOfSpades(card) || (card.rank === 'A' && previous?.kind === 'draw')) {
    // Ace of Spades, or another Ace passing the Ace of Spades penalty on (stays at 5).
    s.pending = { kind: 'draw', amount: 5, source: 'A' };
    msg += previous ? ' — passes the +5 on' : ' — next player draws 5';
  } else if (card.rank === '8') {
    s.pending = { kind: 'skip' };
    msg += ' — next player is skipped';
  } else {
    s.pending = null;
  }
  if (isJack(card)) msg += ` and calls ${SUIT_NAME[s.activeSuit]} ${SUIT_SYMBOL[s.activeSuit]}`;

  // Played the last card: round over. A pending draw penalty is still taken first.
  if (player.hand.length === 0) {
    if (s.pending?.kind === 'draw') {
      const victim = nextActive(s, playerId);
      const drawn = drawCards(s, victim, s.pending.amount);
      msg += `. ${s.players[victim].name} draws ${drawn}`;
    }
    s.pending = null;
    s.message = `${msg}. ${player.name} is out of cards!`;
    return endRound(s, playerId, 'out');
  }

  s.message = msg;
  advanceTurn(s);
  return s;
}

/** Draw one card and end the turn (allowed even when you hold a playable card). */
function drawTurn(state: GameState, playerId: number): GameState {
  if (state.pending) return state;
  const s = cloneState(state);
  const drawn = drawCards(s, playerId, 1);
  s.message = drawn
    ? `${s.players[playerId].name} drew a card`
    : `${s.players[playerId].name} passes (no cards left to draw)`;
  s.turnId++;
  advanceTurn(s);
  return s;
}

/** Take the pending penalty: draw the whole total, or lose the turn to a skip. */
function acceptPenalty(state: GameState, playerId: number): GameState {
  if (!state.pending) return state;
  const s = cloneState(state);
  const name = s.players[playerId].name;
  if (s.pending!.kind === 'draw') {
    const drawn = drawCards(s, playerId, s.pending!.amount);
    s.message = `${name} draws ${drawn} card${drawn === 1 ? '' : 's'}`;
  } else {
    s.message = `${name} is skipped`;
  }
  s.pending = null;
  s.turnId++;
  advanceTurn(s);
  return s;
}

// ---------------------------------------------------------------- scoring

/**
 * Score the round and check eliminations.
 * - Everyone adds the points of the cards left in hand (the winner too — this
 *   matters when the round was ended with the 7♥).
 * - Anyone at 502+ is eliminated, except the round winner (re-checked next round).
 * - If every remaining player crossed 502, the lowest total wins.
 * - Last player standing wins the game.
 */
function endRound(s: GameState, roundWinner: number, reason: 'out' | 'seven'): GameState {
  const points = s.players.map((p) => (p.eliminated ? null : handPoints(p.hand)));
  s.players.forEach((p, i) => {
    if (points[i] !== null) p.score += points[i]!;
  });

  const active = s.players.filter((p) => !p.eliminated);
  const eliminated: number[] = [];
  let gameWinner: number | null = null;

  if (active.every((p) => p.score >= TARGET_SCORE)) {
    const best = active.reduce((a, b) => (b.score < a.score ? b : a));
    gameWinner = best.id;
    active.forEach((p) => {
      if (p.id !== best.id) {
        p.eliminated = true;
        eliminated.push(p.id);
      }
    });
  } else {
    active.forEach((p) => {
      if (p.score >= TARGET_SCORE && p.id !== roundWinner) {
        p.eliminated = true;
        eliminated.push(p.id);
      }
    });
    const remaining = s.players.filter((p) => !p.eliminated);
    if (remaining.length === 1) gameWinner = remaining[0].id;
  }

  const record: RoundRecord = {
    round: s.round,
    winnerId: roundWinner,
    reason,
    points,
    totals: s.players.map((p) => p.score),
    eliminated,
  };
  s.history.push(record);
  s.winnerId = gameWinner;
  s.phase = gameWinner !== null ? 'gameOver' : 'roundOver';
  s.turnId++;
  return s;
}
