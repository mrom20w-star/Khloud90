import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Globe,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { Platform } from '../types';
import { PLATFORMS } from '../data/platforms';
import { soundEngine } from '../utils/audio';
import { BrandLogo } from './BrandLogo';

interface PlatformSelectViewProps {
  selectedPlatform: Platform;
  onSelectPlatform: (platform: Platform) => void;
  onProceed: () => void;
}

export const PlatformSelectView: React.FC<PlatformSelectViewProps> = ({
  selectedPlatform,
  onSelectPlatform,
  onProceed,
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <div className="flex flex-col min-h-full py-6 px-4 sm:px-6 max-w-md mx-auto w-full gap-5">
      <div className="text-center space-y-2.5">
        <div className="flex justify-center">
          <BrandLogo size="lg" showWordmark />
        </div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-emerald-500/10 to-sky-500/10 border border-emerald-400/35 text-xs font-bold text-emerald-300 shadow-[0_0_14px_rgba(16,185,129,0.22)]">
          <Sparkles className="w-3.5 h-3.5 text-sky-400" />
          <span>بوابة سكربت Khloud bet الرسمية VIP</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
          المنصة المعتمدة للهاك
        </h1>
        <p className="text-xs text-zinc-400 font-medium max-w-xs mx-auto leading-relaxed">
          سيرفر {selectedPlatform.name} الرسمي المتزامن مع خوارزميات Khloud bet بدقة{' '}
          {selectedPlatform.accuracy}
        </p>
      </div>

      <div className="space-y-3.5">
        {PLATFORMS.map((platform) => {
          const isSelected = selectedPlatform.id === platform.id;
          return (
            <button
              key={platform.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onSelectPlatform(platform);
              }}
              className={`w-full text-start relative rounded-2xl border p-4 transition-all duration-200 cursor-pointer overflow-hidden ${
                isSelected
                  ? 'bg-gradient-to-r from-emerald-950/60 via-[#07111e] to-sky-950/50 border-emerald-400/80 shadow-neon-dual scale-[1.01]'
                  : 'bg-[#070b14]/80 border-white/10 hover:border-sky-400/50 hover:bg-[#0a1220]'
              }`}
            >
              {platform.recommended && (
                <div className="absolute top-0 right-0 bg-gradient-to-r from-emerald-400 to-sky-400 text-[#04070e] text-[9px] font-black px-2.5 py-0.5 rounded-bl-xl flex items-center gap-1 shadow-md">
                  <Sparkles className="w-3 h-3 text-[#04070e]" />
                  <span>موصى به VIP</span>
                </div>
              )}

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-xl bg-[#050912] border border-sky-400/40 p-1 flex items-center justify-center shrink-0 overflow-hidden shadow-inner">
                    {!failedImages[platform.id] ? (
                      <img
                        src={platform.img}
                        alt={platform.name}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [platform.id]: true }))
                        }
                        className="w-full h-full object-contain rounded-lg"
                      />
                    ) : (
                      <Cpu className="w-6 h-6 text-emerald-400" />
                    )}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-base font-black text-white font-cyber tracking-wide">
                        {platform.name}
                      </span>
                      {isSelected && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 fill-emerald-400/20 shrink-0" />
                      )}
                    </div>
                    <span className="text-[11px] text-zinc-400 font-medium truncate">
                      {platform.tagline}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col items-end shrink-0">
                  <span className="px-2 py-0.5 rounded-lg bg-emerald-500/15 border border-emerald-400/40 text-[11px] font-black text-emerald-300 font-mono-cyber">
                    {platform.accuracy}
                  </span>
                  <span className="text-[9px] font-mono-cyber text-sky-300/80 mt-1">
                    {platform.latency}
                  </span>
                </div>
              </div>

              <div className="mt-3 pt-2.5 border-t border-white/5 flex items-center justify-between text-[10px] text-zinc-400">
                <span className="flex items-center gap-1 text-sky-300 font-bold">
                  <Globe className="w-3 h-3" />
                  <span>{platform.geo}</span>
                </span>
                <span className="text-zinc-500">
                  البروموكود المعتمد:{' '}
                  <strong className="text-emerald-300 font-mono-cyber">{platform.promoCode}</strong>
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-2 text-center text-xs">
        <div className="p-2.5 rounded-xl bg-[#070b14]/75 border border-emerald-500/25 flex items-center justify-center gap-1.5 text-zinc-300">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span className="text-[10px] font-bold whitespace-nowrap">حماية مشفّرة 100%</span>
        </div>
        <div className="p-2.5 rounded-xl bg-[#070b14]/75 border border-sky-500/25 flex items-center justify-center gap-1.5 text-zinc-300">
          <Zap className="w-3.5 h-3.5 text-sky-400 shrink-0" />
          <span className="text-[10px] font-bold whitespace-nowrap">سيرفر معتمد فوري</span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          soundEngine.playSuccess();
          onProceed();
        }}
        className="w-full h-13 rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-400 to-sky-400 hover:from-emerald-300 hover:to-sky-300 text-[#04070e] font-black text-sm tracking-wide flex items-center justify-center gap-2 shadow-neon-dual active:scale-[0.98] transition-all cursor-pointer mt-1 whitespace-nowrap"
      >
        <span>متابعة الشروط والتفعيل ({selectedPlatform.name})</span>
        <ArrowRight className="w-4 h-4 rtl:rotate-180 shrink-0" />
      </button>
    </div>
  );
};
