// Connects the pure game engine to React and drives the bot players.
import { useEffect, useReducer } from 'react';
import { applyMove, createGame, nextRound } from '../logic/engine';
import { chooseBotMove } from '../logic/bot';
import { GameState, Move, PlayerSetup } from '../logic/types';

export type GameAction =
  | { type: 'MOVE'; player: number; move: Move }
  | { type: 'NEXT_ROUND' }
  | { type: 'RESTART'; setup: PlayerSetup[] };

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'MOVE':
      return applyMove(state, action.player, action.move);
    case 'NEXT_ROUND':
      return nextRound(state);
    case 'RESTART':
      return createGame(action.setup);
  }
}

const BOT_DELAY = 1100; // ms a bot "thinks" before moving
const FAST_BOT_DELAY = 350; // used when the human is already eliminated

export function useGame(setup: PlayerSetup[]) {
  const [state, dispatch] = useReducer(gameReducer, setup, createGame);

  // Whenever it is a bot's turn, wait a moment and let it move.
  useEffect(() => {
    if (state.phase !== 'playing') return;
    const player = state.players[state.current];
    if (!player.isBot) return;
    const humanOut = state.players.every((p) => p.isBot || p.eliminated);
    const timer = setTimeout(() => {
      dispatch({ type: 'MOVE', player: player.id, move: chooseBotMove(state, player.id) });
    }, humanOut ? FAST_BOT_DELAY : BOT_DELAY);
    return () => clearTimeout(timer);
  }, [state]);

  return { state, dispatch };
}
