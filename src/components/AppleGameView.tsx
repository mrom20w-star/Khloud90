import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Cpu,
  EyeOff,
  Globe,
  Play,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { APPLE_ROWS, ASSETS } from '../data/platforms';
import {
  generateAndSavePredictions,
  isSafeApple,
  subscribeToAppleM11,
} from '../services/appleFirebase';
import { AppleM11Predictions, Platform } from '../types';
import { soundEngine } from '../utils/audio';
import { BrandLogo } from './BrandLogo';

interface AppleGameViewProps {
  platform: Platform;
  userId: string;
  onlineCount: number;
  onBack: () => void;
  onOpenDepositAlert: () => void;
}

export const AppleGameView: React.FC<AppleGameViewProps> = ({
  platform,
  userId,
  onlineCount,
  onBack,
  onOpenDepositAlert,
}) => {
  const [predictions, setPredictions] = useState<AppleM11Predictions | null>(null);
  const [hasRevealed, setHasRevealed] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scanRow, setScanRow] = useState(0);
  const [roundNumber, setRoundNumber] = useState(0);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [dbClosed, setDbClosed] = useState(false);
  const [closedReason, setClosedReason] = useState<string | null>(null);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [appleImgFailed, setAppleImgFailed] = useState(false);

  const scanIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const scanTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeToAppleM11({
      onPredictionsUpdate: (nextData) => {
        setDbClosed(false);
        setClosedReason(null);
        setConnectionError(null);
        setPredictions(nextData);
      },
      onDatabaseClosed: (reason) => {
        setDbClosed(true);
        setClosedReason(reason);
        setHasRevealed(false);
        setPredictions(null);
      },
      onConnectionError: (msg) => {
        setConnectionError(msg);
      },
    });

    return () => {
      unsubscribe();
      if (scanIntervalRef.current) clearInterval(scanIntervalRef.current);
      if (scanTimeoutRef.current) clearTimeout(scanTimeoutRef.current);
    };
  }, []);

  const isPrimarySafePick = (rowIdx: number, colIdx: number): boolean => {
    if (!isSafeApple(predictions, rowIdx, colIdx)) return false;
    for (let c = 0; c < colIdx; c++) {
      if (isSafeApple(predictions, rowIdx, c)) return false;
    }
    return true;
  };

  const handleStartRound = async () => {
    if (isScanning || dbClosed) return;

    setIsScanning(true);
    setHasRevealed(false);
    setConnectionError(null);
    setScanRow(0);
    soundEngine.playScan();

    scanIntervalRef.current = setInterval(() => {
      setScanRow((prev) => (prev + 1) % 10);
      soundEngine.playRadarTick();
    }, 100);

    const generated = await generateAndSavePredictions();

    scanTimeoutRef.current = setTimeout(() => {
      if (scanIntervalRef.current) {
        clearInterval(scanIntervalRef.current);
        scanIntervalRef.current = null;
      }

      setPredictions(generated);
      setRoundNumber((prev) => prev + 1);
      setLastUpdated(
        new Date().toLocaleTimeString('ar-EG', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
      setIsScanning(false);
      setHasRevealed(true);
      soundEngine.playSuccess();
    }, 1050);
  };

  return (
    <div className="flex flex-col min-h-full py-6 px-3.5 sm:px-6 max-w-lg mx-auto w-full gap-4">
      {/* Top Bar */}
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
            <span
              className={`w-2 h-2 rounded-full ${
                dbClosed ? 'bg-red-500' : 'bg-sky-400 animate-pulse'
              }`}
            />
            <span className="text-[11px] font-black tracking-wider bg-gradient-to-r from-emerald-300 to-sky-300 bg-clip-text text-transparent font-cyber whitespace-nowrap">
              Khloud bet VIP
            </span>
          </div>
        </div>
      </div>

      {/* Game Info Banner */}
      <div className="p-3.5 bg-[#070b14]/85 backdrop-blur-2xl border border-emerald-400/30 rounded-3xl shadow-lg flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-12 h-12 rounded-2xl overflow-hidden border-2 border-emerald-400/60 p-0.5 bg-[#050912] shadow-neon-dual shrink-0 flex items-center justify-center">
            {!appleImgFailed ? (
              <img
                src={ASSETS.appleGood}
                alt="Apple of Fortune"
                referrerPolicy="no-referrer"
                onError={() => setAppleImgFailed(true)}
                className="w-full h-full object-contain rounded-xl"
              />
            ) : (
              <Sparkles className="w-6 h-6 text-emerald-400" />
            )}
          </div>
          <div className="flex flex-col min-w-0">
            <h1 className="text-sm font-black text-white tracking-wide font-cyber truncate">
              توقع تفاحة الحظ (APPLE OF FORTUNE)
            </h1>
            <span className="text-[10px] text-zinc-400 font-bold flex items-center gap-1 truncate">
              <span>
                {platform.name} · ID {userId} · مسار m11 المتزامن
              </span>
            </span>
          </div>
        </div>

        <span className="px-2.5 py-1 rounded-xl bg-gradient-to-r from-emerald-500/15 to-sky-500/15 border border-sky-400/40 text-sky-300 font-mono-cyber font-black text-xs shrink-0 whitespace-nowrap">
          VIP
        </span>
      </div>

      {dbClosed ? (
        <div className="rounded-[28px] border-2 border-red-500/60 bg-red-950/50 backdrop-blur-xl p-6 text-center space-y-3 shadow-[0_0_30px_rgba(239,68,68,0.2)]">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-red-500/15 border border-red-500/40 flex items-center justify-center text-red-400">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h2 className="text-lg font-black text-white">قاعدة البيانات مغلقة</h2>
          <p className="text-xs text-red-200 leading-relaxed">
            تم إيقاف عرض التوقعات فوراً لأن مسار قاعدة البيانات غير متاح حالياً.
          </p>
          {closedReason && (
            <p className="text-[11px] font-mono-cyber text-red-300/90 bg-black/40 px-3 py-1.5 rounded-xl border border-red-500/25 inline-block">
              {closedReason}
            </p>
          )}
        </div>
      ) : (
        <>
          {/* Round Sync Bar */}
          <div className="flex items-center justify-between px-3.5 py-2.5 bg-[#070b14]/85 border border-sky-500/25 rounded-2xl text-xs backdrop-blur-md gap-2">
            <div className="flex items-center gap-2">
              {roundNumber > 0 ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                  <span className="font-bold text-zinc-300">مزامنة m11:</span>
                  <span className="px-2 py-0.5 rounded-lg bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 font-mono-cyber font-black text-xs whitespace-nowrap">
                    جولة #{roundNumber}
                  </span>
                </>
              ) : (
                <>
                  <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse shrink-0" />
                  <span className="font-bold text-zinc-300">مزامنة m11:</span>
                  <span className="px-2 py-0.5 rounded-lg bg-sky-500/15 border border-sky-400/35 text-sky-300 font-bold text-xs whitespace-nowrap">
                    بانتظار بدء الدور
                  </span>
                </>
              )}
            </div>

            {lastUpdated ? (
              <span className="text-[10px] text-zinc-400 font-mono-cyber whitespace-nowrap">
                تحديث: {lastUpdated}
              </span>
            ) : (
              <span className="text-[10px] text-zinc-500 font-medium whitespace-nowrap">
                اضغط "ابدأ الدور" للبدء
              </span>
            )}
          </div>

          {connectionError && (
            <div className="p-3 rounded-2xl bg-red-950/70 border border-red-500/40 text-xs text-red-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{connectionError}</span>
            </div>
          )}

          {/* 10x5 Prediction Matrix (Row 9 at top down to Row 0 at bottom) */}
          <div className="relative bg-[#070b14]/90 backdrop-blur-2xl border-2 border-emerald-400/45 rounded-[28px] p-3 sm:p-5 shadow-neon-dual">
            <div className="absolute inset-0 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:18px_18px] opacity-10 pointer-events-none rounded-[28px]" />

            {/* Column Headers */}
            <div
              className="relative z-10 flex items-center gap-2 sm:gap-3 px-1 pb-1.5 mb-1.5 border-b border-white/5"
              dir="ltr"
            >
              <div className="w-14 sm:w-16 shrink-0 text-center">
                <span className="text-[9px] font-black font-mono-cyber text-zinc-500 tracking-widest">
                  المضاعف
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1.5 sm:gap-2 flex-1">
                {[1, 2, 3, 4, 5].map((colNum) => (
                  <div key={colNum} className="text-center">
                    <span className="text-[10px] font-black font-mono-cyber text-sky-300 bg-[#0a101d] px-1.5 py-0.5 rounded border border-white/5">
                      C{colNum}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Rows 9 down to 0 */}
            <div className="relative z-10 flex flex-col gap-1.5" dir="ltr">
              {APPLE_ROWS.map((rowInfo) => {
                const isRowScanning = isScanning && scanRow === rowInfo.row;

                return (
                  <div
                    key={rowInfo.row}
                    className={`flex items-center gap-2 sm:gap-3 p-1 rounded-xl transition-all duration-200 ${
                      isRowScanning
                        ? 'bg-gradient-to-r from-emerald-500/15 to-sky-500/15 border border-sky-400/60 shadow-neon-dual scale-[1.01]'
                        : 'bg-[#0a101d]/55 border border-white/5'
                    }`}
                  >
                    <div className="w-14 sm:w-16 shrink-0 flex flex-col items-start leading-tight pl-1">
                      <span className="text-[11px] sm:text-xs font-black font-mono-cyber bg-gradient-to-r from-emerald-300 to-sky-300 bg-clip-text text-transparent tracking-tight">
                        {rowInfo.mult}
                      </span>
                      <span className="text-[8px] text-zinc-500 font-medium">
                        صف {rowInfo.row + 1}
                      </span>
                    </div>

                    <div className="grid grid-cols-5 gap-1.5 sm:gap-2 flex-1">
                      {[0, 1, 2, 3, 4].map((cIdx) => {
                        const isSafe = isSafeApple(predictions, rowInfo.row, cIdx);
                        const primary = isPrimarySafePick(rowInfo.row, cIdx);

                        return (
                          <div
                            key={cIdx}
                            className={`aspect-square rounded-xl border flex flex-col items-center justify-center relative transition-all duration-200 overflow-hidden select-none ${
                              hasRevealed && isSafe
                                ? primary
                                  ? 'border-2 border-sky-400 bg-emerald-500/15 shadow-[0_0_16px_rgba(52,211,153,0.55)] scale-105 z-10'
                                  : 'border-2 border-emerald-400/80 bg-emerald-500/10 shadow-[0_0_12px_rgba(57,255,20,0.3)] scale-105 z-10'
                                : hasRevealed && !isSafe
                                  ? 'border-white/5 bg-white/[0.02]'
                                  : isRowScanning
                                    ? 'border-sky-400/70 bg-sky-950/40'
                                    : 'border-white/10 bg-[#0a101d]/80 hover:border-emerald-400/40'
                            }`}
                          >
                            {hasRevealed && primary && (
                              <div
                                title="أفضل اختيار آمن"
                                className="absolute top-0.5 right-0.5 z-20 bg-gradient-to-r from-emerald-400 to-sky-400 text-[#04070e] text-[7px] font-black px-1 rounded-full shadow-sm"
                              >
                                ★
                              </div>
                            )}

                            {hasRevealed ? (
                              isSafe ? (
                                <div className="w-full h-full p-1 flex items-center justify-center animate-cell-reveal">
                                  {!appleImgFailed ? (
                                    <img
                                      src={ASSETS.appleGood}
                                      alt="تفاحة سليمة"
                                      referrerPolicy="no-referrer"
                                      onError={() => setAppleImgFailed(true)}
                                      className="w-[82%] h-[82%] object-contain rounded-full drop-shadow-[0_0_10px_rgba(52,211,153,0.9)]"
                                    />
                                  ) : (
                                    <ShieldCheck className="w-5 h-5 text-emerald-400" />
                                  )}
                                </div>
                              ) : (
                                <div className="w-full h-full p-1 flex items-center justify-center animate-cell-reveal">
                                  {!appleImgFailed ? (
                                    <img
                                      src={ASSETS.appleGood}
                                      alt="تفاحة تالفة"
                                      referrerPolicy="no-referrer"
                                      onError={() => setAppleImgFailed(true)}
                                      className="w-[80%] h-[80%] object-contain rounded-full opacity-20 grayscale"
                                    />
                                  ) : (
                                    <span className="w-2.5 h-2.5 rounded-full bg-zinc-700/60" />
                                  )}
                                </div>
                              )
                            ) : isScanning ? (
                              <div
                                className="w-2.5 h-2.5 rounded-full bg-sky-400 shadow-[0_0_10px_#38bdf8] animate-ping"
                                style={{ animationDelay: `${cIdx * 90}ms` }}
                              />
                            ) : (
                              <div className="w-2 h-2 rounded-full bg-zinc-700/60 border border-white/10 shadow-sm" />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Grid Status Footer */}
            <div className="relative z-10 mt-3 text-center">
              {isScanning ? (
                <div className="flex items-center justify-center gap-2 text-xs font-bold text-sky-300">
                  <Cpu className="w-4 h-4 animate-spin text-emerald-400" />
                  <span>جارٍ توليد ومزامنة توقعات m11 على السيرفر...</span>
                </div>
              ) : hasRevealed ? (
                <div className="flex items-center justify-center gap-1.5 text-xs font-black text-emerald-300">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>تم كشف مسار التفاحات السليمة من الصف 1 إلى الصف 10 بنجاح!</span>
                </div>
              ) : (
                <p className="text-xs text-zinc-400">
                  انقر على زر "ابدأ الدور" لتوليد وكشف أماكن التفاحات السليمة
                </p>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleStartRound}
              disabled={isScanning}
              className="w-full h-13 rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-400 to-sky-400 hover:from-emerald-300 hover:to-sky-300 text-[#04070e] font-black text-sm tracking-wide flex items-center justify-center gap-2 shadow-neon-dual active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-[#04070e] shrink-0" />
              <span>
                {isScanning
                  ? 'جارٍ مسح وتوليد توقعات الدور الجديد...'
                  : hasRevealed
                    ? `بدء دور جديد (تحديث m11 لجولة #${roundNumber + 1})`
                    : 'ابدأ الدور (كشف توقعات الجولة المباشرة)'}
              </span>
            </button>

            {hasRevealed && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setHasRevealed(false);
                }}
                className="w-full h-10 rounded-xl bg-[#0a101d] border border-white/10 hover:border-sky-400/50 text-zinc-300 hover:text-white font-bold text-xs tracking-wide flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
              >
                <EyeOff className="w-3.5 h-3.5 shrink-0" />
                <span>إخفاء التوقعات الحالية</span>
              </button>
            )}
          </div>
        </>
      )}

      {/* Live Telemetry & Deposit Reminder Cards */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 bg-[#070b14]/85 border border-emerald-500/25 rounded-2xl flex items-center gap-2.5 backdrop-blur-md">
          <Globe className="w-4 h-4 text-emerald-400 shrink-0" />
          <div className="flex flex-col">
            <span className="text-[9px] text-zinc-400 font-bold tracking-wider">المتصلين الآن</span>
            <span className="text-xs font-black font-mono-cyber text-white">
              {onlineCount.toLocaleString()}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onOpenDepositAlert();
          }}
          className="text-start p-3 bg-[#070b14]/85 border border-sky-500/25 hover:border-sky-400/60 rounded-2xl flex items-center gap-2.5 backdrop-blur-md transition-colors cursor-pointer"
        >
          <AlertTriangle className="w-4 h-4 text-sky-400 shrink-0" />
          <div className="flex flex-col">
            <span className="text-[9px] text-zinc-400 font-bold tracking-wider">حالة السيرفر</span>
            <span className="text-xs font-black font-mono-cyber text-emerald-300">
              {dbClosed ? 'مغلق حالياً' : `متصل مباشر ${platform.accuracy}`}
            </span>
          </div>
        </button>
      </div>
    </div>
  );
};
