import type { ReactNode } from 'react';
import {
  TicketPercent,
  Wallet,
  Fingerprint,
  Gamepad2,
} from 'lucide-react';

export type StepBadgeKind = 'promo' | 'deposit' | 'id' | 'game';

export function StepBadge({ kind }: { kind: StepBadgeKind }) {
  const icons: Record<StepBadgeKind, ReactNode> = {
    promo: <TicketPercent className="h-5 w-5 text-neon" />,
    deposit: <Wallet className="h-5 w-5 text-neon" />,
    id: <Fingerprint className="h-5 w-5 text-neon" />,
    game: <Gamepad2 className="h-5 w-5 text-neon" />,
  };

  return (
    <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-2xl border border-neon/25 bg-neon/5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
      {icons[kind]}
    </span>
  );
}

export function WildWestSymbol() {
  return (
    <div className="relative grid h-full w-full place-items-center bg-gradient-to-br from-[#1f1606] via-[#0e1525] to-[#04060c]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(251,191,36,0.28),transparent_68%)]" />
      <svg viewBox="0 0 80 80" className="relative h-16 w-16 drop-shadow-[0_0_16px_rgba(251,191,36,0.6)]" aria-hidden="true">
        <defs>
          <linearGradient id="goldStar" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="50%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
        </defs>
        <circle cx="40" cy="40" r="30" fill="none" stroke="url(#goldStar)" strokeWidth="2.5" strokeDasharray="4 3" />
        <polygon
          points="40,12 47,29 66,29 51,40 57,58 40,47 23,58 29,40 14,29 33,29"
          fill="url(#goldStar)"
          stroke="#fef9c3"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <circle cx="40" cy="39" r="7" fill="#0c1220" stroke="#fde047" strokeWidth="1.5" />
      </svg>
    </div>
  );
}
