import { useCallback, useEffect, useState } from 'react';
import type { CameraStatus } from '@/lib/stream-check';

export interface CameraData {
  id: number;
  nama: string;
  lokasi: string;
  urlHls: string;
  status: CameraStatus;
  latitude: number | null;
  longitude: number | null;
  updatedAt: string | null;
}

// Loads /api/cameras once, and again every pollMs if given.
export function useCameras(pollMs?: number) {
  const [cameras, setCameras] = useState<CameraData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const refresh = useCallback(
    () =>
      fetch('/api/cameras', { cache: 'no-store' })
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json();
        })
        .then((data: CameraData[]) => {
          setCameras(data);
          setError(false);
        })
        .catch((e) => {
          console.error('Failed to fetch cameras:', e);
          setError(true);
        })
        .finally(() => setLoading(false)),
    [],
  );

  useEffect(() => {
    refresh();
    if (!pollMs) return;
    const timer = setInterval(refresh, pollMs);
    return () => clearInterval(timer);
  }, [refresh, pollMs]);

  return { cameras, setCameras, loading, error, refresh };
}
