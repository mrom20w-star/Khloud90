export type ViewState =
  | 'platform_select'
  | 'activation_flow'
  | 'games_hub'
  | 'game_apple';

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

export interface AppleRow {
  mult: string;
  row: number;
  label: string;
}

export type AppleM11Predictions = Record<string, Record<string, string>>;
