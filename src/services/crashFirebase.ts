import { FirebaseApp, getApps, initializeApp } from 'firebase/app';
import { Database, getDatabase, onValue, ref, set } from 'firebase/database';
import { CrashLiveState, CrashPhase } from '../types';

export const CRASH_RTDB_URL = 'https://mrwan-dd795-default-rtdb.firebaseio.com';
const CRASH_APP_NAME = 'khloud-crash-rtdb';

let crashApp: FirebaseApp | null = null;
let crashDb: Database | null = null;

function getCrashDatabase(): Database {
  if (crashDb) return crashDb;
  const existing = getApps().find((app) => app.name === CRASH_APP_NAME);
  crashApp = existing || initializeApp({ databaseURL: CRASH_RTDB_URL }, CRASH_APP_NAME);
  crashDb = getDatabase(crashApp);
  return crashDb;
}

export interface RawCrashCurrent {
  roundNumber?: unknown;
  phase?: unknown;
  crashPoint?: unknown;
  roundStartedAt?: unknown;
  flightStartedAt?: unknown;
  updatedAt?: unknown;
}

export interface CrashSyncCallbacks {
  onCurrentUpdate: (
    liveState: CrashLiveState,
    rawCrashPoint: number | null
  ) => void;
  onDatabaseClosed: (reason: string) => void;
  onDatabaseOpen: () => void;
  onConnectionError: (message: string) => void;
}

function isPermissionDeniedError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const msg = String((err as { message?: unknown }).message || '').toUpperCase();
  const code = String((err as { code?: unknown }).code || '').toUpperCase();
  return msg.includes('PERMISSION_DENIED') || code.includes('PERMISSION_DENIED');
}

function isValidPhase(phase: unknown): phase is CrashPhase {
  return phase === 'waiting' || phase === 'flight' || phase === 'crashed';
}

export function subscribeToCrashDatabase(callbacks: CrashSyncCallbacks): () => void {
  const db = getCrashDatabase();
  const enabledRef = ref(db, 'crash/enabled');
  const currentRef = ref(db, 'crash/current');

  let enabledFlag: boolean | null = null;
  let currentValSnapshot: unknown = undefined;
  let isDisposed = false;

  const verifyRootNotFalse = async () => {
    try {
      const res = await fetch(`${CRASH_RTDB_URL}/crash.json?shallow=true`);
      if (!res.ok) {
        if (!isDisposed && (res.status === 401 || res.status === 403)) {
          callbacks.onDatabaseClosed('تم رفض الوصول إلى قاعدة البيانات (PERMISSION_DENIED)');
        }
        return;
      }
      const data: unknown = await res.json();
      if (!isDisposed && (data === false || data === null)) {
        callbacks.onDatabaseClosed('مسار crash مغلق في قاعدة البيانات');
      }
    } catch {
      // Ignore transient network check errors while onValue handles reconnection
    }
  };

  const unsubEnabled = onValue(
    enabledRef,
    (snapshot) => {
      if (isDisposed) return;
      const val: unknown = snapshot.val();
      enabledFlag = typeof val === 'boolean' ? val : null;

      if (val === false) {
        callbacks.onDatabaseClosed('قاعدة البيانات مغلقة (crash/enabled = false)');
        return;
      }

      if (val === null && currentValSnapshot === null) {
        void verifyRootNotFalse();
        return;
      }

      if (val === true && currentValSnapshot !== false) {
        callbacks.onDatabaseOpen();
      }
    },
    (error) => {
      if (isDisposed) return;
      if (isPermissionDeniedError(error)) {
        callbacks.onDatabaseClosed('قاعدة البيانات مغلقة (PERMISSION_DENIED)');
      } else {
        callbacks.onConnectionError('تعذر الاتصال الفوري بقاعدة البيانات');
      }
    }
  );

  const unsubCurrent = onValue(
    currentRef,
    (snapshot) => {
      if (isDisposed) return;
      const val: unknown = snapshot.val();
      currentValSnapshot = val;

      if (val === false) {
        callbacks.onDatabaseClosed('قاعدة البيانات مغلقة (crash/current = false)');
        return;
      }

      if (enabledFlag === false) {
        callbacks.onDatabaseClosed('قاعدة البيانات مغلقة (crash/enabled = false)');
        return;
      }

      if (val === null) {
        if (enabledFlag === null) {
          void verifyRootNotFalse();
        }
        return;
      }

      if (typeof val !== 'object') return;

      const raw = val as RawCrashCurrent;
      const roundNumber = typeof raw.roundNumber === 'number' && Number.isInteger(raw.roundNumber)
        ? raw.roundNumber
        : null;
      const phase = isValidPhase(raw.phase) ? raw.phase : null;
      const crashPoint =
        typeof raw.crashPoint === 'number' && Number.isFinite(raw.crashPoint)
          ? raw.crashPoint
          : null;

      if (roundNumber === null || phase === null) {
        return;
      }

      callbacks.onDatabaseOpen();
      callbacks.onCurrentUpdate(
        {
          roundNumber,
          phase,
          roundStartedAt: typeof raw.roundStartedAt === 'number' ? raw.roundStartedAt : undefined,
          flightStartedAt: typeof raw.flightStartedAt === 'number' ? raw.flightStartedAt : undefined,
          updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : undefined,
        },
        crashPoint
      );
    },
    (error) => {
      if (isDisposed) return;
      if (isPermissionDeniedError(error)) {
        callbacks.onDatabaseClosed('قاعدة البيانات مغلقة (PERMISSION_DENIED)');
      } else {
        callbacks.onConnectionError('حدث انقطاع مؤقت في المزامنة مع Firebase');
      }
    }
  );

  return () => {
    isDisposed = true;
    unsubEnabled();
    unsubCurrent();
  };
}

export async function writeCrashOverride(params: {
  roundNumber: number;
  crashPoint: number;
}): Promise<void> {
  const db = getCrashDatabase();
  const overrideRef = ref(db, 'crash/override');
  await set(overrideRef, {
    roundNumber: params.roundNumber,
    crashPoint: Number(params.crashPoint.toFixed(2)),
    updatedAt: Date.now(),
  });
}
