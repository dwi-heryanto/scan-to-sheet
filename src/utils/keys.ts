/**
 * Key generation utilities for label mappings
 */

export function generateLabelKey(data: string, codeType: 'qr' | 'barcode'): string {
  const normalizedData = data.trim().toLowerCase();
  const input = `${normalizedData}:${codeType}`;
  return Buffer.from(input).toString('base64');
}

export function simpleHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(36);
}
