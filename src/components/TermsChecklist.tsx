import { useState, type ReactNode } from 'react';
import { motion } from 'motion/react';
import {
  Banknote,
  CheckCircle2,
  Copy,
  DollarSign,
  ShieldCheck,
} from 'lucide-react';
import {
  DEPOSIT_EGP,
  DEPOSIT_USD,
  GAMES,
  PROMO_CODE,
  SITE_LOGO,
  SITE_NAME,
  type GameId,
} from '../data/config';
import { Header } from './Header';
import { ActivationModal, SpinnerOverlay } from './LoadingModals';
import { StepBadge, type StepBadgeKind } from './CustomIcons';
import { showToast } from './ToastContainer';

function isValidUserId(val: string) {
  return /^\d+$/.test(val.trim());
}

function TimelineStep({
  index,
  title,
  subtitle,
  badgeKind,
  done,
  children,
}: {
  index: number;
  title: string;
  subtitle?: string;
  badgeKind: StepBadgeKind;
  done?: boolean;
  children: ReactNode;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ type: 'spring', stiffness: 220, damping: 26 }}
      className="relative pr-9"
    >
      <span className="absolute right-[13px] top-8 bottom-[-1rem] w-px bg-gradient-to-b from-neon/40 to-transparent" />
      <span
        className={`step-chip absolute right-0 top-2 ${
          done ? '!bg-neon !text-background' : ''
        }`}
      >
        {done ? <CheckCircle2 className="h-4 w-4" /> : index}
      </span>

      <div className="group relative overflow-hidden rounded-2xl p-4 luxe-card transition-all duration-300 hover:border-neon/35 hover:shadow-[0_0_40px_-24px_var(--neon)]">
        <span className="luxe-hairline-top" />
        <span className="pointer-events-none absolute -right-16 -top-16 h-32 w-32 rounded-full bg-neon/10 blur-2xl" />

        <div className="flex items-start justify-between gap-3">
          <StepBadge kind={badgeKind} />
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-extrabold leading-6 text-foreground">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-1 text-[11px] text-muted-foreground">{subtitle}</p>
            )}
          </div>
        </div>

        {children}
      </div>
    </motion.section>
  );
}

export function TermsChecklist({
  initialUserId = '',
  onVerified,
}: {
  initialUserId?: string;
  onVerified: (gameId: GameId, userId: string) => void;
}) {
  const [userId, setUserId] = useState(initialUserId);
  const [selectedGame, setSelectedGame] = useState<GameId | null>(null);
  const [connectingGame, setConnectingGame] = useState(false);
  const [activating, setActivating] = useState(false);

  const copyPromo = async () => {
    try {
      await navigator.clipboard.writeText(PROMO_CODE);
    } catch {
      // Ignore clipboard permission restrictions
    }
    showToast(`تم نسخ البروموكود: ${PROMO_CODE}`);
  };

  const handleSelectGame = (gameId: GameId) => {
    if (connectingGame) return;
    setConnectingGame(true);
    setTimeout(() => {
      setConnectingGame(false);
      setSelectedGame(gameId);
      showToast('تم الاتصال باللعبة المطلوبة');
    }, 3000);
  };

  const validId = isValidUserId(userId);
  const completedCount = [validId, !!selectedGame].filter(Boolean).length;

  const handleVerify = () => {
    if (!validId) {
      showToast('الرجاء إدخال رقم الـ ID الخاص بك');
      return;
    }
    if (!selectedGame) {
      showToast('الرجاء اختيار اللعبة المطلوبة');
      return;
    }
    setActivating(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35 }}
      className="relative min-h-screen"
    >
      <Header />
      <main className="relative mx-auto max-w-md px-4 pt-8">
        <div className="relative overflow-hidden rounded-3xl p-4 luxe-card">
          <span className="luxe-hairline-top" />
          <span className="sheen" />

          <div className="relative flex items-center gap-3">
            <img
              src={SITE_LOGO}
              alt={SITE_NAME}
              width={48}
              height={48}
              className="h-12 w-12 shrink-0 rounded-xl object-cover ring-1 ring-neon/40"
            />
            <div className="min-w-0 flex-1">
              <p className="text-[11px] tracking-widest text-muted-foreground">
                تفعيل الاسكربت
              </p>
              <h1 className="bg-gradient-to-l from-foreground to-neon bg-clip-text text-lg font-black leading-snug text-transparent">
                الرجاء إكمال الشروط الآتية
              </h1>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-neon/30 bg-neon/10 px-2.5 py-1 text-[10px] font-bold text-neon">
              <ShieldCheck className="h-3 w-3" />
              معتمد
            </span>
          </div>

          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
            <motion.div
              className="h-full rounded-full bg-neon shadow-[0_0_12px_var(--neon)]"
              animate={{ width: `${20 + completedCount * 40}%` }}
              transition={{ type: 'spring', stiffness: 160, damping: 24 }}
            />
          </div>
        </div>

        <div className="mt-7 space-y-5">
          <TimelineStep
            index={1}
            title="التسجيل بالبروموكود الخاص بالاسكربت"
            subtitle="لازم تكون مسجل بالبروموكود قبل التشغيل"
            badgeKind="promo"
          >
            <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-neon/25 bg-transparent px-3 py-2.5">
              <span className="font-mono text-xl font-black tracking-[0.3em] text-foreground">
                {PROMO_CODE}
              </span>
              <button
                type="button"
                onClick={copyPromo}
                className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-neon/40 bg-neon/10 px-3 py-1.5 text-xs font-bold text-neon transition-colors hover:bg-neon/20"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>نسخ الكود</span>
              </button>
            </div>
          </TimelineStep>

          <TimelineStep
            index={2}
            title={`إيداع مبلغ بحد أدنى ${DEPOSIT_EGP} جنيه أو ${DEPOSIT_USD} دولار`}
            subtitle="لو الإيداع أقل من 300 جنيه الاسكربت مش هيشتغل"
            badgeKind="deposit"
          >
            <div className="mt-4 grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-border bg-transparent p-3 text-center transition-colors hover:border-neon/40">
                <Banknote className="mx-auto h-6 w-6 text-neon" />
                <p className="mt-1 text-lg font-black text-foreground tabular-nums">
                  {DEPOSIT_EGP} EGP
                </p>
                <p className="text-[10px] text-muted-foreground">الجنيه المصري</p>
              </div>
              <div className="rounded-xl border border-border bg-transparent p-3 text-center transition-colors hover:border-neon/40">
                <DollarSign className="mx-auto h-6 w-6 text-neon" />
                <p className="mt-1 text-lg font-black text-foreground tabular-nums">
                  ${DEPOSIT_USD} USD
                </p>
                <p className="text-[10px] text-muted-foreground">الدولار الأمريكي</p>
              </div>
            </div>
          </TimelineStep>

          <TimelineStep
            index={3}
            title="إدخل الـ ID الخاص بك"
            subtitle="رقم الحساب داخل المنصة"
            badgeKind="id"
            done={validId}
          >
            <input
              value={userId}
              onChange={(e) => setUserId(e.target.value.replace(/\D/g, ''))}
              inputMode="numeric"
              placeholder="أدخل رقم الـ ID هنا..."
              className="mt-4 h-12 w-full rounded-xl border border-border bg-transparent px-4 font-mono text-foreground outline-none transition-colors placeholder:font-sans placeholder:text-muted-foreground focus:border-neon focus:shadow-[0_0_0_3px_color-mix(in_oklab,var(--neon)_15%,transparent)]"
            />
          </TimelineStep>

          <TimelineStep
            index={4}
            title="اختيار اللعبة المطلوبة"
            subtitle="اللعبة التي سيعمل عليها الاسكربت"
            badgeKind="game"
            done={!!selectedGame}
          >
            <div className="mt-4 grid grid-cols-1 gap-3">
              {GAMES.map((game) => {
                const isSelected = selectedGame === game.id;
                return (
                  <motion.button
                    key={game.id}
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleSelectGame(game.id)}
                    className={`relative flex h-[96px] w-full cursor-pointer items-end justify-center overflow-hidden rounded-xl border bg-transparent text-sm font-extrabold transition-all hover:border-neon/60 ${
                      isSelected
                        ? 'border-neon text-neon shadow-[0_0_24px_-8px_var(--neon)]'
                        : 'border-border text-foreground'
                    }`}
                  >
                    <img
                      src={game.image}
                      alt={game.name}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover opacity-80"
                    />
                    <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                    <span className="relative z-10 mb-2.5 px-2 text-center leading-tight tracking-wide">
                      {game.name}
                    </span>
                    {isSelected && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute left-2.5 top-2.5 z-10"
                      >
                        <CheckCircle2 className="h-5 w-5 text-neon" />
                      </motion.span>
                    )}
                  </motion.button>
                );
              })}
            </div>
          </TimelineStep>
        </div>

        <button
          type="button"
          onClick={handleVerify}
          className="btn-white mb-12 mt-8 h-14 text-lg"
        >
          التحقق
        </button>
      </main>

      <SpinnerOverlay open={connectingGame} />
      <ActivationModal
        open={activating}
        onDone={() => {
          setActivating(false);
          if (selectedGame) {
            onVerified(selectedGame, userId.trim());
          }
        }}
      />
    </motion.div>
  );
}
