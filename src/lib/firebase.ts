import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getDatabase,
  limitToLast,
  onValue,
  query,
  ref,
  set,
  type Unsubscribe,
} from 'firebase/database';

const firebaseConfig = {
  apiKey: 'AIzaSyBYw7X0oQzIfzW3NeFjRX_kA1yjM1-ySF8',
  authDomain: 'ssss-de880.firebaseapp.com',
  databaseURL: 'https://ssss-de880-default-rtdb.firebaseio.com',
  projectId: 'ssss-de880',
  storageBucket: 'ssss-de880.firebasestorage.app',
  messagingSenderId: '435440127705',
  appId: '1:435440127705:web:0de52fbaf5a83cb62b78c8',
  measurementId: 'G-43959VXYMB',
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const db = getDatabase(app);

export type Difficulty = '2x' | '3x';
export type RoundPhase = 'IDLE' | 'PLAYING' | 'WON' | 'LOST';

export interface CurrentRound {
  roundId: string;
  difficulty: Difficulty;
  betAmount: number;
  phase: RoundPhase;
  currentRow: number;
  clearedRows: number;
  currentWin: number;
  safeCols: number[];
  balance: number;
  updatedAt: number;
}

export interface NextRoundOverride {
  safeCols: number[];
  difficulty: Difficulty;
  active: boolean;
}

export interface HistoryRound {
  id: string;
  roundId?: string;
  difficulty?: Difficulty;
  betAmount?: number;
  phase?: RoundPhase;
  clearedRows?: number;
  currentWin?: number;
  updatedAt?: number;
}

export const CURRENT_ROUND_PATH = 'west_gold/current_round';
export const HISTORY_PATH = 'west_gold/history';
export const NEXT_ROUND_OVERRIDE_PATH = 'west_gold/next_round_override';

export function subscribeCurrentRound(
  onData: (round: CurrentRound | null) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const roundRef = ref(db, CURRENT_ROUND_PATH);
  return onValue(
    roundRef,
    (snapshot) => {
      const val = snapshot.val();
      if (!val || typeof val !== 'object') {
        onData(null);
        return;
      }
      const difficulty: Difficulty = val.difficulty === '3x' ? '3x' : '2x';
      const maxCol = difficulty === '3x' ? 2 : 1;
      const rawCols = Array.isArray(val.safeCols) ? val.safeCols : [];
      const safeCols = Array.from({ length: 5 }, (_, idx) => {
        const n = Number(rawCols[idx]);
        if (Number.isInteger(n) && n >= 0 && n <= maxCol) return n;
        return 0;
      });

      onData({
        roundId: String(val.roundId ?? ''),
        difficulty,
        betAmount: Number(val.betAmount ?? 0),
        phase: (['IDLE', 'PLAYING', 'WON', 'LOST'].includes(val.phase)
          ? val.phase
          : 'IDLE') as RoundPhase,
        currentRow: Math.max(0, Math.min(4, Number(val.currentRow ?? 0))),
        clearedRows: Math.max(0, Math.min(5, Number(val.clearedRows ?? 0))),
        currentWin: Number(val.currentWin ?? 0),
        safeCols,
        balance: Number(val.balance ?? 0),
        updatedAt: Number(val.updatedAt ?? 0),
      });
    },
    (error) => onError(error),
  );
}

export function subscribeNextRoundOverride(
  onData: (override: NextRoundOverride | null) => void,
): Unsubscribe {
  const overrideRef = ref(db, NEXT_ROUND_OVERRIDE_PATH);
  return onValue(overrideRef, (snapshot) => {
    const val = snapshot.val();
    if (!val || typeof val !== 'object') {
      onData(null);
      return;
    }
    const difficulty: Difficulty = val.difficulty === '3x' ? '3x' : '2x';
    const maxCol = difficulty === '3x' ? 2 : 1;
    const rawCols = Array.isArray(val.safeCols) ? val.safeCols : [];
    const safeCols = Array.from({ length: 5 }, (_, idx) => {
      const n = Number(rawCols[idx]);
      return Number.isInteger(n) && n >= 0 && n <= maxCol ? n : 0;
    });
    onData({
      safeCols,
      difficulty,
      active: Boolean(val.active),
    });
  });
}

export function subscribeHistory(
  onData: (items: HistoryRound[]) => void,
): Unsubscribe {
  const historyQuery = query(ref(db, HISTORY_PATH), limitToLast(5));
  return onValue(historyQuery, (snapshot) => {
    const val = snapshot.val();
    if (!val || typeof val !== 'object') {
      onData([]);
      return;
    }
    const list: HistoryRound[] = Object.entries(val).map(([id, item]) => {
      const obj = (item ?? {}) as Record<string, unknown>;
      return {
        id,
        roundId: obj.roundId ? String(obj.roundId) : id,
        difficulty: obj.difficulty === '3x' ? '3x' : '2x',
        betAmount: Number(obj.betAmount ?? 0),
        phase: (['IDLE', 'PLAYING', 'WON', 'LOST'].includes(String(obj.phase))
          ? String(obj.phase)
          : 'IDLE') as RoundPhase,
        clearedRows: Number(obj.clearedRows ?? 0),
        currentWin: Number(obj.currentWin ?? 0),
        updatedAt: Number(obj.updatedAt ?? 0),
      };
    });
    list.sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0));
    onData(list);
  });
}

export async function writeNextRoundOverride(
  payload: NextRoundOverride,
): Promise<void> {
  await set(ref(db, NEXT_ROUND_OVERRIDE_PATH), payload);
}

export async function clearNextRoundOverride(
  difficulty: Difficulty,
): Promise<void> {
  await set(ref(db, NEXT_ROUND_OVERRIDE_PATH), {
    safeCols: [0, 0, 0, 0, 0],
    difficulty,
    active: false,
  });
}
