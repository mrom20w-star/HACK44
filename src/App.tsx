import { useEffect, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import type { GameId } from './data/config';
import { attachGlobalClickSound } from './utils/sound';
import { AtmosphericBackground, ParticlesCanvas } from './components/BackgroundEffects';
import { ToastContainer } from './components/ToastContainer';
import { SplashScreen } from './components/SplashScreen';
import { TermsChecklist } from './components/TermsChecklist';
import { NoticeModal } from './components/NoticeModal';
import { WildWestGame } from './components/games/WildWestGame';

type ScreenState = 'splash' | 'terms' | 'game';

export default function App() {
  const [screen, setScreen] = useState<ScreenState>('splash');
  const [showNotice, setShowNotice] = useState(false);
  const [selectedGame, setSelectedGame] = useState<GameId | null>(null);
  const [userId, setUserId] = useState('');

  useEffect(() => {
    return attachGlobalClickSound();
  }, []);

  const handleSplashDone = () => {
    setScreen('terms');
    setShowNotice(true);
  };

  const handleBackToTerms = () => setScreen('terms');

  return (
    <div dir="rtl" className="relative min-h-screen bg-background text-foreground">
      <AtmosphericBackground />
      <ParticlesCanvas count={90} />
      <ToastContainer />

      <div className="relative z-10">
        <AnimatePresence mode="wait">
          {screen === 'splash' && (
            <SplashScreen key="splash" onDone={handleSplashDone} />
          )}

          {screen === 'terms' && (
            <TermsChecklist
              key="terms"
              initialUserId={userId}
              onVerified={(gameId, verifiedId) => {
                setSelectedGame(gameId);
                setUserId(verifiedId);
                setScreen('game');
              }}
            />
          )}

          {screen === 'game' && selectedGame === 'wild-west' && (
            <WildWestGame
              key="wild"
              userId={userId}
              onBack={handleBackToTerms}
            />
          )}
        </AnimatePresence>
      </div>

      <NoticeModal open={showNotice} onClose={() => setShowNotice(false)} />
    </div>
  );
}
