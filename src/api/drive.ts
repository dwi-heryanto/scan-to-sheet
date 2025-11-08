/**
 * Google Drive API Service
 * Wrapper for Drive API operations on spreadsheets
 */

import { GOOGLE_API } from '@/constants/config';
import { DriveFile, DriveListResponse } from '@/types';

/**
 * List user's Google Sheets spreadsheets with pagination
 */
export async function listSpreadsheets(
  accessToken: string,
  pageToken?: string
): Promise<DriveListResponse> {
  try {
    const params = new URLSearchParams({
      q: "mimeType='application/vnd.google-apps.spreadsheet'",
      orderBy: 'modifiedTime desc',
      pageSize: '20',
      fields: 'files(id,name,mimeType,createdTime,modifiedTime),nextPageToken',
    });

    if (pageToken) {
      params.append('pageToken', pageToken);
    }

    const response = await fetch(
      `${GOOGLE_API.DRIVE_BASE_URL}/files?${params.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to list spreadsheets: ${response.status} ${errorText}`);
    }

    const data = await response.json();

    return {
      files: data.files || [],
      nextPageToken: data.nextPageToken,
    };
  } catch (error) {
    console.error('List spreadsheets error:', error);
    if (error instanceof Error) {
      throw new Error(`Failed to list spreadsheets: ${error.message}`);
    }
    throw new Error('Failed to list spreadsheets');
  }
}

/**
 * Create new spreadsheet with default Sheet1
 */
export async function createSpreadsheet(
  accessToken: string,
  title: string
): Promise<{ spreadsheetId: string; spreadsheetUrl: string }> {
  try {
    const response = await fetch(`${GOOGLE_API.SHEETS_BASE_URL}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        properties: {
          title,
        },
        sheets: [
          {
            properties: {
              title: 'Sheet1',
              gridProperties: {
                rowCount: 1000,
                columnCount: 26,
              },
            },
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to create spreadsheet: ${response.status} ${errorText}`);
    }

    const data = await response.json();

    return {
      spreadsheetId: data.spreadsheetId,
      spreadsheetUrl: data.spreadsheetUrl,
    };
  } catch (error) {
    console.error('Create spreadsheet error:', error);
    if (error instanceof Error) {
      throw new Error(`Failed to create spreadsheet: ${error.message}`);
    }
    throw new Error('Failed to create spreadsheet');
  }
}

/**
 * Get spreadsheet metadata (title and sheets list)
 */
export async function getSpreadsheetMetadata(
  accessToken: string,
  spreadsheetId: string
): Promise<{
  title: string;
  sheets: Array<{ sheetId: number; title: string; index: number }>;
}> {
  try {
    const response = await fetch(
      `${GOOGLE_API.SHEETS_BASE_URL}/${spreadsheetId}?fields=properties.title,sheets.properties`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to get spreadsheet metadata: ${response.status} ${errorText}`);
    }

    const data = await response.json();

    return {
      title: data.properties.title,
      sheets: (data.sheets || []).map((sheet: any) => ({
        sheetId: sheet.properties.sheetId,
        title: sheet.properties.title,
        index: sheet.properties.index,
      })),
    };
  } catch (error) {
    console.error('Get spreadsheet metadata error:', error);
    if (error instanceof Error) {
      throw new Error(`Failed to get spreadsheet metadata: ${error.message}`);
    }
    throw new Error('Failed to get spreadsheet metadata');
  }
}

/**
 * Access public spreadsheet without authentication
 * For public URL feature
 */
export async function getPublicSpreadsheet(
  spreadsheetId: string
): Promise<{
  title: string;
  sheets: Array<{ sheetId: number; title: string; index: number }>;
}> {
  try {
    const response = await fetch(
      `${GOOGLE_API.SHEETS_BASE_URL}/${spreadsheetId}?fields=properties.title,sheets.properties&key=YOUR_API_KEY`,
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to access public spreadsheet: ${response.status} ${errorText}`);
    }

    const data = await response.json();

    return {
      title: data.properties.title,
      sheets: (data.sheets || []).map((sheet: any) => ({
        sheetId: sheet.properties.sheetId,
        title: sheet.properties.title,
        index: sheet.properties.index,
      })),
    };
  } catch (error) {
    console.error('Get public spreadsheet error:', error);
    if (error instanceof Error) {
      throw new Error(`Failed to access public spreadsheet: ${error.message}`);
    }
    throw new Error('Failed to access public spreadsheet');
  }
}
