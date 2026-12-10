import React, { useState } from 'react';
import { Shield } from 'lucide-react';
import { ASSETS } from '../data/platforms';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'w-9 h-9 rounded-xl',
  md: 'w-12 h-12 rounded-2xl',
  lg: 'w-22 h-22 rounded-[26px]',
};

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'sm',
  showWordmark = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="inline-flex flex-col items-center gap-2 shrink-0">
      <div
        className={`p-[1.5px] bg-gradient-to-br from-emerald-400 via-teal-400 to-sky-500 shadow-neon-dual transition-transform duration-300 hover:scale-105 active:scale-95 ${SIZE_CLASSES[size]}`}
      >
        <div className="relative w-full h-full rounded-[inherit] overflow-hidden bg-[#050912] flex items-center justify-center">
          {!imgFailed ? (
            <img
              src={ASSETS.brandLogo}
              alt="Khloud bet VIP"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover object-center"
            />
          ) : (
            <Shield className="w-1/2 h-1/2 text-emerald-400" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-sky-950/25 via-transparent to-emerald-500/10 pointer-events-none" />
        </div>
      </div>

      {showWordmark && (
        <div className="flex items-center gap-1.5" dir="ltr">
          <span className="font-cyber font-black text-lg tracking-wider text-white">
            Khloud
          </span>
          <span className="font-cyber font-black text-lg tracking-wider bg-gradient-to-r from-emerald-300 via-teal-300 to-sky-400 bg-clip-text text-transparent text-glow-dual">
            bet
          </span>
        </div>
      )}
    </div>
  );
};
