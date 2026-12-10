import { AppleRow, Platform } from '../types';

export const ASSETS = {
  brandLogo: '/src/assets/images/khloud_emerald_sky_logo_1796920856806.jpg',
  platformLogo: '/src/assets/images/khloud_emerald_sky_logo_1796920856806.jpg',
  appleGood: '/src/assets/images/apple_good_dual_1796923834712.jpg',
  appleBad: '/src/assets/images/apple_bad_dual_1796923834564.jpg',
} as const;

export const PLATFORMS: Platform[] = [
  {
    id: 'azimutbet',
    name: 'AzimutBet',
    img: ASSETS.platformLogo,
    tagline: 'السيرفر الرسمي المعتمد الحصري · مزامنة Firebase 100%',
    accuracy: '99%',
    latency: '9ms',
    geo: 'سيرفر VIP حصري',
    recommended: true,
    appDownloadUrl: 'http://refpa48172.com/L?tag=d_6471253m_178601c_&site=6471253&ad=178601',
    registerUrl: 'https://azimuthbet.com/ar/registration?type=fast&bonus=CASINO&currency=EGP',
    promoCode: 'LM55',
  },
];

export const APPLE_ROWS: AppleRow[] = [
  { mult: 'x349.68', row: 9, label: 'الصف 10 (القمة)' },
  { mult: 'x69.93', row: 8, label: 'الصف 9' },
  { mult: 'x27.92', row: 7, label: 'الصف 8' },
  { mult: 'x11.18', row: 6, label: 'الصف 7' },
  { mult: 'x6.71', row: 5, label: 'الصف 6' },
  { mult: 'x4.02', row: 4, label: 'الصف 5' },
  { mult: 'x2.41', row: 3, label: 'الصف 4' },
  { mult: 'x1.93', row: 2, label: 'الصف 3' },
  { mult: 'x1.54', row: 1, label: 'الصف 2' },
  { mult: 'x1.23', row: 0, label: 'الصف 1 (البداية)' },
];
