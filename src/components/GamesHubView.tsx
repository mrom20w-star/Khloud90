import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Cpu,
  LogOut,
  Plane,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { ASSETS } from '../data/platforms';
import { Platform } from '../types';
import { soundEngine } from '../utils/audio';
import { BrandLogo } from './BrandLogo';

interface GamesHubViewProps {
  platform: Platform;
  userId: string;
  onSelectGame: (gameId: 'crash') => void;
  onBack: () => void;
  onResetAccount: () => void;
}

export const GamesHubView: React.FC<GamesHubViewProps> = ({
  platform,
  userId,
  onSelectGame,
  onBack,
  onResetAccount,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="flex flex-col min-h-full py-6 px-4 sm:px-6 max-w-md mx-auto w-full gap-5">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onBack();
          }}
          title="رجوع"
          className="w-10 h-10 rounded-2xl bg-[#0a101d] border border-white/10 flex items-center justify-center text-zinc-300 hover:text-white hover:border-sky-400/60 transition-all active:scale-95 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5 rtl:rotate-180" />
        </button>

        <div className="flex items-center gap-2">
          <BrandLogo size="sm" />
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-emerald-500/10 to-sky-500/10 border border-emerald-400/35 rounded-full shadow-[0_0_12px_rgba(16,185,129,0.22)]">
            <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" />
            <span className="text-xs font-black tracking-wider bg-gradient-to-r from-emerald-300 to-sky-300 bg-clip-text text-transparent font-cyber whitespace-nowrap">
              Khloud bet VIP
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-[#070b14]/85 border border-emerald-500/25 backdrop-blur-md">
        <div className="flex items-center gap-2 min-w-0">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="text-xs text-zinc-300 font-bold whitespace-nowrap">معرف الحساب المفعل:</span>
          <span className="font-mono-cyber font-black text-white text-xs truncate">
            {userId || 'غير محدد'}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[10px] font-bold text-emerald-300 bg-emerald-950/60 px-2.5 py-0.5 rounded-full border border-emerald-500/40 flex items-center gap-1 whitespace-nowrap">
            <CheckCircle2 className="w-3 h-3" />
            <span>متصل</span>
          </span>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onResetAccount();
            }}
            title="تغيير معرف الحساب"
            className="w-7 h-7 rounded-lg bg-[#0a101d] border border-white/10 hover:border-sky-400/50 flex items-center justify-center text-zinc-400 hover:text-sky-300 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="text-center space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
          لعبة Crash المعتمدة
        </h1>
        <p className="text-xs text-zinc-400 leading-relaxed">
          افتح توقعات Crash المباشرة المتزامنة لحظياً مع سيرفر {platform.name} بدقة {platform.accuracy}
        </p>
      </div>

      <div className="space-y-4">
        <button
          type="button"
          onClick={() => {
            soundEngine.playSuccess();
            onSelectGame('crash');
          }}
          className="w-full text-start group relative rounded-2xl border-2 border-emerald-400/45 bg-[#070b14]/90 hover:border-sky-400 hover:bg-[#0a1220] p-4 transition-all duration-200 cursor-pointer overflow-hidden shadow-lg hover:shadow-neon-dual active:scale-[0.98]"
        >
          <div className="absolute top-0 right-0 bg-gradient-to-r from-emerald-400 to-sky-400 text-[#04070e] text-[9px] font-black px-2.5 py-0.5 rounded-bl-xl flex items-center gap-1 shadow-md">
            <Sparkles className="w-3 h-3 text-[#04070e]" />
            <span>ربط تلقائي مباشر</span>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-16 h-16 rounded-xl overflow-hidden border border-sky-400/45 bg-[#050912] shrink-0 relative group-hover:border-emerald-400 transition-colors p-1 flex items-center justify-center">
              {!imgFailed ? (
                <img
                  src={ASSETS.crashIcon}
                  alt="Crash"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-contain rounded-lg group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <Plane className="w-7 h-7 text-sky-400" />
              )}
            </div>

            <div className="flex flex-col flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-black text-white group-hover:text-emerald-300 transition-colors">
                  Crash Predictor
                </h3>
                <span className="text-[11px] text-zinc-400 font-bold">(الطيارة المباشرة)</span>
              </div>
              <p className="text-[11px] text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
                مزامنة لحظية مع قاعدة البيانات لعرض نقطة الانفجار المؤكدة قبل الإقلاع مباشرة
              </p>

              <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-white/5 gap-2">
                <span className="text-[11px] font-bold text-zinc-400 flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>دقة المزامنة:</span>
                  <strong className="text-sky-300 font-mono-cyber font-black">
                    {platform.accuracy}
                  </strong>
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-300 group-hover:text-sky-300 transition-colors whitespace-nowrap shrink-0">
                  <span>فتح توقعات Crash</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                </span>
              </div>
            </div>
          </div>
        </button>
      </div>
    </div>
  );
};
