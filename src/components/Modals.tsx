import React from 'react';
import { AlertTriangle, ArrowRight, CheckCircle2, ShieldAlert, X } from 'lucide-react';
import { soundEngine } from '../utils/audio';

interface DisclaimerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DisclaimerModal: React.FC<DisclaimerModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <div className="relative w-full max-w-sm rounded-[32px] bg-[#070b14] border-2 border-emerald-400/30 p-6 shadow-neon-dual text-center space-y-4">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onClose();
          }}
          aria-label="إغلاق"
          className="absolute top-4 left-4 w-9 h-9 rounded-full bg-[#0a101d] border border-white/10 flex items-center justify-center text-zinc-400 hover:text-white transition-all cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="w-13 h-13 mx-auto rounded-2xl bg-gradient-to-br from-emerald-500/15 to-sky-500/15 border border-sky-400/35 flex items-center justify-center text-sky-300">
          <ShieldAlert className="w-6 h-6" />
        </div>

        <div>
          <h3 className="text-lg font-black text-white tracking-wide">إخلاء مسؤولية رسمي</h3>
          <p className="text-[11px] text-emerald-300 font-mono-cyber mt-1">Khloud bet VIP · PRO</p>
        </div>

        <div className="space-y-2.5 text-xs text-zinc-300 text-start bg-[#0a101d] p-4 rounded-2xl border border-white/5 leading-relaxed">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <p>يوفر هذا التطبيق توقعات ألعاب ذكية وإشارات تحليلية مباشرة متزامنة لحظياً.</p>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
            <p>هذا ليس تطبيق مراهنة أو قمار إنما أداة تحليل إحصائي وإشارات رقمية للمستخدمين.</p>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <p>التوقعات والإشارات للأغراض التعليمية والتحليلية للمنصات المعتمدة.</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onClose();
          }}
          className="w-full h-11 rounded-xl bg-gradient-to-r from-emerald-400 to-sky-400 hover:from-emerald-300 hover:to-sky-300 text-[#04070e] font-black text-xs tracking-wider transition-all cursor-pointer"
        >
          إغلاق
        </button>
      </div>
    </div>
  );
};

interface DepositAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DepositAlertModal: React.FC<DepositAlertModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <div className="relative w-full max-w-sm rounded-[32px] bg-[#070b14] border-2 border-sky-400/50 p-6 shadow-neon-dual text-center space-y-4">
        <div className="w-13 h-13 mx-auto rounded-2xl bg-gradient-to-br from-emerald-500/15 to-sky-500/15 border border-emerald-400/40 flex items-center justify-center text-emerald-300">
          <AlertTriangle className="w-7 h-7" />
        </div>

        <div>
          <h3 className="text-lg font-black text-white tracking-wide">تنبيه تنشيط الحساب</h3>
          <p className="text-xs text-zinc-300 mt-2 leading-relaxed bg-[#0a101d] p-3.5 rounded-2xl border border-white/5">
            يجب عليك إجراء إيداع للحد الأدنى (180 جنيه / $4) لكي تظهر التوقعات الصحيحة وتعمل
            المزامنة الكاملة بدقة 100%.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onClose();
          }}
          className="w-full h-11 rounded-xl bg-gradient-to-r from-emerald-400 to-sky-400 hover:from-emerald-300 hover:to-sky-300 text-[#04070e] font-black text-xs tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer"
        >
          <span>موافق، فهمت</span>
          <ArrowRight className="w-4 h-4 rtl:rotate-180" />
        </button>
      </div>
    </div>
  );
};
