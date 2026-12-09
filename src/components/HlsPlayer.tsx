'use client';

import { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import { RotateCcw, VideoOff } from 'lucide-react';
import { cn } from '@/lib/utils';

interface HlsPlayerProps {
  url: string;
  autoPlay?: boolean;
  muted?: boolean;
  controls?: boolean;
  /** Only stream while the player is on screen, so a big grid doesn't pull every camera at once. */
  lazy?: boolean;
  className?: string;
}

export function HlsPlayer({ url, autoPlay = true, muted = true, controls = true, lazy = false, className }: HlsPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [inView, setInView] = useState(!lazy);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const video = videoRef.current;
    if (!lazy || !video) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin: '200px' });
    observer.observe(video);
    return () => observer.disconnect();
  }, [lazy]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !inView) return;
    const play = () => {
      if (autoPlay) video.play().catch(() => { /* blocked autoplay: user can press play */ });
    };

    if (Hls.isSupported()) {
      const hls = new Hls({ enableWorker: true, lowLatencyMode: true });
      let mediaRecoveries = 0;
      hls.on(Hls.Events.MANIFEST_PARSED, play);
      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (!data.fatal) return;
        // hls.js already retried network errors; media errors get two recovery tries.
        if (data.type === Hls.ErrorTypes.MEDIA_ERROR && mediaRecoveries++ < 2) {
          hls.recoverMediaError();
          return;
        }
        hls.destroy();
        setFailedUrl(url);
      });
      hls.loadSource(url);
      hls.attachMedia(video);
      return () => hls.destroy();
    }

    // Safari plays HLS natively.
    const onError = () => setFailedUrl(url);
    video.addEventListener('loadedmetadata', play);
    video.addEventListener('error', onError);
    video.src = url;
    return () => {
      video.removeEventListener('loadedmetadata', play);
      video.removeEventListener('error', onError);
      video.removeAttribute('src');
      video.load();
    };
  }, [url, autoPlay, inView, attempt]);

  return (
    <div className="relative w-full h-full">
      <video
        ref={videoRef}
        className={cn('w-full h-full object-cover', className)}
        autoPlay={autoPlay}
        muted={muted}
        controls={controls}
        playsInline
      />
      {failedUrl === url && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/80 text-zinc-300 text-sm">
          <VideoOff className="w-8 h-8 text-zinc-500" />
          <span>Stream gagal dimuat</span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setFailedUrl(null);
              setAttempt((n) => n + 1);
            }}
            className="inline-flex items-center gap-1 rounded-md border border-zinc-600 px-2 py-1 hover:bg-zinc-800"
          >
            <RotateCcw className="w-3 h-3" /> Coba lagi
          </button>
        </div>
      )}
    </div>
  );
}
