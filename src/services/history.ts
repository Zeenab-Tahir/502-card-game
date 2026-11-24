// Save and load finished games.
// Uses Cloud Firestore when configured, otherwise AsyncStorage on the device.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { addDoc, collection, getDocs, limit, orderBy, query } from 'firebase/firestore';
import { getDb, isFirebaseConfigured } from './firebaseConfig';
import { GameState } from '../logic/types';

export interface GameRecord {
  id: string;
  playedAt: number; // ms timestamp
  playerName: string;
  humanWon: boolean;
  winnerName: string;
  rounds: number;
  players: { name: string; score: number; isBot: boolean; eliminated: boolean }[];
  roundScores: { round: number; points: (number | null)[] }[];
}

export type HistorySource = 'firebase' | 'local';

const COLLECTION = 'gameHistory';
const LOCAL_KEY = 'game502:history';
const TIMEOUT_MS = 15000;

/** Last Firebase error (shown on screen to help debugging). */
export let lastFirebaseError: string | null = null;

function withTimeout<T>(promise: Promise<T>): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error('timeout')), TIMEOUT_MS)),
  ]);
}

/** Turn a finished game into a record we can store. */
export function buildRecord(state: GameState): Omit<GameRecord, 'id'> {
  const human = state.players.find((p) => !p.isBot)!;
  const winner = state.winnerId !== null ? state.players[state.winnerId] : null;
  return {
    playedAt: Date.now(),
    playerName: human.name,
    humanWon: winner?.id === human.id,
    winnerName: winner?.name ?? '—',
    rounds: state.history.length,
    players: state.players.map((p) => ({
      name: p.name,
      score: p.score,
      isBot: p.isBot,
      eliminated: p.eliminated,
    })),
    roundScores: state.history.map((r) => ({ round: r.round, points: r.points })),
  };
}

async function readLocal(): Promise<GameRecord[]> {
  try {
    const raw = await AsyncStorage.getItem(LOCAL_KEY);
    return raw ? (JSON.parse(raw) as GameRecord[]) : [];
  } catch {
    return [];
  }
}

async function saveLocal(record: Omit<GameRecord, 'id'>) {
  const list = await readLocal();
  list.unshift({ ...record, id: `local-${record.playedAt}` });
  await AsyncStorage.setItem(LOCAL_KEY, JSON.stringify(list.slice(0, 100)));
}

/** Save a finished game. Returns where it was saved. */
export async function saveGameRecord(record: Omit<GameRecord, 'id'>): Promise<HistorySource> {
  lastFirebaseError = isFirebaseConfigured ? null : 'Firebase keys not set';
  const db = getDb();
  if (db) {
    try {
      await withTimeout(addDoc(collection(db, COLLECTION), record));
      return 'firebase';
    } catch (e: any) {
      lastFirebaseError = e?.code || e?.message || String(e);
      console.warn('Firebase save failed, saving locally instead', e);
    }
  }
  await saveLocal(record);
  return 'local';
}

/** Load past games, newest first. */
export async function loadGameRecords(): Promise<{ records: GameRecord[]; source: HistorySource }> {
  const db = getDb();
  if (db) {
    try {
      const q = query(collection(db, COLLECTION), orderBy('playedAt', 'desc'), limit(100));
      const snap = await withTimeout(getDocs(q));
      const records = snap.docs.map((d) => ({ ...(d.data() as Omit<GameRecord, 'id'>), id: d.id }));
      return { records, source: 'firebase' };
    } catch (e) {
      console.warn('Firebase load failed, showing local history', e);
    }
  }
  return { records: await readLocal(), source: 'local' };
}

export { isFirebaseConfigured };
