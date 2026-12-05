import { useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';

export interface ToastItem {
  id: number;
  message: string;
  icon?: ReactNode;
}

type Listener = (toasts: ToastItem[]) => void;

let counter = 0;
let currentToasts: ToastItem[] = [];
const listeners = new Set<Listener>();

function emit() {
  listeners.forEach((l) => l([...currentToasts]));
}

export function showToast(message: string, options?: { icon?: ReactNode }) {
  const id = ++counter;
  currentToasts = [...currentToasts.slice(-2), { id, message, icon: options?.icon }];
  emit();

  setTimeout(() => {
    currentToasts = currentToasts.filter((t) => t.id !== id);
    emit();
  }, 3000);
}

export function ToastContainer() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    listeners.add(setToasts);
    return () => {
      listeners.delete(setToasts);
    };
  }, []);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-4 z-[60] mx-auto flex max-w-md flex-col items-center gap-2 px-4"
    >
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: -16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            className="pointer-events-auto flex w-full items-center gap-2.5 rounded-2xl border border-neon/35 bg-[#0c111d]/95 px-4 py-3 text-xs font-bold text-foreground shadow-[0_12px_32px_-12px_rgba(0,0,0,0.85),0_0_20px_-8px_var(--neon)] backdrop-blur-md"
          >
            {t.icon && <span className="shrink-0">{t.icon}</span>}
            <span className="flex-1 text-right">{t.message}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
