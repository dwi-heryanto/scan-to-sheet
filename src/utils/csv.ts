/**
 * CSV export utilities
 * RFC 4180 compliant CSV export functionality
 */

import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Item, SchemaField } from '@/types';
import { mapItemsToRows, generateHeaderRow } from './schema';

/**
 * Export items to CSV file and share
 */
export async function exportToCSV(
  items: Item[],
  schema: SchemaField[],
  userEmail?: string,
  deviceId?: string
): Promise<void> {
  try {
    // Generate CSV content
    const csvContent = generateCSV(items, schema, userEmail, deviceId);

    // Create filename with timestamp
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `scan-to-sheet-${timestamp}.csv`;
    const fileUri = `${FileSystem.documentDirectory}${filename}`;

    // Write file
    await FileSystem.writeAsStringAsync(fileUri, csvContent, {
      encoding: FileSystem.EncodingType.UTF8,
    });

    // Share file
    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(fileUri, {
        mimeType: 'text/csv',
        dialogTitle: 'Export Scanned Items',
        UTI: 'public.comma-separated-values-text',
      });
    } else {
      throw new Error('Sharing is not available on this device');
    }
  } catch (error) {
    console.error('Export to CSV error:', error);
    if (error instanceof Error) {
      throw new Error(`Failed to export CSV: ${error.message}`);
    }
    throw new Error('Failed to export CSV');
  }
}

/**
 * Generate CSV string from items
 */
export function generateCSV(
  items: Item[],
  schema: SchemaField[],
  userEmail?: string,
  deviceId?: string
): string {
  const rows: string[][] = [];

  // Add header row
  const headerRow = generateHeaderRow(schema);
  rows.push(headerRow);

  // Map items to rows
  const dataRows = mapItemsToRows(items, schema, userEmail, deviceId);
  rows.push(...dataRows.map((row) => row.map(String))); // Convert all values to strings

  // Convert rows to CSV format
  return rows.map((row) => row.map(escapeCSVValue).join(',')).join('\n');
}

/**
 * Escape CSV value according to RFC 4180
 * - Wrap in double quotes if contains comma, quote, or newline
 * - Escape double quotes by doubling them
 */
export function escapeCSVValue(value: any): string {
  const stringValue = String(value ?? '');

  // Check if value needs escaping
  const needsEscaping =
    stringValue.includes(',') ||
    stringValue.includes('"') ||
    stringValue.includes('\n') ||
    stringValue.includes('\r');

  if (needsEscaping) {
    // Escape double quotes by doubling them
    const escaped = stringValue.replace(/"/g, '""');
    return `"${escaped}"`;
  }

  return stringValue;
}

/**
 * Parse CSV string to 2D array
 * For future import feature
 */
export function parseCSV(csvString: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentValue = '';
  let inQuotes = false;

  for (let i = 0; i < csvString.length; i++) {
    const char = csvString[i];
    const nextChar = csvString[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        // Escaped quote
        currentValue += '"';
        i++; // Skip next quote
      } else {
        // Toggle quote mode
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      // End of value
      currentRow.push(currentValue);
      currentValue = '';
    } else if ((char === '\n' || char === '\r') && !inQuotes) {
      // End of row
      if (char === '\r' && nextChar === '\n') {
        i++; // Skip \n in \r\n
      }
      if (currentValue || currentRow.length > 0) {
        currentRow.push(currentValue);
        rows.push(currentRow);
        currentRow = [];
        currentValue = '';
      }
    } else {
      currentValue += char;
    }
  }

  // Add last value and row if not empty
  if (currentValue || currentRow.length > 0) {
    currentRow.push(currentValue);
    rows.push(currentRow);
  }

  return rows;
}
