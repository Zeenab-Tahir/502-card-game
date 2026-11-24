// Shared types for the 502 card game.

export type Suit = 'S' | 'H' | 'D' | 'C';
export type Rank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';

export interface Card {
  id: string; // e.g. "7H", "10S" — unique in a 52 card deck
  suit: Suit;
  rank: Rank;
}

/**
 * A penalty waiting for the next player.
 * - draw: from a 2 (stacks 2, 4, 6...) or the Ace of Spades (always 5)
 * - skip: from an 8
 */
export type Pending =
  | { kind: 'draw'; amount: number; source: '2' | 'A' }
  | { kind: 'skip' }
  | null;

export interface Player {
  id: number; // index in the players array
  name: string;
  isBot: boolean;
  hand: Card[];
  score: number; // running total across rounds
  eliminated: boolean;
}

export interface RoundRecord {
  round: number;
  winnerId: number; // who ended the round
  reason: 'out' | 'seven'; // emptied hand, or played the 7 of Hearts
  points: (number | null)[]; // points scored this round (null = already eliminated)
  totals: number[]; // totals after this round
  eliminated: number[]; // ids eliminated at the end of this round
}

export type Phase = 'playing' | 'roundOver' | 'gameOver';

export interface GameState {
  gameId: string;
  players: Player[];
  drawPile: Card[]; // last element = top of the pile
  discard: Card[]; // last element = visible top card
  current: number; // id of the player whose turn it is
  activeSuit: Suit; // suit to follow (the Jack's chosen suit after a Jack)
  pending: Pending;
  phase: Phase;
  round: number;
  history: RoundRecord[];
  winnerId: number | null; // overall game winner
  message: string; // last thing that happened, shown on the table
  turnId: number; // increases on every change, used to trigger bot moves
}

export interface PlayerSetup {
  name: string;
  isBot: boolean;
}

export type Move =
  | { type: 'play'; cardId: string; suit?: Suit }
  | { type: 'draw' }
  | { type: 'accept' };
