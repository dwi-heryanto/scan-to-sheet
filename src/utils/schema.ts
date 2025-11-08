/**
 * Schema mapping utilities
 * Convert Items to spreadsheet rows based on schema
 */

import { Item, SchemaField } from '@/types';
import { DEFAULT_SCHEMA } from '@/constants/config';

/**
 * Map array of items to 2D array of rows
 */
export function mapItemsToRows(
  items: Item[],
  schema: SchemaField[],
  userEmail?: string,
  deviceId?: string
): any[][] {
  return items.map((item) => mapItemToRow(item, schema, userEmail, deviceId));
}

/**
 * Map single item to row array
 */
export function mapItemToRow(
  item: Item,
  schema: SchemaField[],
  userEmail?: string,
  deviceId?: string
): any[] {
  return schema.map((field) => {
    const { fieldKey } = field;

    // Handle special fields
    if (fieldKey === 'timestampISO') {
      return item.timestamp;
    }
    if (fieldKey === 'userEmail') {
      return userEmail ?? '';
    }
    if (fieldKey === 'deviceId') {
      return deviceId ?? '';
    }

    // Handle item fields
    const value = item[fieldKey as keyof Item];
    
    // Return empty string for null/undefined
    if (value === null || value === undefined) {
      return '';
    }

    return value;
  });
}

/**
 * Generate header row from schema column names
 */
export function generateHeaderRow(schema: SchemaField[]): string[] {
  return schema.map((field) => field.columnName);
}

/**
 * Validate schema configuration
 * Check for empty fields and duplicate column names
 */
export function validateSchema(schema: SchemaField[]): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (schema.length === 0) {
    errors.push('Schema must have at least one field');
    return { valid: false, errors };
  }

  // Check for empty column names
  schema.forEach((field, index) => {
    if (!field.columnName || field.columnName.trim() === '') {
      errors.push(`Field ${index + 1} has empty column name`);
    }
    if (!field.fieldKey || field.fieldKey.trim() === '') {
      errors.push(`Field ${index + 1} has empty field key`);
    }
  });

  // Check for duplicate column names
  const columnNames = schema.map((f) => f.columnName);
  const duplicates = columnNames.filter(
    (name, index) => columnNames.indexOf(name) !== index
  );

  if (duplicates.length > 0) {
    const uniqueDuplicates = [...new Set(duplicates)];
    errors.push(`Duplicate column names: ${uniqueDuplicates.join(', ')}`);
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Create default schema configuration
 */
export function createDefaultSchema(): SchemaField[] {
  return [...DEFAULT_SCHEMA];
}
