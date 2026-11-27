import { useEffect, useState } from 'react';
import { Network } from '@capacitor/network';
import { isNativePlatform } from '../platform/nativeBridge';

export function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    let removeNativeListener: (() => Promise<void>) | null = null;
    let disposed = false;

    if (isNativePlatform()) {
      Network.getStatus()
        .then((status) => {
          if (!disposed) setIsOnline(status.connected);
        })
        .catch(() => {});

      Network.addListener('networkStatusChange', (status) => {
        if (!disposed) setIsOnline(status.connected);
      })
        .then((handle) => {
          if (disposed) {
            void handle.remove();
          } else {
            removeNativeListener = () => handle.remove();
          }
        })
        .catch(() => {});
    }

    return () => {
      disposed = true;
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      if (removeNativeListener) {
        void removeNativeListener();
      }
    };
  }, []);

  return isOnline;
}
