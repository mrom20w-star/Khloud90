export type ViewState =
  | 'platform_select'
  | 'activation_flow'
  | 'games_hub'
  | 'game_crash';

export interface Platform {
  id: string;
  name: string;
  img: string;
  tagline: string;
  accuracy: string;
  latency: string;
  geo: string;
  recommended?: boolean;
  appDownloadUrl: string;
  registerUrl: string;
  promoCode: string;
}

export type CrashPhase = 'waiting' | 'flight' | 'crashed';

export interface CrashLiveState {
  roundNumber: number;
  phase: CrashPhase;
  roundStartedAt?: number;
  flightStartedAt?: number;
  updatedAt?: number;
}

export interface LockedCrashPrediction {
  roundNumber: number;
  crashPoint: number;
  updatedAt: number;
}

export interface ObservedCrashRound {
  roundNumber: number;
  crashPoint: number;
}
