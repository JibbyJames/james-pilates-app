import { useEffect, useRef, useState, useCallback } from 'react';

/**
 * Custom React hook to request and maintain a Screen Wake Lock.
 * Keeps the device screen awake during active workouts.
 *
 * Features:
 * - Checks API support (`'wakeLock' in navigator`)
 * - Requests 'screen' wake lock when enabled
 * - Automatically re-requests lock when tab/app regains visibility
 * - Cleanly releases lock when disabled or component unmounts
 * - Handles errors gracefully (e.g. low battery mode, background tab)
 */
export function useWakeLock(enabled: boolean = true) {
  const [isSupported, setIsSupported] = useState<boolean>(false);
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);

  useEffect(() => {
    setIsSupported(typeof window !== 'undefined' && 'wakeLock' in navigator);
  }, []);

  const requestWakeLock = useCallback(async () => {
    if (typeof window === 'undefined' || !('wakeLock' in navigator)) {
      return;
    }

    // Don't attempt request if document is hidden
    if (document.visibilityState !== 'visible') {
      return;
    }

    try {
      if (!wakeLockRef.current || wakeLockRef.current.released) {
        const lock = await navigator.wakeLock.request('screen');
        wakeLockRef.current = lock;
        setIsLocked(true);

        lock.addEventListener('release', () => {
          setIsLocked(false);
        });
      }
    } catch (err) {
      // Wake lock request can fail if device is on low battery mode,
      // user denied permission, or document is not active.
      console.warn('Screen Wake Lock request failed:', err);
      setIsLocked(false);
    }
  }, []);

  const releaseWakeLock = useCallback(async () => {
    if (wakeLockRef.current && !wakeLockRef.current.released) {
      try {
        await wakeLockRef.current.release();
      } catch (err) {
        console.warn('Failed to release Screen Wake Lock:', err);
      } finally {
        wakeLockRef.current = null;
        setIsLocked(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!enabled) {
      releaseWakeLock();
      return;
    }

    // Request lock when enabled
    requestWakeLock();

    // Re-acquire lock when document becomes visible again
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && enabled) {
        requestWakeLock();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      releaseWakeLock();
    };
  }, [enabled, requestWakeLock, releaseWakeLock]);

  return {
    isSupported,
    isLocked,
    requestWakeLock,
    releaseWakeLock,
  };
}
