import { useEffect, useState } from 'react';
import { PLATFORMS } from './data/platforms';
import { Platform, ViewState } from './types';
import { soundEngine } from './utils/audio';
import { DualAuraBackground } from './components/DualAuraBackground';
import { TopHeader } from './components/TopHeader';
import { PlatformSelectView } from './components/PlatformSelectView';
import { ActivationFlowView } from './components/ActivationFlowView';
import { GamesHubView } from './components/GamesHubView';
import { CrashGameView } from './components/CrashGameView';
import { DepositAlertModal, DisclaimerModal } from './components/Modals';

const USER_ID_KEY = 'khloud_bet_user_id';
const PLATFORM_ID_KEY = 'khloud_bet_platform_id';

export default function App() {
  const [selectedPlatform, setSelectedPlatform] = useState<Platform>(() => {
    try {
      const savedId = localStorage.getItem(PLATFORM_ID_KEY);
      const found = PLATFORMS.find((p) => p.id === savedId);
      if (found) return found;
    } catch {
      // Ignore storage errors
    }
    return PLATFORMS[0];
  });

  const [userId, setUserId] = useState<string>(() => {
    try {
      return localStorage.getItem(USER_ID_KEY) || '';
    } catch {
      return '';
    }
  });

  const [view, setView] = useState<ViewState>('platform_select');
  const [onlineCount, setOnlineCount] = useState(4120);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showDisclaimer, setShowDisclaimer] = useState(false);
  const [showDepositAlert, setShowDepositAlert] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setOnlineCount((prev) => {
        const delta = Math.floor(Math.random() * 9) - 4;
        return Math.max(3800, Math.min(4600, prev + delta));
      });
    }, 3500);
    return () => clearInterval(timer);
  }, []);

  const handleSelectPlatform = (platform: Platform) => {
    setSelectedPlatform(platform);
    try {
      localStorage.setItem(PLATFORM_ID_KEY, platform.id);
    } catch {
      // Ignore storage errors
    }
  };

  const handleCompleteActivation = (id: string) => {
    setUserId(id);
    try {
      localStorage.setItem(USER_ID_KEY, id);
    } catch {
      // Ignore storage errors
    }
    setView('games_hub');
  };

  const handleResetAccount = () => {
    setUserId('');
    try {
      localStorage.removeItem(USER_ID_KEY);
    } catch {
      // Ignore storage errors
    }
    setView('activation_flow');
  };

  return (
    <div
      className="min-h-screen bg-[#04070e] text-white flex flex-col relative selection:bg-emerald-500/40"
      dir="rtl"
    >
      <DualAuraBackground />

      <TopHeader
        onlineCount={onlineCount}
        latency={selectedPlatform.latency}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled(soundEngine.toggleMute())}
        onOpenDisclaimer={() => {
          soundEngine.playClick();
          setShowDisclaimer(true);
        }}
        onGoHome={() => {
          soundEngine.playClick();
          setView('platform_select');
        }}
      />

      <main className="relative z-10 flex-1 flex flex-col justify-start pb-12 pt-2">
        {view === 'platform_select' && (
          <PlatformSelectView
            selectedPlatform={selectedPlatform}
            onSelectPlatform={handleSelectPlatform}
            onProceed={() => setView(userId ? 'games_hub' : 'activation_flow')}
          />
        )}

        {view === 'activation_flow' && (
          <ActivationFlowView
            platform={selectedPlatform}
            onBack={() => setView('platform_select')}
            onComplete={handleCompleteActivation}
          />
        )}

        {view === 'games_hub' && (
          <GamesHubView
            platform={selectedPlatform}
            userId={userId}
            onSelectGame={(gameId) => {
              if (!userId) {
                setView('activation_flow');
                return;
              }
              if (gameId === 'crash') {
                setView('game_crash');
              }
            }}
            onBack={() => setView('platform_select')}
            onResetAccount={handleResetAccount}
          />
        )}

        {view === 'game_crash' && (
          <CrashGameView
            platform={selectedPlatform}
            userId={userId}
            onlineCount={onlineCount}
            onBack={() => setView('games_hub')}
            onOpenDepositAlert={() => setShowDepositAlert(true)}
          />
        )}
      </main>

      <DisclaimerModal
        isOpen={showDisclaimer}
        onClose={() => setShowDisclaimer(false)}
      />

      <DepositAlertModal
        isOpen={showDepositAlert}
        onClose={() => setShowDepositAlert(false)}
      />
    </div>
  );
}
