export type CameraStatus = 'online' | 'offline' | 'error';

// online: the HLS playlist answers and looks valid; error: it answers with something else; offline: no answer.
export async function checkStream(url: string, timeoutMs = 5000): Promise<CameraStatus> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs), cache: 'no-store' });
    if (!res.ok) return 'error';
    const body = await res.text();
    return body.trimStart().startsWith('#EXTM3U') ? 'online' : 'error';
  } catch {
    return 'offline';
  }
}
