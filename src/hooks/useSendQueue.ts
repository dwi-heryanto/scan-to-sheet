/**
 * Send Queue Hook
 * Custom React hook for sending items to Google Sheets
 */

import { useState } from 'react';
import { useAuthStore } from '@/state/authStore';
import { useSettingsStore } from '@/state/settingsStore';
import { useItemsStore } from '@/state/itemsStore';
import { appendItems } from '@/api/sheets';

interface SendQueueState {
  isSending: boolean;
  error: string | null;
  sendAll: () => Promise<void>;
  sendSingle: (itemId: string) => Promise<void>;
}

/**
 * Custom hook for sending items to Google Sheets
 * Integrates with auth, settings, and items stores
 */
export function useSendQueue(): SendQueueState {
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { accessToken, userEmail } = useAuthStore();
  const { settings, schema } = useSettingsStore();
  const {
    getUnsentItems,
    bulkMarkAsSent,
    markAsSent,
    updateItem,
    items,
  } = useItemsStore();

  /**
   * Send all unsent items in bulk
   */
  const sendAll = async () => {
    try {
      setIsSending(true);
      setError(null);

      // Validate prerequisites
      if (!accessToken) {
        throw new Error('Not authenticated. Please login first.');
      }

      if (!settings.spreadsheetId) {
        throw new Error('No spreadsheet selected. Please configure settings.');
      }

      const range = settings.range || 'Sheet1!A:Z';

      // Get unsent items
      const unsentItems = getUnsentItems();

      if (unsentItems.length === 0) {
        setError('No unsent items to send');
        return;
      }

      // Send items to Google Sheets
      await appendItems(
        accessToken,
        settings.spreadsheetId,
        range,
        unsentItems,
        schema,
        userEmail || settings.userEmail,
        settings.deviceId
      );

      // Mark all as sent
      const itemIds = unsentItems.map((item) => item.id);
      bulkMarkAsSent(itemIds);

      console.log(`Successfully sent ${unsentItems.length} items`);
    } catch (err) {
      console.error('Send all error:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to send items';
      setError(errorMessage);

      // Update all unsent items with error
      const unsentItems = getUnsentItems();
      unsentItems.forEach((item) => {
        updateItem(item.id, { error: errorMessage });
      });

      throw err;
    } finally {
      setIsSending(false);
    }
  };

  /**
   * Send single item
   */
  const sendSingle = async (itemId: string) => {
    try {
      setIsSending(true);
      setError(null);

      // Validate prerequisites
      if (!accessToken) {
        throw new Error('Not authenticated. Please login first.');
      }

      if (!settings.spreadsheetId) {
        throw new Error('No spreadsheet selected. Please configure settings.');
      }

      const range = settings.range || 'Sheet1!A:Z';

      // Find item by ID
      const item = items.find((i) => i.id === itemId);

      if (!item) {
        throw new Error('Item not found');
      }

      // Send item to Google Sheets
      await appendItems(
        accessToken,
        settings.spreadsheetId,
        range,
        [item],
        schema,
        userEmail || settings.userEmail,
        settings.deviceId
      );

      // Mark as sent
      markAsSent(itemId);

      console.log(`Successfully sent item ${itemId}`);
    } catch (err) {
      console.error('Send single error:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to send item';
      setError(errorMessage);

      // Update item with error
      updateItem(itemId, { error: errorMessage });

      throw err;
    } finally {
      setIsSending(false);
    }
  };

  return {
    isSending,
    error,
    sendAll,
    sendSingle,
  };
}
