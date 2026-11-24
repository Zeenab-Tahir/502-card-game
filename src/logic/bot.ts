// Simple computer opponent. It only uses information a real player would have:
// its own hand, the table, and how many cards the others hold.
import { canPlayCard, isJack, isSevenOfHearts, isWild } from './rules';
import { cardPoints, handPoints } from './scoring';
import { nextActive, topCard } from './engine';
import { Card, GameState, Move, Suit } from './types';

/** The suit the bot holds most of (ignoring wild cards). */
function favouriteSuit(hand: Card[], fallback: Suit): Suit {
  const counts: Record<Suit, number> = { S: 0, H: 0, D: 0, C: 0 };
  hand.filter((c) => !isWild(c)).forEach((c) => counts[c.suit]++);
  let best = fallback;
  (Object.keys(counts) as Suit[]).forEach((s) => {
    if (counts[s] > counts[best]) best = s;
  });
  return best;
}

export function chooseBotMove(state: GameState, botId: number): Move {
  const hand = state.players[botId].hand;
  const top = topCard(state);
  const playable = hand.filter((c) => canPlayCard(c, top, state.activeSuit, state.pending));

  // 1. A penalty is waiting: pass it on if we can, otherwise take it.
  if (state.pending) {
    return playable.length ? { type: 'play', cardId: playable[0].id } : { type: 'accept' };
  }
  if (playable.length === 0) return { type: 'draw' };

  const nextId = nextActive(state, botId);
  const nextCards = state.players[nextId].hand.length;
  const fewestOpponentCards = Math.min(
    ...state.players.filter((p) => p.id !== botId && !p.eliminated).map((p) => p.hand.length),
  );

  // 2. The 7♥ ends the round. Use it when our remaining hand is cheap,
  //    or an opponent is about to go out.
  const seven = playable.find(isSevenOfHearts);
  if (seven) {
    const leftAfter = handPoints(hand) - 100;
    if (leftAfter <= 25 || fewestOpponentCards <= 2) return { type: 'play', cardId: seven.id };
  }

  // 3. Normal cards: get rid of expensive cards first, attack a next player who
  //    is low on cards, and keep suits we hold a lot of.
  const normal = playable.filter((c) => !isWild(c));
  if (normal.length) {
    const scoreOf = (c: Card) => {
      let score = cardPoints(c);
      const attack = c.rank === '2' || c.rank === '8' || (c.rank === 'A' && c.suit === 'S');
      if (attack && nextCards <= 3) score += 40;
      score += hand.filter((h) => h.suit === c.suit && h.id !== c.id).length * 3;
      return score;
    };
    const best = normal.reduce((a, b) => (scoreOf(b) > scoreOf(a) ? b : a));
    return { type: 'play', cardId: best.id };
  }

  // 4. Only wild cards left to play: a Jack (calling our best suit), then the 7♥.
  const jack = playable.find(isJack);
  if (jack) {
    const rest = hand.filter((c) => c.id !== jack.id);
    return { type: 'play', cardId: jack.id, suit: favouriteSuit(rest, jack.suit) };
  }
  if (seven) return { type: 'play', cardId: seven.id };
  return { type: 'draw' };
}
