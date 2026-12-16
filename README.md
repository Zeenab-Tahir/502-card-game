# Group Members: Zainab Tahir 23I-0042, Rabeeha Kamran 23I-3025
# 502 Cards — React Native (Expo)


# to show firebase
https://firestore.googleapis.com/v1/projects/game502/databases/(default)/documents/gameHistory

A mobile version of the **502** card game (shedding game, 2–6 players, one 52-card deck).
You play against 1–5 computer opponents. Black / red / yellow theme with an animated
floating-cards background.

## Run the app

```bash
npm install
npx expo start
```

Scan the QR code with **Expo Go** (Android/iOS), or press `a` for an Android emulator, `w` for web.

> If `npm install` fails with `EALLOWSCRIPTS`, run it as:
> `npm_config_allow_scripts= npm install` (Git Bash) — a global `.npmrc` setting causes it.

## Bonus: Firebase score history

1. Create a project at <https://console.firebase.google.com>.
2. Add a **Web app**. Copy `.env.example` to `.env` and fill in its config values.
3. **Build → Firestore Database → Create database** (test mode for the demo).
4. Restart with `npx expo start -c` (env values are read at bundle time).

`.env` is in `.gitignore`, so the keys are not pushed to GitHub. `src/services/firebaseConfig.ts`
reads them from `process.env.EXPO_PUBLIC_FIREBASE_*`.

Every finished game is saved to the `gameHistory` collection and shown on the
**Score history** screen. Without Firebase keys the app saves history on the
device (AsyncStorage) instead, so it never crashes.

## Game rules implemented

| Rule | Where |
|---|---|
| 7 cards each, first discard can't be 2 / J / A / 7♥ | `engine.ts → startRound` |
| Play a card matching suit or value, or draw 1 and end the turn | `rules.ts → canPlayCard`, `engine.ts → drawTurn` |
| **Jack**: wild, choose the next suit | `engine.ts → playCard`, `SuitPickerModal.tsx` |
| **7♥**: wild, ends the round at once (its player's leftover cards still count) | `engine.ts → playCard` |
| **2**: next draws 2, stackable (2, 4, 6…) | `engine.ts → playCard` |
| **A♠**: next draws 5, pass it on with any Ace (stays 5) | `engine.ts → playCard` |
| **8**: skip next player, countered with another 8 | `engine.ts → playCard / acceptPenalty` |
| Pending penalty: only the matching card answers it (no Jack / 7♥) | `rules.ts → canPlayCard` |
| Last card is a 2 / A♠ → next player still draws before scoring | `engine.ts → playCard` |
| Empty draw pile → reshuffle discards (except the top card) | `engine.ts → refillDrawPile` |
| Scoring: 7♥ & A♠ 100 · 2, 8, J 30 · other Aces 20 · 10 Q K 10 · rest 5 | `scoring.ts` |
| 502+ eliminated; the round winner is safe that round | `engine.ts → endRound` |
| Everyone left over 502 → lowest total wins; last player standing wins | `engine.ts → endRound` |
| Next round starts with the player who scored fewest points | `engine.ts → nextRound` |

## Project structure (what every file does)

```
src/
  app/                      ← screens (Expo Router: each file is a route)
    _layout.tsx             root layout: animated background + stack navigator
    index.tsx               home screen (Play, Score history)
    setup.tsx               choose your name and 1–5 bots
    game.tsx                the game table, your hand, modals
    history.tsx             BONUS: past games from Firebase / device
  logic/                    ← pure game logic, no React
    types.ts                Card, Player, GameState, Move types
    deck.ts                 create & shuffle deck, suit symbols, hand sorting
    rules.ts                which card can be played on which
    scoring.ts              card points, 502 target
    engine.ts               game state changes: deal, play, draw, penalties, round end
    bot.ts                  computer player strategy
  hooks/
    useGame.ts              useReducer around the engine + runs bot turns with a delay
  services/
    firebaseConfig.ts       Firebase keys + Firestore init
    history.ts              save / load game results (Firestore or AsyncStorage)
  components/
    AnimatedBackground.tsx  floating cards & suits background (Reanimated)
    PlayingCard.tsx         card face / card back in 3 sizes
    GameButton.tsx          button with spring press animation
    Logo.tsx                pulsing "502" + bouncing suits
    OpponentSeat.tsx        bot seat, glows on its turn
    SuitPickerModal.tsx     suit choice after a Jack
    RoundSummaryModal.tsx   round result + score sheet
    GameOverModal.tsx       winner, standings, Play again / New game / History
    ScoreTable.tsx          round-by-round score sheet
    SuitConfetti.tsx        victory animation
    ConfirmModal.tsx        restart / leave confirmation
  constants/theme.ts        colours, bot names
```

## Libraries (package.json)

- `expo`, `react-native`: the app framework
- `expo-router`: screen navigation
- `react-native-reanimated` + `react-native-worklets`: all animations (background, cards, buttons, modals)
- `expo-linear-gradient`: background gradients
- `firebase`: Cloud Firestore score history (bonus)
- `@react-native-async-storage/async-storage`: offline history fallback

## Flow

`Home → Setup → Game → (Round summary → next round)* → Game over → Play again / History`
