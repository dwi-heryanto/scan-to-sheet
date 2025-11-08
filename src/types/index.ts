/**
 * Core TypeScript types for Scan to Sheet app
 */

// Item type for scanned items
export interface Item {
  id: string;
  data: string;
  codeType: 'qr' | 'barcode';
  label?: string | null;
  quantity: number;
  timestamp: string;
  status: 'unsent' | 'sent';
  error?: string;
}

// Settings type
export interface Settings {
  connectionMethod: 'google' | 'public';
  spreadsheetId?: string;
  spreadsheetName?: string;
  sheetName?: string;
  range?: string;
  defaultScanMode: 'qr' | 'barcode';
  continuousScan: boolean;
  autoSend: boolean;
  autoIncrementQuantity: boolean;
  userEmail?: string;
  deviceId?: string;
}

// Schema mapping type
export interface SchemaField {
  columnName: string;
  fieldKey: keyof Item | 'timestampISO' | 'userEmail' | 'deviceId';
}

// Auth state type
export interface AuthState {
  accessToken?: string;
  userEmail?: string;
  isAuthenticated: boolean;
}

// Label mapping type
export interface LabelMapping {
  [key: string]: string;
}

// Google Drive file type
export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  createdTime: string;
  modifiedTime: string;
}

// Google Sheets sheet/tab type
export interface SheetTab {
  sheetId: number;
  title: string;
  index: number;
  gridProperties?: {
    rowCount: number;
    columnCount: number;
  };
}

// API response types
export interface SheetsAppendResponse {
  spreadsheetId: string;
  tableRange: string;
  updates: {
    spreadsheetId: string;
    updatedRange: string;
    updatedRows: number;
    updatedColumns: number;
    updatedCells: number;
  };
}

export interface DriveListResponse {
  files: DriveFile[];
  nextPageToken?: string;
}
