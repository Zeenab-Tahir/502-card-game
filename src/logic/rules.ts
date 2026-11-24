// Which card may be played on which — the core matching rules of 502.
import { Card, Pending, Suit } from './types';

export const isJack = (c: Card) => c.rank === 'J';
export const isSevenOfHearts = (c: Card) => c.rank === '7' && c.suit === 'H';
export const isAceOfSpades = (c: Card) => c.rank === 'A' && c.suit === 'S';
/** Jacks and the 7 of Hearts can be played on any card (when no penalty is pending). */
export const isWild = (c: Card) => isJack(c) || isSevenOfHearts(c);

/**
 * Can `card` be played right now?
 *
 * - While a penalty is pending only the matching card type answers it:
 *   a 2 on a 2-stack, any Ace on the Ace of Spades, an 8 on a skip.
 *   Jacks and the 7 of Hearts cannot cancel a penalty.
 * - Otherwise: Jacks / 7♥ always; after a Jack only the chosen suit;
 *   else match the top card by suit or by value.
 */
export function canPlayCard(card: Card, top: Card, activeSuit: Suit, pending: Pending): boolean {
  if (pending) {
    if (pending.kind === 'skip') return card.rank === '8';
    if (pending.source === '2') return card.rank === '2';
    return card.rank === 'A';
  }
  if (isWild(card)) return true;
  if (isJack(top)) return card.suit === activeSuit;
  return card.suit === activeSuit || card.rank === top.rank;
}

/** The first discard card may not be a special card. */
export const isBadStartCard = (c: Card) =>
  c.rank === '2' || c.rank === 'J' || c.rank === 'A' || isSevenOfHearts(c);
