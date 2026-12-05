import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { GameActionButtons, GameShell } from './GameShell';
import { WildWestSymbol } from '../CustomIcons';
import { showToast } from '../ToastContainer';

export function WildWestGame({
  userId,
  onBack,
}: {
  userId: string;
  onBack: () => void;
}) {
  const [columns, setColumns] = useState<2 | 3>(2);
  const [winnerIdx, setWinnerIdx] = useState<number | null>(null);

  const handleStart = () => {
    setWinnerIdx(Math.floor(Math.random() * columns));
    showToast('تم توليد إشارة جديدة');
  };

  const handleReset = () => {
    setWinnerIdx(null);
    showToast('تمت إعادة البدء');
  };

  const handleColumns = (col: 2 | 3) => {
    setColumns(col);
    setWinnerIdx(null);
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
      <div dir="ltr" className="mt-6 flex items-center justify-center gap-3">
        {Array.from({ length: columns }).map((_, idx) => {
          const isWinner = winnerIdx === idx;
          return (
            <div
              key={idx}
              className={`relative h-[110px] max-w-[140px] flex-1 overflow-hidden rounded-2xl border transition-all ${
                isWinner
                  ? 'border-neon shadow-[0_0_36px_-10px_var(--neon)]'
                  : 'border-border bg-gradient-to-b from-secondary/70 to-black/60'
              }`}
            >
              <AnimatePresence>
                {isWinner && (
                  <motion.div
                    key="sym"
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 280, damping: 18 }}
                    className="absolute inset-0"
                  >
                    <WildWestSymbol />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      <div dir="ltr" className="mt-4 flex items-center justify-center gap-2">
        {([2, 3] as const).map((col) => (
          <button
            key={col}
            type="button"
            onClick={() => handleColumns(col)}
            className={`h-[30px] w-[68px] cursor-pointer rounded-full border font-mono text-xs font-black tracking-wider transition-all ${
              columns === col
                ? 'border-neon bg-neon/10 text-neon shadow-[0_0_18px_-8px_var(--neon)]'
                : 'border-border text-muted-foreground hover:border-neon/50'
            }`}
          >
            X{col}
          </button>
        ))}
      </div>

      <GameActionButtons onStart={handleStart} onReset={handleReset} />
    </GameShell>
  );
}
