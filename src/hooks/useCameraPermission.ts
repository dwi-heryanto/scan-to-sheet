/**
 * Camera Permission Hook
 * Custom React hook for camera permissions
 */

import { useState, useEffect } from 'react';
import { Camera } from 'expo-camera';

interface CameraPermissionState {
  hasPermission: boolean | null;
  isLoading: boolean;
  requestPermission: () => Promise<void>;
}

/**
 * Custom hook for camera permissions
 * Auto-requests permission on mount
 */
export function useCameraPermission(): CameraPermissionState {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const requestPermission = async () => {
    try {
      setIsLoading(true);
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === 'granted');
    } catch (error) {
      console.error('Failed to request camera permission:', error);
      setHasPermission(false);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    requestPermission();
  }, []);

  return {
    hasPermission,
    isLoading,
    requestPermission,
  };
}
