import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Loader2, ShieldCheck } from 'lucide-react';

export function SpinnerOverlay({ open }: { open: boolean }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/70 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.85, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 22 }}
            className="grid h-20 w-20 place-items-center rounded-[20px] bg-muted ring-1 ring-border"
          >
            <svg className="h-11 w-11 animate-spin" viewBox="0 0 50 50" aria-hidden="true">
              <circle
                cx="25"
                cy="25"
                r="20"
                fill="none"
                strokeWidth="5"
                className="stroke-secondary"
              />
              <circle
                cx="25"
                cy="25"
                r="20"
                fill="none"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray="90 160"
                className="stroke-neon"
              />
            </svg>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const ACTIVATION_STEPS = [
  'جارٍ التحقق من ID المستخدم',
  'جارٍ التحقق من الخوادم',
  'جارٍ ربط حسابك بالموقع',
  'تم ربط حسابك بنجاح',
];

export function ActivationModal({
  open,
  onDone,
}: {
  open: boolean;
  onDone: () => void;
}) {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    if (!open) {
      setStepIndex(0);
      return;
    }
    const timers = [
      setTimeout(() => setStepIndex(1), 1300),
      setTimeout(() => setStepIndex(2), 2600),
      setTimeout(() => setStepIndex(3), 3900),
      setTimeout(() => onDone(), 5000),
    ];
    return () => timers.forEach(clearTimeout);
  }, [open, onDone]);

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
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-neon/12 ring-1 ring-neon/40 neon-glow">
                <ShieldCheck className="h-5 w-5 text-neon" />
              </span>
              <div>
                <h3 className="text-sm font-extrabold">تفعيل الاسكربت</h3>
                <p className="text-[11px] text-muted-foreground">
                  لا تغلق الصفحة أثناء المعالجة
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-3">
              {ACTIVATION_STEPS.map((label, idx) => {
                const state =
                  idx < stepIndex ? 'done' : idx === stepIndex ? 'active' : 'idle';
                return (
                  <div
                    key={label}
                    className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 transition-all ${
                      state === 'idle'
                        ? 'border-border bg-transparent opacity-45'
                        : 'border-neon/30 bg-transparent'
                    }`}
                  >
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-neon/10 ring-1 ring-neon/30">
                      {state === 'done' ? (
                        <Check className="h-4 w-4 text-neon" />
                      ) : state === 'active' ? (
                        <Loader2 className="h-4 w-4 animate-spin text-neon" />
                      ) : (
                        <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground" />
                      )}
                    </span>
                    <span className="text-xs font-bold">{label}</span>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/10">
              <motion.div
                className="h-full rounded-full bg-neon shadow-[0_0_12px_var(--neon)]"
                animate={{
                  width: `${((stepIndex + 1) / ACTIVATION_STEPS.length) * 100}%`,
                }}
                transition={{ type: 'spring', stiffness: 140, damping: 22 }}
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
