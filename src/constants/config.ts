/**
 * App configuration constants
 * 
 * TODO: Replace placeholder OAuth credentials with your own from Google Cloud Console
 */

export const GOOGLE_OAUTH = {
  IOS_CLIENT_ID: 'YOUR_IOS_CLIENT_ID.apps.googleusercontent.com',
  ANDROID_CLIENT_ID: 'YOUR_ANDROID_CLIENT_ID.apps.googleusercontent.com',
  WEB_CLIENT_ID: 'YOUR_WEB_CLIENT_ID.apps.googleusercontent.com',
  
  SCOPES: [
    'https://www.googleapis.com/auth/spreadsheets',
    'https://www.googleapis.com/auth/drive.file',
  ],
  
  REDIRECT_URI: 'scantosheet://',
};

export const GOOGLE_API = {
  SHEETS_BASE_URL: 'https://sheets.googleapis.com/v4/spreadsheets',
  DRIVE_BASE_URL: 'https://www.googleapis.com/drive/v3',
  OAUTH_URL: 'https://accounts.google.com/o/oauth2/v2/auth',
  TOKEN_URL: 'https://oauth2.googleapis.com/token',
};

export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'auth_access_token',
  USER_EMAIL: 'auth_user_email',
  SETTINGS: 'app_settings',
  ITEMS: 'scanned_items',
  LABELS: 'label_mappings',
};

export const DEFAULT_SETTINGS = {
  connectionMethod: 'google' as const,
  defaultScanMode: 'qr' as const,
  continuousScan: false,
  autoSend: false,
  autoIncrementQuantity: false,
  range: 'Sheet1!A:Z',
};

export const DEFAULT_SCHEMA: import('@/types').SchemaField[] = [
  { columnName: 'Data', fieldKey: 'data' },
  { columnName: 'Type', fieldKey: 'codeType' },
  { columnName: 'Label', fieldKey: 'label' },
  { columnName: 'Quantity', fieldKey: 'quantity' },
  { columnName: 'Timestamp', fieldKey: 'timestampISO' },
];

export const SCAN_DEBOUNCE_MS = 2000;
export const SCAN_BOUNDARY_COLOR = '#4285F4';
export const SCAN_BOUNDARY_WIDTH = 250;
export const SCAN_BOUNDARY_HEIGHT = 250;
