import React from 'react';
import { Info, Volume2, VolumeX } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface TopHeaderProps {
  onlineCount: number;
  latency: string;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenDisclaimer: () => void;
  onGoHome: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  onlineCount,
  latency,
  soundEnabled,
  onToggleSound,
  onOpenDisclaimer,
  onGoHome,
}) => {
  return (
    <header className="sticky top-0 z-50 w-full backdrop-blur-xl bg-[#04070e]/90 border-b border-emerald-500/20 px-3.5 sm:px-6 py-2.5">
      <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-2.5 text-start cursor-pointer shrink-0 group"
        >
          <BrandLogo size="sm" />
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-cyber font-black tracking-wider text-base sm:text-lg bg-gradient-to-r from-emerald-300 via-teal-300 to-sky-400 bg-clip-text text-transparent text-glow-dual whitespace-nowrap">
                Khloud bet
              </span>
              <span className="text-[9px] font-black tracking-widest px-1.5 py-0.5 rounded bg-gradient-to-r from-emerald-500/20 to-sky-500/20 border border-sky-400/40 text-sky-300">
                VIP
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] text-zinc-400 whitespace-nowrap">
              <span className="font-mono-cyber font-bold text-emerald-400">{latency}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-cyber text-zinc-300 font-semibold">
                {onlineCount.toLocaleString()} متصل
              </span>
            </div>
          </div>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500/10 to-sky-500/10 border border-emerald-400/35 text-xs font-bold text-emerald-300 shadow-[0_0_14px_rgba(16,185,129,0.22)] whitespace-nowrap">
            <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" />
            <span className="text-[11px] font-cyber font-black tracking-wide">سيرفر معتمد مباشر</span>
          </div>

          <button
            type="button"
            onClick={onToggleSound}
            title={soundEnabled ? 'كتم الصوت' : 'تفعيل الصوت'}
            aria-label={soundEnabled ? 'كتم الصوت' : 'تفعيل الصوت'}
            className="w-9 h-9 rounded-xl bg-zinc-900/90 border border-white/10 hover:border-sky-400/50 flex items-center justify-center text-zinc-300 hover:text-sky-300 transition-colors cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-zinc-500" />}
          </button>

          <button
            type="button"
            onClick={onOpenDisclaimer}
            title="إخلاء المسؤولية والمعلومات"
            aria-label="إخلاء المسؤولية والمعلومات"
            className="w-9 h-9 rounded-xl bg-zinc-900/90 border border-white/10 hover:border-emerald-400/50 flex items-center justify-center text-zinc-300 hover:text-emerald-300 transition-colors cursor-pointer"
          >
            <Info className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
