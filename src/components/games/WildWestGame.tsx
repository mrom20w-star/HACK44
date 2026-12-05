import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { GameActionButtons, GameShell } from './GameShell';
import { DynamiteSymbol, WildWestSymbol } from '../CustomIcons';
import { showToast } from '../ToastContainer';
import {
  clearNextRoundOverride,
  subscribeCurrentRound,
  subscribeHistory,
  subscribeNextRoundOverride,
  writeNextRoundOverride,
  type CurrentRound,
  type Difficulty,
  type HistoryRound,
  type NextRoundOverride,
  type RoundPhase,
} from '../../lib/firebase';

type ScriptMode = 'live' | 'override';

const MULTIPLIERS: Record<Difficulty, number[]> = {
  '2x': [2, 4, 8, 16, 32],
  '3x': [3, 9, 27, 81, 243],
};

const PHASE_LABELS: Record<RoundPhase, string> = {
  IDLE: 'في انتظار البدء',
  PLAYING: 'جولة نشطة',
  WON: 'تم الفوز',
  LOST: 'انتهت الجولة',
};

function generateRandomCols(difficulty: Difficulty): number[] {
  const colCount = difficulty === '3x' ? 3 : 2;
  return Array.from({ length: 5 }, () => Math.floor(Math.random() * colCount));
}

export function WildWestGame({
  userId,
  onBack,
}: {
  userId: string;
  onBack: () => void;
}) {
  const [mode, setMode] = useState<ScriptMode>('live');
  const [liveRound, setLiveRound] = useState<CurrentRound | null>(null);
  const [liveRevealed, setLiveRevealed] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);
  const [dbLoading, setDbLoading] = useState(true);

  const [overrideState, setOverrideState] = useState<NextRoundOverride | null>(
    null,
  );
  const [overrideDifficulty, setOverrideDifficulty] =
    useState<Difficulty>('2x');
  const [overrideCols, setOverrideCols] = useState<number[] | null>(null);
  const [savingOverride, setSavingOverride] = useState(false);

  const [history, setHistory] = useState<HistoryRound[]>([]);

  useEffect(() => {
    const unsubRound = subscribeCurrentRound(
      (round) => {
        setLiveRound(round);
        setDbLoading(false);
        setDbError(null);
      },
      (err) => {
        setDbError(err.message || 'تعذر الاتصال بقاعدة البيانات');
        setDbLoading(false);
      },
    );

    const unsubOverride = subscribeNextRoundOverride((ov) => {
      setOverrideState(ov);
      if (ov?.active) {
        setOverrideDifficulty(ov.difficulty);
        setOverrideCols(ov.safeCols);
      }
    });

    const unsubHistory = subscribeHistory((items) => {
      setHistory(items);
    });

    return () => {
      unsubRound();
      unsubOverride();
      unsubHistory();
    };
  }, []);

  const activeDifficulty: Difficulty =
    mode === 'live'
      ? liveRound?.difficulty ?? '2x'
      : overrideDifficulty;

  const colCount = activeDifficulty === '3x' ? 3 : 2;
  const multipliers = MULTIPLIERS[activeDifficulty];
  const activeSafeCols =
    mode === 'live'
      ? liveRevealed && liveRound
        ? liveRound.safeCols
        : null
      : overrideCols;

  const handleStart = async () => {
    if (mode === 'live') {
      setLiveRevealed(true);
      showToast(
        liveRound
          ? 'تم تحديث إشارة الجولة الحية'
          : 'في انتظار بيانات الجولة من المنصة',
      );
      return;
    }

    if (savingOverride) return;
    const nextCols = overrideCols ?? generateRandomCols(overrideDifficulty);
    setOverrideCols(nextCols);
    setSavingOverride(true);
    try {
      await writeNextRoundOverride({
        safeCols: nextCols,
        difficulty: overrideDifficulty,
        active: true,
      });
      showToast('تم إرسال الترتيب للجولة القادمة في المنصة');
    } catch {
      showToast('تعذر الحفظ في قاعدة البيانات');
    } finally {
      setSavingOverride(false);
    }
  };

  const handleReset = async () => {
    if (mode === 'live') {
      setLiveRevealed((prev) => !prev);
      showToast(liveRevealed ? 'تم إخفاء التوقعات مؤقتاً' : 'تم إظهار التوقعات');
      return;
    }

    if (savingOverride) return;
    setOverrideCols(null);
    setSavingOverride(true);
    try {
      await clearNextRoundOverride(overrideDifficulty);
      showToast('تمت إعادة تعيين الجولة القادمة');
    } catch {
      showToast('تعذر التحديث في قاعدة البيانات');
    } finally {
      setSavingOverride(false);
    }
  };

  const handleOverrideDifficulty = (diff: Difficulty) => {
    setOverrideDifficulty(diff);
    setOverrideCols(null);
  };

  const handlePickOverrideCell = (rowIdx: number, colIdx: number) => {
    if (mode !== 'override') return;
    const base = overrideCols
      ? [...overrideCols]
      : Array.from({ length: 5 }, () => 0);
    base[rowIdx] = colIdx;
    setOverrideCols(base);
  };

  const handleRandomizeOverride = () => {
    setOverrideCols(generateRandomCols(overrideDifficulty));
    showToast('تم توليد ترتيب عشوائي — اضغط بدأ لإرساله');
  };

  return (
    <GameShell
      title={
        <>
          <span className="text-neon drop-shadow-[0_0_14px_var(--neon)]">
            WILD WEST
          </span>{' '}
          <span className="text-foreground">GOLD</span>
        </>
      }
      userId={userId}
      onBack={onBack}
    >
      {/* Mode switcher */}
      <div className="mt-4 grid grid-cols-2 gap-1 rounded-xl border border-border bg-secondary/40 p-1">
        <button
          type="button"
          onClick={() => setMode('live')}
          className={`h-9 cursor-pointer rounded-lg text-xs font-extrabold whitespace-nowrap transition-colors ${
            mode === 'live'
              ? 'bg-neon text-background shadow-[0_0_16px_-4px_var(--neon)]'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          البث المباشر
        </button>
        <button
          type="button"
          onClick={() => setMode('override')}
          className={`h-9 cursor-pointer rounded-lg text-xs font-extrabold whitespace-nowrap transition-colors ${
            mode === 'override'
              ? 'bg-neon text-background shadow-[0_0_16px_-4px_var(--neon)]'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          الجولة القادمة
        </button>
      </div>

      {/* Live Round Metadata Strip */}
      <div className="mt-3 overflow-hidden rounded-2xl p-3 luxe-card">
        <span className="luxe-hairline-top" />
        {dbLoading ? (
          <p className="text-center text-xs font-bold text-muted-foreground">
            جارٍ الاتصال بقاعدة البيانات...
          </p>
        ) : dbError ? (
          <p className="text-center text-xs font-bold text-red-400">
            خطأ في الاتصال: {dbError}
          </p>
        ) : mode === 'live' ? (
          liveRound ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs font-bold">
                <span className="text-neon">
                  {PHASE_LABELS[liveRound.phase]}
                </span>
                <span className="font-mono text-muted-foreground tabular-nums">
                  {liveRound.difficulty.toUpperCase()} · الصف{' '}
                  {liveRound.currentRow + 1}/5
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-border/60 pt-2 text-[11px] font-bold text-muted-foreground tabular-nums">
                <span>
                  الرصيد:{' '}
                  <strong className="font-mono text-foreground">
                    {liveRound.balance.toFixed(2)}
                  </strong>
                </span>
                <span>
                  الربح الحالي:{' '}
                  <strong className="font-mono text-neon">
                    {liveRound.currentWin.toFixed(2)}
                  </strong>
                </span>
              </div>
            </div>
          ) : (
            <p className="text-center text-xs font-bold text-muted-foreground">
              لا توجد جولة نشطة حالياً في west_gold/current_round
            </p>
          )
        ) : (
          <div className="flex items-center justify-between gap-2 text-xs font-bold">
            <span className="text-muted-foreground">
              {overrideState?.active
                ? 'التوقع مفعّل للجولة القادمة'
                : 'اختر الخانات يدوياً أو ولّد ترتيباً عشوائياً'}
            </span>
            <button
              type="button"
              onClick={handleRandomizeOverride}
              className="shrink-0 cursor-pointer text-neon underline-offset-4 hover:underline"
            >
              توليد عشوائي
            </button>
          </div>
        )}
      </div>

      {/* 5-Row Grid (Row 4 top -> Row 0 bottom) */}
      <div className="mt-4 overflow-hidden rounded-3xl p-3 luxe-card">
        <span className="luxe-hairline-top" />
        <div dir="ltr" className="grid gap-2">
          {Array.from({ length: 5 }).map((_, visualIdx) => {
            const rowIdx = 4 - visualIdx;
            const safeCol = activeSafeCols?.[rowIdx];
            const isCurrentRow =
              mode === 'live' &&
              liveRound?.phase === 'PLAYING' &&
              liveRound.currentRow === rowIdx;
            const isClearedRow =
              mode === 'live' &&
              liveRound !== null &&
              rowIdx < liveRound.clearedRows;

            return (
              <div
                key={rowIdx}
                className={`grid grid-cols-[1fr_auto] items-center gap-2 rounded-2xl p-1 transition-all ${
                  isCurrentRow
                    ? 'bg-neon/8 ring-1 ring-neon/50'
                    : isClearedRow
                      ? 'opacity-90'
                      : ''
                }`}
              >
                <div
                  className={`grid gap-2 ${
                    colCount === 3 ? 'grid-cols-3' : 'grid-cols-2'
                  }`}
                >
                  {Array.from({ length: colCount }).map((__, colIdx) => {
                    const hasReveal = safeCol !== undefined;
                    const isGold = hasReveal && safeCol === colIdx;
                    const isInteractive = mode === 'override';

                    return (
                      <button
                        key={colIdx}
                        type="button"
                        disabled={!isInteractive}
                        onClick={() => handlePickOverrideCell(rowIdx, colIdx)}
                        className={`relative h-[58px] w-full overflow-hidden rounded-xl border transition-all ${
                          isInteractive ? 'cursor-pointer' : 'cursor-default'
                        } ${
                          isGold
                            ? 'border-neon shadow-[0_0_24px_-6px_var(--neon)]'
                            : hasReveal
                              ? 'border-red-500/30'
                              : isCurrentRow
                                ? 'border-neon/40 bg-secondary/60'
                                : 'border-border bg-gradient-to-b from-secondary/70 to-black/60'
                        }`}
                      >
                        <AnimatePresence mode="wait">
                          {hasReveal ? (
                            <motion.div
                              key={isGold ? `gold-${colIdx}` : `dyn-${colIdx}`}
                              initial={{ scale: 0.45, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              exit={{ opacity: 0 }}
                              transition={{
                                type: 'spring',
                                stiffness: 300,
                                damping: 20,
                                delay: 0.03 * visualIdx,
                              }}
                              className="absolute inset-0"
                            >
                              {isGold ? <WildWestSymbol /> : <DynamiteSymbol />}
                            </motion.div>
                          ) : (
                            <span className="grid h-full w-full place-items-center text-[10px] font-bold text-muted-foreground/50">
                              {rowIdx + 1}
                            </span>
                          )}
                        </AnimatePresence>
                      </button>
                    );
                  })}
                </div>

                <span
                  className={`w-[54px] rounded-lg border py-1.5 text-center font-mono text-xs font-black tabular-nums transition-colors ${
                    isCurrentRow || isClearedRow || safeCol !== undefined
                      ? 'border-neon/50 text-neon'
                      : 'border-border text-muted-foreground'
                  }`}
                >
                  {multipliers[rowIdx]}x
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Difficulty selector (interactive in override mode, synced display in live mode) */}
      <div dir="ltr" className="mt-4 flex items-center justify-center gap-2">
        {(['2x', '3x'] as const).map((diff) => {
          const isSelected = activeDifficulty === diff;
          return (
            <button
              key={diff}
              type="button"
              disabled={mode === 'live'}
              onClick={() => handleOverrideDifficulty(diff)}
              className={`h-[32px] w-[72px] rounded-full border font-mono text-xs font-black tracking-wider transition-all ${
                mode === 'live' ? 'cursor-default' : 'cursor-pointer'
              } ${
                isSelected
                  ? 'border-neon bg-neon/10 text-neon shadow-[0_0_18px_-8px_var(--neon)]'
                  : 'border-border text-muted-foreground hover:border-neon/50'
              }`}
            >
              {diff.toUpperCase()}
            </button>
          );
        })}
      </div>

      <GameActionButtons onStart={handleStart} onReset={handleReset} />

      {/* Recent history from west_gold/history */}
      {history.length > 0 && (
        <div className="mt-6 overflow-hidden rounded-2xl p-4 luxe-card">
          <span className="luxe-hairline-top" />
          <h2 className="text-xs font-extrabold text-muted-foreground">
            سجل الجولات الأخيرة
          </h2>
          <div className="mt-3 divide-y divide-border/60">
            {history.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 py-2 text-xs tabular-nums"
              >
                <span className="font-mono font-bold text-foreground">
                  {item.difficulty?.toUpperCase() ?? '2X'} ·{' '}
                  {item.clearedRows ?? 0}/5
                </span>
                <span
                  className={`font-bold ${
                    item.phase === 'WON'
                      ? 'text-emerald-400'
                      : item.phase === 'LOST'
                        ? 'text-red-400'
                        : 'text-muted-foreground'
                  }`}
                >
                  {PHASE_LABELS[item.phase ?? 'IDLE']}
                </span>
                <span className="font-mono font-black text-neon">
                  {(item.currentWin ?? 0).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </GameShell>
  );
}
