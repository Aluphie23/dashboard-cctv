'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { AdminNavbar } from '@/components/layout/AdminNavbar';
import { buttonVariants } from '@/components/ui/button';
import { useCameras } from '@/lib/use-cameras';

// Leaflet needs `window`, so it only loads in the browser.
const MapComponent = dynamic(() => import('@/components/MapComponent'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[400px] flex items-center justify-center bg-muted/30 animate-pulse rounded-lg">
      <span className="text-muted-foreground">Memuat Peta...</span>
    </div>
  ),
});

/** Camera map used by both `/map` and `/admin/map`. */
export function CameraMapView({ admin = false }: { admin?: boolean }) {
  const { cameras, error } = useCameras(30_000);
  const home = admin ? '/admin' : '/';

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {admin ? <AdminNavbar /> : <PublicNavbar />}
      <main className="flex-1 container mx-auto p-4 md:p-6 flex flex-col gap-4">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Peta Lokasi CCTV</h1>
            <p className="text-muted-foreground">Lihat penyebaran kamera CCTV di berbagai titik</p>
          </div>
          <Link href={home} className={buttonVariants({ variant: 'outline', className: 'flex items-center gap-2' })}>
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Pemantauan</span>
          </Link>
        </motion.div>

        {error && (
          <div role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 text-destructive px-4 py-3 text-sm">
            Gagal memuat data kamera.
          </div>
        )}

        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="h-[70vh] min-h-[400px] border border-border rounded-xl shadow-lg bg-card p-2 relative z-0"
        >
          <MapComponent cameras={cameras} cameraHref={(id) => `${home}?camera=${id}`} />
        </motion.div>
      </main>
    </div>
  );
}
