/**
 * Google Sheets API Service
 * Wrapper for Sheets API data operations
 */

import { GOOGLE_API } from '@/constants/config';
import { Item, SchemaField, SheetsAppendResponse } from '@/types';
import { mapItemsToRows, generateHeaderRow } from '@/utils/schema';

/**
 * Append raw values to sheet
 */
export async function appendValues(
  accessToken: string,
  spreadsheetId: string,
  range: string,
  rows: any[][]
): Promise<SheetsAppendResponse> {
  try {
    const response = await fetch(
      `${GOOGLE_API.SHEETS_BASE_URL}/${spreadsheetId}/values/${range}:append?valueInputOption=USER_ENTERED`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          values: rows,
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to append values: ${response.status} ${errorText}`);
    }

    const data = await response.json();

    return {
      spreadsheetId: data.spreadsheetId,
      tableRange: data.tableRange,
      updates: {
        spreadsheetId: data.updates.spreadsheetId,
        updatedRange: data.updates.updatedRange,
        updatedRows: data.updates.updatedRows,
        updatedColumns: data.updates.updatedColumns,
        updatedCells: data.updates.updatedCells,
      },
    };
  } catch (error) {
    console.error('Append values error:', error);
    if (error instanceof Error) {
      throw new Error(`Failed to append values: ${error.message}`);
    }
    throw new Error('Failed to append values');
  }
}

/**
 * Append items using schema mapping
 */
export async function appendItems(
  accessToken: string,
  spreadsheetId: string,
  range: string,
  items: Item[],
  schema: SchemaField[],
  userEmail?: string,
  deviceId?: string
): Promise<SheetsAppendResponse> {
  try {
    const rows = mapItemsToRows(items, schema, userEmail, deviceId);
    return await appendValues(accessToken, spreadsheetId, range, rows);
  } catch (error) {
    console.error('Append items error:', error);
    if (error instanceof Error) {
      throw new Error(`Failed to append items: ${error.message}`);
    }
    throw new Error('Failed to append items');
  }
}

/**
 * Read values from sheet
 */
export async function getValues(
  accessToken: string,
  spreadsheetId: string,
  range: string
): Promise<any[][]> {
  try {
    const response = await fetch(
      `${GOOGLE_API.SHEETS_BASE_URL}/${spreadsheetId}/values/${range}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to get values: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    return data.values || [];
  } catch (error) {
    console.error('Get values error:', error);
    if (error instanceof Error) {
      throw new Error(`Failed to get values: ${error.message}`);
    }
    throw new Error('Failed to get values');
  }
}

/**
 * Clear range
 */
export async function clearValues(
  accessToken: string,
  spreadsheetId: string,
  range: string
): Promise<void> {
  try {
    const response = await fetch(
      `${GOOGLE_API.SHEETS_BASE_URL}/${spreadsheetId}/values/${range}:clear`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to clear values: ${response.status} ${errorText}`);
    }
  } catch (error) {
    console.error('Clear values error:', error);
    if (error instanceof Error) {
      throw new Error(`Failed to clear values: ${error.message}`);
    }
    throw new Error('Failed to clear values');
  }
}

/**
 * Ensure header row exists in sheet
 * Adds header row if sheet is empty
 */
export async function ensureHeaderRow(
  accessToken: string,
  spreadsheetId: string,
  range: string,
  schema: SchemaField[]
): Promise<void> {
  try {
    // Check if sheet has any data
    const values = await getValues(accessToken, spreadsheetId, range);

    if (values.length === 0) {
      // Sheet is empty, add header row
      const headerRow = generateHeaderRow(schema);
      await appendValues(accessToken, spreadsheetId, range, [headerRow]);
    }
  } catch (error) {
    console.error('Ensure header row error:', error);
    if (error instanceof Error) {
      throw new Error(`Failed to ensure header row: ${error.message}`);
    }
    throw new Error('Failed to ensure header row');
  }
}
