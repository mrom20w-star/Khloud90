import { FirebaseApp, getApps, initializeApp } from 'firebase/app';
import { getAnalytics, isSupported as isAnalyticsSupported } from 'firebase/analytics';
import { Database, getDatabase, onValue, ref, set } from 'firebase/database';
import { AppleM11Predictions } from '../types';

const firebaseConfig = {
  apiKey: 'AIzaSyAlX1ASvDrf5BBtaB72AUYqSoW34YvP_y4',
  authDomain: 'mrwan-dd795.firebaseapp.com',
  databaseURL: 'https://mrwan-dd795-default-rtdb.firebaseio.com',
  projectId: 'mrwan-dd795',
  storageBucket: 'mrwan-dd795.firebasestorage.app',
  messagingSenderId: '12538399995',
  appId: '1:12538399995:web:4a7e6b40f611891fecb45e',
  measurementId: 'G-KBTHXXDYBL',
};

const LOCAL_STORAGE_KEY = 'smart_ai_m11_data';

let appleApp: FirebaseApp | null = null;
let appleDb: Database | null = null;
let analyticsInitialized = false;

function getAppleDatabase(): Database {
  if (appleDb) return appleDb;
  const existing = getApps().find((app) => app.name === '[DEFAULT]');
  appleApp = existing || initializeApp(firebaseConfig);
  if (!analyticsInitialized && typeof window !== 'undefined') {
    analyticsInitialized = true;
    void isAnalyticsSupported()
      .then((supported) => {
        if (supported && appleApp) {
          getAnalytics(appleApp);
        }
      })
      .catch(() => {});
  }
  appleDb = getDatabase(appleApp);
  return appleDb;
}

function isPermissionDeniedError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const msg = String((err as { message?: unknown }).message || '').toUpperCase();
  const code = String((err as { code?: unknown }).code || '').toUpperCase();
  return msg.includes('PERMISSION_DENIED') || code.includes('PERMISSION_DENIED');
}

export function isSafeApple(
  predictions: AppleM11Predictions | null,
  rowIdx: number,
  colIdx: number
): boolean {
  if (!predictions || Object.keys(predictions).length === 0) return false;

  const mIndex = rowIdx * 5 + colIdx + 1;
  const mKey = `m${mIndex}`;
  const mObj = predictions[mKey];

  if (mObj && typeof mObj === 'object' && String(mObj[mKey]) === '1') {
    return true;
  }

  return false;
}

export async function generateAndSavePredictions(): Promise<AppleM11Predictions> {
  const finalObject: AppleM11Predictions = {};

  for (let r = 0; r < 10; r++) {
    let safeCount = 4;
    if (r >= 4 && r < 7) safeCount = 3;
    if (r >= 7 && r < 9) safeCount = 2;
    if (r >= 9) safeCount = 1;

    const safeCols: number[] = [];
    while (safeCols.length < safeCount) {
      const randomCol = Math.floor(Math.random() * 5);
      if (!safeCols.includes(randomCol)) {
        safeCols.push(randomCol);
      }
    }

    for (let c = 0; c < 5; c++) {
      const mIndex = r * 5 + c + 1;
      const value = safeCols.includes(c) ? '1' : '0';
      finalObject[`m${mIndex}`] = { [`m${mIndex}`]: value };
    }
  }

  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(finalObject));
  } catch {
    // Ignore storage errors
  }

  try {
    const db = getAppleDatabase();
    const rRef = ref(db, 'm11');
    await set(rRef, finalObject);
  } catch (err) {
    console.warn('Firebase RTDB m11 set error:', err);
  }

  return finalObject;
}

export interface AppleSyncCallbacks {
  onPredictionsUpdate: (predictions: AppleM11Predictions) => void;
  onDatabaseClosed: (reason: string) => void;
  onConnectionError: (message: string) => void;
}

export function subscribeToAppleM11(callbacks: AppleSyncCallbacks): () => void {
  const db = getAppleDatabase();
  const m11Ref = ref(db, 'm11');
  let disposed = false;

  const unsub = onValue(
    m11Ref,
    (snapshot) => {
      if (disposed) return;
      const val: unknown = snapshot.val();
      if (val === false) {
        callbacks.onDatabaseClosed('قاعدة البيانات مغلقة (m11 = false)');
        return;
      }
      if (val && typeof val === 'object') {
        callbacks.onPredictionsUpdate(val as AppleM11Predictions);
      }
    },
    (error) => {
      if (disposed) return;
      if (isPermissionDeniedError(error)) {
        callbacks.onDatabaseClosed('قاعدة البيانات مغلقة (PERMISSION_DENIED)');
      } else {
        callbacks.onConnectionError('تعذر الاتصال الفوري بقاعدة البيانات');
      }
    }
  );

  return () => {
    disposed = true;
    unsub();
  };
}
