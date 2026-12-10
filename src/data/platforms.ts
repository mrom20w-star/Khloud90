import { Platform } from '../types';

export const ASSETS = {
  brandLogo: '/src/assets/images/khloud_emerald_sky_logo_1796920856806.jpg',
  platformLogo: '/src/assets/images/khloud_emerald_sky_logo_1796920856806.jpg',
  crashIcon: '/src/assets/images/crash_jet_emerald_sky_1796920857299.jpg',
} as const;

export const PLATFORMS: Platform[] = [
  {
    id: 'azimutbet',
    name: 'AzimutBet',
    img: ASSETS.platformLogo,
    tagline: 'السيرفر الرسمي المعتمد الحصري · مزامنة Firebase 100%',
    accuracy: '100%',
    latency: '9ms',
    geo: 'سيرفر VIP حصري',
    recommended: true,
    appDownloadUrl: 'http://refpa48172.com/L?tag=d_6471253m_178601c_&site=6471253&ad=178601',
    registerUrl: 'https://azimuthbet.com/ar/registration?type=fast&bonus=CASINO&currency=EGP',
    promoCode: 'LM55',
  },
];
