import { SITE_LOGO, SITE_NAME } from '../data/config';

export function Header() {
  return (
    <header className="sticky top-0 z-30 glass-panel border-x-0 border-t-0 border-b border-b-neon/30">
      <div className="mx-auto flex h-14 max-w-md items-center gap-3 px-4">
        <img
          src={SITE_LOGO}
          alt={SITE_NAME}
          width={32}
          height={32}
          className="h-8 w-8 rounded-full object-cover p-0.5 ring-1 ring-neon/50"
        />
        <span className="text-lg font-extrabold tracking-wide whitespace-nowrap shrink-0">
          <span className="neon-text">الاسكربت</span>{' '}
          <span className="text-foreground">الذكي</span>
        </span>
      </div>
    </header>
  );
}
