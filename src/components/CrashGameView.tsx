import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Flame,
  Globe,
  Lock,
  Plane,
  Radio,
  Send,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { ASSETS } from '../data/platforms';
import {
  subscribeToCrashDatabase,
  writeCrashOverride,
} from '../services/crashFirebase';
import {
  CrashLiveState,
  CrashPhase,
  LockedCrashPrediction,
  ObservedCrashRound,
  Platform,
} from '../types';
import { soundEngine } from '../utils/audio';
import { BrandLogo } from './BrandLogo';

interface CrashGameViewProps {
  platform: Platform;
  userId: string;
  onlineCount: number;
  onBack: () => void;
  onOpenDepositAlert: () => void;
}

const PHASE_META: Record<
  CrashPhase,
  { label: string; badgeClass: string; dotClass: string }
> = {
  waiting: {
    label: 'مرحلة الانتظار (waiting) · جاهز للإقلاع',
    badgeClass: 'bg-emerald-500/15 border-emerald-400/45 text-emerald-300',
    dotClass: 'bg-emerald-400 animate-pulse',
  },
  flight: {
    label: 'الطيارة في الجو (flight) · التحديث مقفل',
    badgeClass: 'bg-sky-500/15 border-sky-400/45 text-sky-300',
    dotClass: 'bg-sky-400 animate-pulse',
  },
  crashed: {
    label: 'انفجرت الطيارة (crashed) · بانتظار الجولة القادمة',
    badgeClass: 'bg-red-500/15 border-red-500/45 text-red-300',
    dotClass: 'bg-red-400',
  },
};

export const CrashGameView: React.FC<CrashGameViewProps> = ({
  platform,
  userId,
  onlineCount,
  onBack,
  onOpenDepositAlert,
}) => {
  const lastShownRoundRef = useRef<number | null>(null);

  const [lastShownRound, setLastShownRound] = useState<number | null>(null);
  const [currentState, setCurrentState] = useState<CrashLiveState | null>(null);
  const [shownPrediction, setShownPrediction] =
    useState<LockedCrashPrediction | null>(null);
  const [observedHistory, setObservedHistory] = useState<ObservedCrashRound[]>([]);
  const [dbClosed, setDbClosed] = useState(false);
  const [closedReason, setClosedReason] = useState<string | null>(null);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [crashImgFailed, setCrashImgFailed] = useState(false);

  const [waitSecondsLeft, setWaitSecondsLeft] = useState<number | null>(null);

  const [showOverridePanel, setShowOverridePanel] = useState(false);
  const [overrideRoundInput, setOverrideRoundInput] = useState('');
  const [overridePointInput, setOverridePointInput] = useState('2.50');
  const [overrideSending, setOverrideSending] = useState(false);
  const [overrideFeedback, setOverrideFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeToCrashDatabase({
      onCurrentUpdate: (liveState, rawCrashPoint) => {
        setDbClosed(false);
        setClosedReason(null);
        setConnectionError(null);
        setCurrentState(liveState);

        if (
          liveState.phase === 'waiting' &&
          liveState.roundNumber !== lastShownRoundRef.current &&
          (lastShownRoundRef.current === null ||
            liveState.roundNumber > lastShownRoundRef.current) &&
          rawCrashPoint !== null &&
          rawCrashPoint >= 1
        ) {
          const lockedRound = liveState.roundNumber;
          lastShownRoundRef.current = lockedRound;
          setLastShownRound(lockedRound);
          setShownPrediction({
            roundNumber: lockedRound,
            crashPoint: rawCrashPoint,
            updatedAt: liveState.updatedAt ?? Date.now(),
          });
          soundEngine.playSuccess();
        }
      },
      onDatabaseClosed: (reason) => {
        lastShownRoundRef.current = null;
        setLastShownRound(null);
        setShownPrediction(null);
        setCurrentState(null);
        setDbClosed(true);
        setClosedReason(reason);
      },
      onDatabaseOpen: () => {
        setDbClosed(false);
        setClosedReason(null);
      },
      onConnectionError: (msg) => {
        setConnectionError(msg);
      },
    });

    return () => {
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (
      !dbClosed &&
      currentState &&
      currentState.phase === 'crashed' &&
      shownPrediction &&
      currentState.roundNumber === shownPrediction.roundNumber
    ) {
      setObservedHistory((prev) => {
        if (prev.some((item) => item.roundNumber === shownPrediction.roundNumber)) {
          return prev;
        }
        return [
          {
            roundNumber: shownPrediction.roundNumber,
            crashPoint: shownPrediction.crashPoint,
          },
          ...prev,
        ].slice(0, 8);
      });
    }
  }, [currentState, shownPrediction, dbClosed]);

  useEffect(() => {
    if (
      dbClosed ||
      !currentState ||
      currentState.phase !== 'waiting' ||
      !currentState.flightStartedAt
    ) {
      setWaitSecondsLeft(null);
      return;
    }

    const updateCountdown = () => {
      const diff = Math.max(
        0,
        Math.ceil(((currentState.flightStartedAt ?? 0) - Date.now()) / 1000)
      );
      setWaitSecondsLeft(diff);
    };

    updateCountdown();
    const timer = setInterval(updateCountdown, 250);
    return () => clearInterval(timer);
  }, [currentState, dbClosed]);

  useEffect(() => {
    if (!currentState) return;
    setOverrideRoundInput((prev) => {
      if (prev.trim() !== '') return prev;
      const suggested =
        currentState.phase === 'waiting'
          ? currentState.roundNumber
          : currentState.roundNumber + 1;
      return String(suggested);
    });
  }, [currentState]);

  const handleSendOverride = async (e: React.FormEvent) => {
    e.preventDefault();
    setOverrideFeedback(null);

    if (dbClosed) {
      setOverrideFeedback({
        type: 'error',
        message: 'لا يمكن الإرسال لأن قاعدة البيانات مغلقة حالياً.',
      });
      return;
    }

    if (!currentState) {
      setOverrideFeedback({
        type: 'error',
        message: 'بانتظار استلام حالة الجولة الحالية من القاعدة أولاً.',
      });
      return;
    }

    const targetRound = Number.parseInt(overrideRoundInput.trim(), 10);
    const targetPoint = Number.parseFloat(overridePointInput.trim());

    if (!Number.isInteger(targetRound) || targetRound <= 0) {
      setOverrideFeedback({
        type: 'error',
        message: 'يرجى إدخال رقم جولة صحيح.',
      });
      return;
    }

    if (!Number.isFinite(targetPoint) || targetPoint < 1) {
      setOverrideFeedback({
        type: 'error',
        message: 'يجب أن تكون قيمة الانفجار 1.00 أو أكبر.',
      });
      return;
    }

    const isPastRound = targetRound < currentState.roundNumber;
    const isActiveNonWaitingRound =
      targetRound === currentState.roundNumber && currentState.phase !== 'waiting';

    if (isPastRound || isActiveNonWaitingRound) {
      setOverrideFeedback({
        type: 'error',
        message:
          'مسموح فقط بإرسال Override للجولة التي لم تبدأ بعد أو للجولة الحالية أثناء مرحلة الانتظار (waiting).',
      });
      return;
    }

    try {
      setOverrideSending(true);
      soundEngine.playClick();
      await writeCrashOverride({
        roundNumber: targetRound,
        crashPoint: targetPoint,
      });
      soundEngine.playSuccess();
      setOverrideFeedback({
        type: 'success',
        message: `تم إرسال التوقع (${targetPoint.toFixed(2)}x) إلى crash/override للجولة #${targetRound}.`,
      });
    } catch {
      setOverrideFeedback({
        type: 'error',
        message: 'فشل إرسال التوقع المخصص إلى Firebase (تحقق من الصلاحيات).',
      });
    } finally {
      setOverrideSending(false);
    }
  };

  const phaseMeta = currentState ? PHASE_META[currentState.phase] : null;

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

      {/* Game Header Card */}
      <div className="p-3.5 bg-[#070b14]/85 backdrop-blur-2xl border border-emerald-400/30 rounded-3xl shadow-lg flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-12 h-12 rounded-2xl overflow-hidden border-2 border-sky-400/60 p-0.5 bg-[#050912] shadow-neon-dual shrink-0 flex items-center justify-center">
            {!crashImgFailed ? (
              <img
                src={ASSETS.crashIcon}
                alt="Crash"
                referrerPolicy="no-referrer"
                onError={() => setCrashImgFailed(true)}
                className="w-full h-full object-contain rounded-xl"
              />
            ) : (
              <Plane className="w-6 h-6 text-sky-400" />
            )}
          </div>
          <div className="flex flex-col min-w-0">
            <h1 className="text-sm font-black text-white tracking-wide font-cyber truncate">
              توقع لعبة Crash (الطيارة)
            </h1>
            <span className="text-[10px] text-zinc-400 font-bold flex items-center gap-1 truncate">
              <span>
                {platform.name} · ID {userId} · مزامنة Firebase التلقائية
              </span>
            </span>
          </div>
        </div>

        <span className="px-2.5 py-1 rounded-xl bg-gradient-to-r from-emerald-500/15 to-sky-500/15 border border-sky-400/40 text-sky-300 font-mono-cyber font-black text-xs shrink-0 whitespace-nowrap">
          LIVE
        </span>
      </div>

      {/* Database Closed Guard */}
      {dbClosed ? (
        <div className="rounded-[28px] border-2 border-red-500/60 bg-red-950/50 backdrop-blur-xl p-6 text-center space-y-3 shadow-[0_0_30px_rgba(239,68,68,0.2)]">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-red-500/15 border border-red-500/40 flex items-center justify-center text-red-400">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h2 className="text-lg font-black text-white">قاعدة البيانات مغلقة</h2>
          <p className="text-xs text-red-200 leading-relaxed">
            تم إيقاف عرض التوقعات فوراً لأن الوصول إلى قاعدة بيانات Crash غير متاح أو معطّل
            حالياً.
          </p>
          {closedReason && (
            <p className="text-[11px] font-mono-cyber text-red-300/90 bg-black/40 px-3 py-1.5 rounded-xl border border-red-500/25 inline-block">
              {closedReason}
            </p>
          )}
        </div>
      ) : (
        <>
          {/* Live Phase & Round Sync Bar */}
          <div className="flex items-center justify-between px-3.5 py-2.5 bg-[#070b14]/85 border border-sky-500/25 rounded-2xl text-xs backdrop-blur-md gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Radio className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="font-bold text-zinc-300 whitespace-nowrap">الجولة الحالية:</span>
              <span className="px-2 py-0.5 rounded-lg bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 font-mono-cyber font-black text-xs whitespace-nowrap">
                {currentState ? `#${currentState.roundNumber}` : 'جارٍ الاتصال...'}
              </span>
            </div>

            {phaseMeta ? (
              <span
                className={`px-2.5 py-1 rounded-xl border text-[10px] font-bold flex items-center gap-1.5 truncate ${phaseMeta.badgeClass}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${phaseMeta.dotClass}`} />
                <span className="truncate">{phaseMeta.label}</span>
              </span>
            ) : (
              <span className="text-[10px] text-zinc-400 font-medium whitespace-nowrap">
                Firebase onValue
              </span>
            )}
          </div>

          {connectionError && (
            <div className="p-3 rounded-2xl bg-red-950/70 border border-red-500/40 text-xs text-red-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{connectionError}</span>
            </div>
          )}

          {/* Main Live Prediction Card */}
          <div className="relative bg-[#070b14]/90 backdrop-blur-2xl border-2 border-emerald-400/45 rounded-[28px] p-5 sm:p-6 shadow-neon-dual overflow-hidden">
            {/* Subtle decorative ascending trajectory arc */}
            <svg
              aria-hidden="true"
              viewBox="0 0 400 180"
              className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="flightCurveGrad" x1="0" y1="1" x2="1" y2="0">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0" />
                  <stop offset="50%" stopColor="#2dd4bf" stopOpacity="0.65" />
                  <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.95" />
                </linearGradient>
              </defs>
              <path
                d="M 10 170 Q 210 155 385 18"
                fill="none"
                stroke="url(#flightCurveGrad)"
                strokeWidth="2.5"
                strokeDasharray="6 6"
              />
            </svg>

            <div className="relative z-10 flex flex-col items-center text-center gap-4">
              <div className="w-full flex items-center justify-between text-[11px] border-b border-white/10 pb-3">
                <span className="text-zinc-400 font-bold flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>مرجع المزامنة: crash/current</span>
                </span>
                <span className="font-mono-cyber text-sky-300 font-bold whitespace-nowrap">
                  {lastShownRound !== null ? `جولة #${lastShownRound}` : 'قفل الانتظار'}
                </span>
              </div>

              {shownPrediction ? (
                <div className="py-3 space-y-3 w-full">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-emerald-500/15 to-sky-500/15 border border-sky-400/40 text-[11px] font-bold text-sky-200">
                    <Lock className="w-3.5 h-3.5 text-emerald-400" />
                    <span>
                      {currentState?.phase === 'waiting' &&
                      currentState.roundNumber === shownPrediction.roundNumber
                        ? `توقع الجولة #${shownPrediction.roundNumber} جاهز قبل الإقلاع`
                        : `توقع الجولة #${shownPrediction.roundNumber} مقفل حتى انتهاء الجولة`}
                    </span>
                  </div>

                  <div className="py-2" dir="ltr">
                    <div className="text-6xl sm:text-7xl font-black font-mono-cyber bg-gradient-to-r from-emerald-300 via-teal-200 to-sky-400 bg-clip-text text-transparent text-glow-dual tracking-tight">
                      {shownPrediction.crashPoint.toFixed(2)}x
                    </div>
                  </div>

                  {waitSecondsLeft !== null &&
                    currentState?.phase === 'waiting' &&
                    currentState.roundNumber === shownPrediction.roundNumber && (
                      <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-emerald-300">
                        <Clock className="w-3.5 h-3.5" />
                        <span>الإقلاع المتوقع خلال {waitSecondsLeft} ثانية</span>
                      </div>
                    )}

                  <div className="grid grid-cols-2 gap-2.5 pt-2 text-start">
                    <div className="p-3 rounded-2xl bg-[#0a101d]/90 border border-emerald-500/20">
                      <span className="block text-[10px] text-zinc-400 font-bold mb-0.5">
                        رقم الجولة المعروضة
                      </span>
                      <span className="text-sm font-black font-mono-cyber text-white">
                        #{shownPrediction.roundNumber}
                      </span>
                    </div>
                    <div className="p-3 rounded-2xl bg-[#0a101d]/90 border border-sky-500/20">
                      <span className="block text-[10px] text-zinc-400 font-bold mb-0.5">
                        توقيت القفل
                      </span>
                      <span className="text-sm font-black font-mono-cyber text-sky-300">
                        {new Date(shownPrediction.updatedAt).toLocaleTimeString('ar-EG', {
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit',
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="py-8 space-y-3">
                  <div className="w-16 h-16 mx-auto rounded-full border-2 border-sky-400/45 bg-gradient-to-br from-emerald-500/15 to-sky-500/15 flex items-center justify-center shadow-neon-dual">
                    <Flame className="w-7 h-7 text-emerald-300 animate-pulse" />
                  </div>
                  <h2 className="text-base font-black text-white">
                    بانتظار مرحلة الانتظار (waiting) للجولة الجديدة
                  </h2>
                  <p className="text-xs text-zinc-400 max-w-xs mx-auto leading-relaxed">
                    ممنوع إظهار أي توقع أثناء الطيران أو الانفجار؛ سيظهر التوقع المضمون تلقائياً
                    فور دخول القاعدة إلى مرحلة الانتظار للجولة القادمة.
                  </p>
                </div>
              )}
            </div>
          </div>

          {observedHistory.length > 0 && (
            <div className="p-3.5 bg-[#070b14]/85 border border-sky-500/20 rounded-2xl space-y-2">
              <div className="flex items-center justify-between text-[11px] text-zinc-400 font-bold">
                <span>الجولات المؤكدة في هذه الجلسة</span>
                <span className="font-mono-cyber text-emerald-300">
                  {observedHistory.length} جولات
                </span>
              </div>
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1" dir="ltr">
                {observedHistory.map((item) => (
                  <div
                    key={item.roundNumber}
                    className="px-3 py-1.5 rounded-xl bg-[#0a101d] border border-sky-400/30 shrink-0 flex items-center gap-2"
                  >
                    <span className="text-[10px] font-mono-cyber text-zinc-400">
                      #{item.roundNumber}
                    </span>
                    <span className="text-xs font-black font-mono-cyber text-emerald-300">
                      {item.crashPoint.toFixed(2)}x
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Optional Override Control */}
          <div className="rounded-2xl border border-sky-500/25 bg-[#070b14]/85 overflow-hidden">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setShowOverridePanel((prev) => !prev);
              }}
              className="w-full px-4 py-3 flex items-center justify-between text-xs font-bold text-zinc-200 hover:text-sky-300 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-emerald-400" />
                <span>إرسال توقع مخصص (crash/override)</span>
              </span>
              <span className="text-[10px] text-sky-300 font-mono-cyber">
                {showOverridePanel ? 'إخفاء' : 'فتح'}
              </span>
            </button>

            {showOverridePanel && (
              <form
                onSubmit={handleSendOverride}
                className="px-4 pb-4 pt-2 border-t border-white/10 space-y-3"
              >
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label
                      htmlFor="override-round-input"
                      className="block text-[10px] font-bold text-zinc-400 mb-1"
                    >
                      رقم الجولة المستهدفة
                    </label>
                    <input
                      id="override-round-input"
                      type="number"
                      step="1"
                      value={overrideRoundInput}
                      onChange={(e) => setOverrideRoundInput(e.target.value)}
                      className="w-full h-10 bg-[#0a101d] border border-emerald-500/35 focus:border-sky-400 rounded-xl px-3 text-white font-mono-cyber text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="override-point-input"
                      className="block text-[10px] font-bold text-zinc-400 mb-1"
                    >
                      قيمة الانفجار (crashPoint)
                    </label>
                    <input
                      id="override-point-input"
                      type="number"
                      step="0.01"
                      min="1"
                      value={overridePointInput}
                      onChange={(e) => setOverridePointInput(e.target.value)}
                      className="w-full h-10 bg-[#0a101d] border border-sky-500/35 focus:border-emerald-400 rounded-xl px-3 text-white font-mono-cyber text-xs outline-none"
                    />
                  </div>
                </div>

                {currentState && (
                  <div className="flex items-center gap-2 text-[10px]">
                    {currentState.phase === 'waiting' && (
                      <button
                        type="button"
                        onClick={() =>
                          setOverrideRoundInput(String(currentState.roundNumber))
                        }
                        className="px-2.5 py-1 rounded-lg bg-[#0a101d] border border-white/10 hover:border-emerald-400/50 text-zinc-300 cursor-pointer"
                      >
                        الجولة الحالية (#{currentState.roundNumber})
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setOverrideRoundInput(String(currentState.roundNumber + 1))
                      }
                      className="px-2.5 py-1 rounded-lg bg-[#0a101d] border border-white/10 hover:border-sky-400/50 text-zinc-300 cursor-pointer"
                    >
                      الجولة القادمة (#{currentState.roundNumber + 1})
                    </button>
                  </div>
                )}

                {overrideFeedback && (
                  <div
                    className={`p-2.5 rounded-xl text-[11px] flex items-start gap-2 border ${
                      overrideFeedback.type === 'success'
                        ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
                        : 'bg-red-950/60 border-red-500/40 text-red-200'
                    }`}
                  >
                    {overrideFeedback.type === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                    )}
                    <span>{overrideFeedback.message}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={overrideSending}
                  className="w-full h-10 rounded-xl bg-gradient-to-r from-emerald-400 via-teal-400 to-sky-400 hover:from-emerald-300 hover:to-sky-300 text-[#04070e] font-black text-xs flex items-center justify-center gap-1.5 shadow-neon-dual cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{overrideSending ? 'جارٍ الإرسال...' : 'حفظ وإرسال إلى crash/override'}</span>
                </button>
              </form>
            )}
          </div>
        </>
      )}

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
              {dbClosed ? 'مغلق حالياً' : 'Firebase متصل 100%'}
            </span>
          </div>
        </button>
      </div>
    </div>
  );
};
