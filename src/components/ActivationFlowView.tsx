import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Banknote,
  Check,
  Copy,
  Cpu,
  DollarSign,
  Download,
  ExternalLink,
  Hash,
  Loader2,
  ShieldCheck,
  UserPlus,
  Wifi,
} from 'lucide-react';
import { Platform } from '../types';
import { soundEngine } from '../utils/audio';
import { fireGoldConfetti } from '../utils/confetti';
import { BrandLogo } from './BrandLogo';

interface ActivationFlowViewProps {
  platform: Platform;
  onBack: () => void;
  onComplete: (userId: string) => void;
}

export const ActivationFlowView: React.FC<ActivationFlowViewProps> = ({
  platform,
  onBack,
  onComplete,
}) => {
  const [copied, setCopied] = useState(false);
  const [userId, setUserId] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifyStep, setVerifyStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [logoFailed, setLogoFailed] = useState(false);

  const promoCode = platform.promoCode || 'LM55';

  const handleCopyPromo = () => {
    soundEngine.playClick();
    navigator.clipboard.writeText(promoCode).catch(() => {});
    setCopied(true);
    fireGoldConfetti();
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = userId.trim();
    if (!cleaned) {
      setError('يرجى إدخال معرف الحساب (ID) أولاً');
      return;
    }
    if (cleaned.length < 5) {
      setError('معرف الحساب يجب أن يتكون من 5 أرقام على الأقل');
      return;
    }

    setError(null);
    setIsVerifying(true);
    setVerifyStep(1);
    soundEngine.playScan();

    setTimeout(() => {
      setVerifyStep(2);
      soundEngine.playRadarTick();
    }, 450);

    setTimeout(() => {
      setVerifyStep(3);
      soundEngine.playRadarTick();
    }, 850);

    setTimeout(() => {
      setIsVerifying(false);
      soundEngine.playSuccess();
      onComplete(cleaned);
    }, 1250);
  };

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
          <div className="flex items-center gap-1.5 px-3 py-1 bg-gradient-to-r from-emerald-500/10 to-sky-500/10 border border-emerald-400/35 rounded-full shadow-[0_0_12px_rgba(16,185,129,0.22)]">
            <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" />
            <span className="text-xs font-black font-cyber bg-gradient-to-r from-emerald-300 to-sky-300 bg-clip-text text-transparent tracking-wider whitespace-nowrap">
              Khloud bet VIP
            </span>
          </div>
        </div>
      </div>

      <div className="text-center space-y-1.5">
        <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
          شروط التفعيل والربط المباشر
        </h1>
        <p className="text-xs text-zinc-400 leading-relaxed">
          أكمل الخطوات التالية لتفعيل المزامنة المباشرة مع سيرفر {platform.name}
        </p>
      </div>

      <div className="space-y-4">
        {/* Step 1 */}
        <div className="rounded-2xl border border-emerald-500/25 bg-[#070b14]/80 p-4 backdrop-blur-md shadow-lg space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-emerald-400 to-sky-500 text-[#04070e] flex items-center justify-center font-black text-xs shadow-neon-dual">
                1
              </div>
              <h2 className="text-sm font-black text-white">منصة {platform.name} المعتمدة</h2>
            </div>
            <span className="text-[10px] font-bold text-emerald-300 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-400/30">
              إلزامي
            </span>
          </div>

          <div className="flex items-center gap-3 bg-[#0a101d]/90 border border-white/5 p-3 rounded-xl">
            <div className="w-11 h-11 rounded-xl bg-[#050912] border border-sky-400/30 p-1 flex items-center justify-center shrink-0 overflow-hidden">
              {!logoFailed ? (
                <img
                  src={platform.img}
                  alt={platform.name}
                  referrerPolicy="no-referrer"
                  onError={() => setLogoFailed(true)}
                  className="w-full h-full object-contain rounded-lg"
                />
              ) : (
                <Cpu className="w-5 h-5 text-emerald-400" />
              )}
            </div>
            <p className="text-[11px] text-zinc-400 leading-relaxed">
              قم بالتسجيل أو تحميل تطبيق {platform.name} الرسمي لربط حسابك وتفعيل المزامنة المباشرة
              مع سيرفر Khloud bet.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <a
              href={platform.registerUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => soundEngine.playClick()}
              className="h-11 px-3 rounded-xl bg-gradient-to-r from-emerald-400 via-teal-400 to-sky-400 hover:from-emerald-300 hover:to-sky-300 text-[#04070e] font-black text-xs flex items-center justify-center gap-2 shadow-neon-dual active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
            >
              <UserPlus className="w-4 h-4 shrink-0" />
              <span>لينك التسجيل</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            </a>
            <a
              href={platform.appDownloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => soundEngine.playClick()}
              className="h-11 px-3 rounded-xl bg-[#0a101d] hover:bg-[#0f172a] border border-sky-400/45 hover:border-sky-300 text-sky-300 hover:text-sky-200 font-black text-xs flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>لينك التحميل</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            </a>
          </div>
        </div>

        {/* Step 2 */}
        <div className="rounded-2xl border border-sky-500/25 bg-[#070b14]/80 p-4 backdrop-blur-md shadow-lg space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-emerald-400 to-sky-500 text-[#04070e] flex items-center justify-center font-black text-xs shadow-neon-dual">
                2
              </div>
              <h2 className="text-sm font-black text-white">إدخال كود البروموكود ({promoCode})</h2>
            </div>
            <span className="text-[10px] font-bold text-sky-300 bg-sky-500/10 px-2 py-0.5 rounded-full border border-sky-400/30">
              مكافأة VIP
            </span>
          </div>

          <p className="text-[11px] text-zinc-400 leading-relaxed">
            استخدم هذا الكود عند تسجيل حسابك الجديد لربطه بسيرفر Khloud bet بدقة{' '}
            {platform.accuracy}:
          </p>

          <button
            type="button"
            onClick={handleCopyPromo}
            className="w-full text-start bg-[#0a101d]/95 rounded-2xl border-2 border-dashed border-emerald-400/60 hover:border-sky-400 p-4 transition-all cursor-pointer group shadow-neon-dual flex items-center justify-between"
          >
            <div>
              <span className="block text-[9px] text-zinc-400 font-bold tracking-wider mb-0.5">
                كود التفعيل المعتمد
              </span>
              <span className="text-3xl font-black font-mono-cyber bg-gradient-to-r from-emerald-300 to-sky-400 bg-clip-text text-transparent text-glow-dual">
                {promoCode}
              </span>
            </div>
            <div
              className={`px-3.5 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all whitespace-nowrap ${
                copied
                  ? 'bg-gradient-to-r from-emerald-400 to-sky-400 text-[#04070e] shadow-neon-dual'
                  : 'bg-white/10 text-white group-hover:bg-white/20'
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                  <span>تم النسخ!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>نسخ الكود</span>
                </>
              )}
            </div>
          </button>
        </div>

        {/* Step 3 */}
        <div className="rounded-2xl border border-emerald-500/25 bg-[#070b14]/80 p-4 backdrop-blur-md shadow-lg space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-emerald-400 to-sky-500 text-[#04070e] flex items-center justify-center font-black text-xs shadow-neon-dual">
                3
              </div>
              <h2 className="text-sm font-black text-white">الحد الأدنى للإيداع</h2>
            </div>
            <span className="text-[10px] font-bold text-emerald-300 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-400/30">
              تفعيل الخوارزمية
            </span>
          </div>

          <p className="text-[11px] text-zinc-400 leading-relaxed">
            قم بإجراء أول إيداع بالحد الأدنى المطلوب لتفعيل المزامنة مع سيرفر التوقعات:
          </p>

          <div className="grid grid-cols-2 gap-2.5" dir="ltr">
            <div className="bg-[#0a101d] border border-emerald-500/25 p-3 rounded-xl flex flex-col items-center justify-center text-center shadow-inner">
              <span className="text-[9px] text-zinc-400 font-bold tracking-wider mb-1 flex items-center gap-1">
                <DollarSign className="w-3 h-3 text-emerald-400" />
                <span>USD ($)</span>
              </span>
              <span className="text-xl font-black text-white font-mono-cyber">$4.00</span>
            </div>
            <div className="bg-[#0a101d] border border-sky-500/25 p-3 rounded-xl flex flex-col items-center justify-center text-center shadow-inner">
              <span className="text-[9px] text-zinc-400 font-bold tracking-wider mb-1 flex items-center gap-1">
                <Banknote className="w-3 h-3 text-sky-400" />
                <span>EGP (جنيه)</span>
              </span>
              <span className="text-xl font-black text-sky-300 font-mono-cyber">180 L.E</span>
            </div>
          </div>
        </div>

        {/* Step 4 */}
        <div className="rounded-2xl border-2 border-emerald-400/45 bg-[#070b14]/95 p-4 backdrop-blur-md shadow-neon-dual space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-emerald-400 to-sky-500 text-[#04070e] flex items-center justify-center font-black text-xs shadow-neon-dual">
                4
              </div>
              <h2 className="text-sm font-black text-white">تأكيد معرف الحساب (ID)</h2>
            </div>
            <span className="text-[10px] font-bold text-sky-300 bg-sky-500/10 px-2 py-0.5 rounded-full border border-sky-400/30">
              مطلوب للدخول
            </span>
          </div>

          <p className="text-[11px] text-zinc-400 leading-relaxed">
            اكتب معرف حسابك (ID) في منصة {platform.name} واضغط تفعيل للدخول مباشرة إلى السكريبت:
          </p>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label htmlFor="account-id-input" className="block text-[11px] font-bold text-zinc-300 mb-1">
                معرف الحساب (Account ID)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 start-0 flex items-center ps-3.5 pointer-events-none text-zinc-500">
                  <Hash className="w-4 h-4 text-sky-400" />
                </div>
                <input
                  id="account-id-input"
                  type="text"
                  inputMode="numeric"
                  value={userId}
                  onChange={(e) => {
                    setUserId(e.target.value.replace(/[^0-9]/g, ''));
                    if (error) setError(null);
                  }}
                  disabled={isVerifying}
                  placeholder="اكتب معرف حسابك هنا (مثال: 74829105)"
                  className="w-full h-12 bg-[#0a101d] border border-emerald-500/40 focus:border-sky-400 focus:ring-1 focus:ring-sky-400 rounded-xl ps-10 pe-4 text-white font-mono-cyber tracking-wider text-sm transition-all outline-none placeholder:text-zinc-500 placeholder:text-xs"
                />
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-950/80 border border-red-600/60 flex items-start gap-2 text-xs text-red-200">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="p-2.5 rounded-xl bg-[#0a101d]/70 border border-sky-500/20 flex items-center justify-between text-[10px] text-zinc-400">
              <span className="flex items-center gap-1 font-bold">
                <Wifi className="w-3 h-3 text-emerald-400" />
                <span>اتصال سيرفر {platform.name}:</span>
              </span>
              <span className="text-sky-300 font-mono-cyber font-bold">متصل (جاهز للمزامنة)</span>
            </div>

            {isVerifying ? (
              <div className="p-3.5 rounded-xl bg-[#0a101d] border border-emerald-500/35 space-y-2 text-xs">
                <div className="flex items-center gap-2 text-zinc-200">
                  <Loader2 className="w-4 h-4 animate-spin text-sky-400 shrink-0" />
                  <span className="font-bold">
                    {verifyStep === 1 && 'التحقق من معرف الحساب (ID)...'}
                    {verifyStep === 2 && `المزامنة مع سيرفر Khloud bet و ${platform.name}...`}
                    {verifyStep === 3 && 'فتح لعبة التفاحة بنجاح...'}
                  </span>
                </div>
                <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-emerald-400 via-teal-400 to-sky-400 h-full transition-all duration-300 shadow-neon-dual"
                    style={{ width: `${(verifyStep / 3) * 100}%` }}
                  />
                </div>
              </div>
            ) : (
              <button
                type="submit"
                className="w-full h-12 rounded-xl bg-gradient-to-r from-emerald-400 via-teal-400 to-sky-400 hover:from-emerald-300 hover:to-sky-300 text-[#04070e] font-black text-xs tracking-wide flex items-center justify-center gap-2 shadow-neon-dual active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
              >
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>تفعيل السكريبت والدخول</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180 shrink-0" />
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};
