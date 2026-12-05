import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, Copy } from 'lucide-react';
import { PROMO_CODE } from '../data/config';
import { showToast } from './ToastContainer';

const DURATION_SECONDS = 20;

export function NoticeModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [secondsLeft, setSecondsLeft] = useState(DURATION_SECONDS);

  useEffect(() => {
    if (!open) {
      setSecondsLeft(DURATION_SECONDS);
      return;
    }

    setSecondsLeft(DURATION_SECONDS);
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          onClose();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [open, onClose]);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(PROMO_CODE);
    } catch {
      // Ignore clipboard permission errors
    }
    showToast(`تم نسخ البروموكود: ${PROMO_CODE}`);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/85 p-5 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ scale: 0.92, y: 24, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            className="relative w-full max-w-sm overflow-hidden rounded-3xl p-5 luxe-card"
          >
            <span className="luxe-hairline-top" />
            <span className="sheen" />

            <div className="relative flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-neon/12 ring-1 ring-neon/40 neon-glow">
                  <AlertTriangle className="h-5 w-5 text-neon" />
                </span>
                <div>
                  <h2 className="text-base font-black text-foreground">
                    تنبيه هام قبل التشغيل
                  </h2>
                  <p className="text-[11px] font-semibold text-muted-foreground">
                    تغلق الرسالة تلقائياً خلال{' '}
                    <span className="font-mono font-black text-neon tabular-nums">
                      {secondsLeft}
                    </span>{' '}
                    ثانية
                  </p>
                </div>
              </div>

              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-neon/40 bg-neon/10 font-mono text-xs font-black text-neon tabular-nums">
                {secondsLeft}s
              </span>
            </div>

            <div className="relative mt-5 space-y-3 rounded-2xl border border-neon/25 bg-black/35 p-4 text-right">
              <p className="text-sm font-extrabold leading-relaxed text-foreground">
                لازم تكون مسجل بالبرموكود{' '}
                <span className="font-mono text-neon">{PROMO_CODE}</span>
              </p>
              <p className="text-sm font-extrabold leading-relaxed text-foreground">
                وتكون عامل إيداع{' '}
                <span className="font-mono text-neon tabular-nums">300</span>ج
                عشان الاسكربت يشتغل معاك
              </p>
              <div className="border-t border-border/80 pt-3">
                <p className="text-xs font-bold leading-relaxed text-amber-300">
                  لو الإيداع اقل من 300 الاسكربت مش هيشتغل
                </p>
              </div>
            </div>

            <div className="relative mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
              <motion.div
                className="h-full rounded-full bg-neon shadow-[0_0_12px_var(--neon)]"
                initial={{ width: '100%' }}
                animate={{ width: `${(secondsLeft / DURATION_SECONDS) * 100}%` }}
                transition={{ duration: 0.4, ease: 'linear' }}
              />
            </div>

            <div className="relative mt-4 grid grid-cols-[auto_1fr] gap-2.5">
              <button
                type="button"
                onClick={copyCode}
                className="flex h-12 cursor-pointer items-center justify-center gap-1.5 rounded-[0.9rem] border border-neon/40 bg-neon/10 px-4 text-xs font-bold text-neon transition-colors hover:bg-neon/20"
              >
                <Copy className="h-4 w-4" />
                <span>نسخ {PROMO_CODE}</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="btn-white"
              >
                حسناً، متابعة
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
