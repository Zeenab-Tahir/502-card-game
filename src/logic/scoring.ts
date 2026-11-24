// Penalty points for cards left in hand at the end of a round.
import { Card } from './types';
import { isAceOfSpades, isSevenOfHearts } from './rules';

export const TARGET_SCORE = 502; // reach this and you are eliminated

/**
 * 7♥ and A♠ = 100
 * 2, 8, J   = 30
 * A♥ A♦ A♣  = 20
 * 10, Q, K  = 10
 * 3, 4, 5, 6, 9 and the other 7s = 5
 */
export function cardPoints(card: Card): number {
  if (isSevenOfHearts(card) || isAceOfSpades(card)) return 100;
  switch (card.rank) {
    case '2':
    case '8':
    case 'J':
      return 30;
    case 'A':
      return 20;
    case '10':
    case 'Q':
    case 'K':
      return 10;
    default:
      return 5;
  }
}

export const handPoints = (hand: Card[]) => hand.reduce((sum, c) => sum + cardPoints(c), 0);
