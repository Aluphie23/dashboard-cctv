'use client';

import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { motion, type Variants } from 'framer-motion';
import { AlertTriangle, Camera, MapPin, Power, RefreshCw, Search, VideoOff } from 'lucide-react';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { AdminNavbar } from '@/components/layout/AdminNavbar';
import { HlsPlayer } from '@/components/HlsPlayer';
import { StatusBadge } from '@/components/StatusBadge';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useCameras, type CameraData } from '@/lib/use-cameras';

const container: Variants = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 } } };
const item: Variants = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } } };

/** Camera grid used by both the public page (`/`) and the admin page (`/admin`). */
export function CameraDashboard({ admin = false }: { admin?: boolean }) {
  const { cameras, setCameras, loading, error, refresh } = useCameras(10_000);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [query, setQuery] = useState('');
  const [checking, setChecking] = useState(false);
  const lastStatus = useRef(new Map<number, string>());
  const selected = cameras.find((c) => c.id === selectedId) ?? null;

  // Open the camera linked from the map (/?camera=3).
  useEffect(() => {
    const id = Number(new URLSearchParams(window.location.search).get('camera'));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reads the URL once on mount; the server render has no URL query
    if (id) setSelectedId(id);
  }, []);

  // Admins get a toast when a camera drops from online.
  useEffect(() => {
    if (!admin) return;
    for (const cam of cameras) {
      if (lastStatus.current.get(cam.id) === 'online' && cam.status !== 'online') {
        toast.error(`${cam.nama} sekarang ${cam.status.toUpperCase()}`, {
          description: `Lokasi: ${cam.lokasi}`,
          icon: <AlertTriangle className="text-red-500" />,
        });
      }
    }
    lastStatus.current = new Map(cameras.map((c) => [c.id, c.status]));
  }, [cameras, admin]);

  const closeDialog = () => {
    setSelectedId(null);
    if (window.location.search) window.history.replaceState(null, '', window.location.pathname);
  };

  const toggle = async (camera: CameraData) => {
    const status = camera.status === 'online' ? 'offline' : 'online';
    lastStatus.current.set(camera.id, status); // a manual switch-off is not an alert
    setCameras((list) => list.map((c) => (c.id === camera.id ? { ...c, status } : c)));
    try {
      const res = await fetch(`/api/cameras/${camera.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      toast.success(`${camera.nama} berhasil di${status === 'online' ? 'aktifkan' : 'nonaktifkan'}`);
    } catch (e) {
      console.error(e);
      toast.error(`Gagal mengubah status ${camera.nama}`);
      refresh();
    }
  };

  const checkNow = async () => {
    setChecking(true);
    try {
      const res = await fetch('/api/cameras/check-status', { method: 'POST' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const { checked, changed } = await res.json();
      toast.success(`${checked} kamera dicek, ${changed} berubah status`);
      await refresh();
    } catch (e) {
      console.error(e);
      toast.error('Pengecekan status gagal');
    } finally {
      setChecking(false);
    }
  };

  const q = query.trim().toLowerCase();
  const shown = cameras.filter((c) => c.nama.toLowerCase().includes(q) || c.lokasi.toLowerCase().includes(q));
  const onlineCount = cameras.filter((c) => c.status === 'online').length;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {admin ? <AdminNavbar /> : <PublicNavbar />}

      <main className="flex-1 container mx-auto p-4 md:p-6 space-y-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col lg:flex-row lg:items-center justify-between gap-4"
        >
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{admin ? 'Monitoring CCTV' : 'CCTV Publik'}</h1>
            <p className="text-muted-foreground">
              {admin ? 'Pantau dan kelola semua kamera secara real-time' : 'Pantau kamera publik secara real-time'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="search"
                aria-label="Cari kamera"
                placeholder="Cari kamera atau lokasi..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="flex items-center justify-center gap-4 bg-card border border-border rounded-lg px-4 py-2 text-sm font-medium">
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500" />
                {onlineCount} Online
              </span>
              <span className="w-px h-4 bg-border" />
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-red-500" />
                {cameras.length - onlineCount} Offline/Error
              </span>
            </div>
            {admin && (
              <Button variant="outline" onClick={checkNow} disabled={checking}>
                <RefreshCw className={`w-4 h-4 mr-2 ${checking ? 'animate-spin' : ''}`} />
                {checking ? 'Mengecek...' : 'Cek Status'}
              </Button>
            )}
          </div>
        </motion.div>

        {error && !loading && (
          <div role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 text-destructive px-4 py-3 text-sm">
            Gagal memuat data kamera. Mencoba lagi otomatis setiap 10 detik.
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i} className="animate-pulse h-64" />
            ))}
          </div>
        ) : shown.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
            <VideoOff className="w-10 h-10 mb-3" />
            <p>{cameras.length === 0 ? 'Belum ada kamera terdaftar.' : `Tidak ada kamera yang cocok dengan "${query}".`}</p>
          </div>
        ) : (
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            {shown.map((camera) => (
              <motion.div variants={item} key={camera.id}>
                <Card
                  role="button"
                  tabIndex={0}
                  aria-label={`Buka kamera ${camera.nama}`}
                  onClick={() => setSelectedId(camera.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedId(camera.id);
                    }
                  }}
                  className={`py-0 gap-0 cursor-pointer group transition-all hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    camera.status !== 'online' ? 'ring-destructive/50' : 'hover:ring-primary/40'
                  }`}
                >
                  <div className="relative aspect-video bg-black flex items-center justify-center overflow-hidden">
                    {camera.status === 'online' ? (
                      <HlsPlayer
                        url={camera.urlHls}
                        lazy
                        controls={false}
                        className="group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="flex flex-col items-center text-zinc-500">
                        <AlertTriangle className="w-10 h-10 mb-2 text-destructive/60" />
                        <span>Stream tidak tersedia</span>
                      </div>
                    )}
                    <StatusBadge status={camera.status} className="absolute top-2 right-2" />
                  </div>

                  <CardContent className="p-4 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-semibold flex items-center">
                        <Camera className="w-4 h-4 mr-2 shrink-0 text-muted-foreground" />
                        <span className="truncate">{camera.nama}</span>
                      </h3>
                      <p className="text-sm text-muted-foreground flex items-center mt-1">
                        <MapPin className="w-3 h-3 mr-1 shrink-0" />
                        <span className="truncate">{camera.lokasi}</span>
                      </p>
                    </div>
                    {admin && (
                      <div
                        className="flex items-center gap-2 shrink-0"
                        onClick={(e) => e.stopPropagation()}
                        onKeyDown={(e) => e.stopPropagation()}
                      >
                        <Power className={`w-4 h-4 ${camera.status === 'online' ? 'text-green-500' : 'text-muted-foreground'}`} />
                        <Switch
                          aria-label={`Aktifkan ${camera.nama}`}
                          checked={camera.status === 'online'}
                          onCheckedChange={() => toggle(camera)}
                        />
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}
      </main>

      <Dialog open={!!selected} onOpenChange={(open) => { if (!open) closeDialog(); }}>
        <DialogContent className="sm:max-w-4xl p-0 gap-0 overflow-hidden">
          <DialogHeader className="p-6 border-b border-border bg-muted/50">
            <div className="flex items-center justify-between gap-4 pr-8">
              <div className="min-w-0">
                <DialogTitle className="text-xl flex items-center">
                  <Camera className="w-5 h-5 mr-2 shrink-0 text-primary" />
                  <span className="truncate">{selected?.nama}</span>
                </DialogTitle>
                <DialogDescription className="flex items-center mt-1">
                  <MapPin className="w-4 h-4 mr-1" />
                  {selected?.lokasi}
                </DialogDescription>
              </div>
              {selected && <StatusBadge status={selected.status} />}
            </div>
          </DialogHeader>

          <div className="bg-black aspect-video flex items-center justify-center">
            {selected?.status === 'online' ? (
              <HlsPlayer url={selected.urlHls} muted={false} className="object-contain" />
            ) : (
              <div className="text-center text-zinc-400">
                <AlertTriangle className="w-16 h-16 mx-auto mb-4 text-destructive/60" />
                <p className="text-lg">Kamera tidak dapat diakses.</p>
                <p className="text-sm mt-1">Status terakhir: {selected?.status}</p>
              </div>
            )}
          </div>

          <div className="p-4 bg-muted/50 text-xs text-muted-foreground flex flex-col sm:flex-row justify-between gap-2">
            {admin && (
              <span className="truncate">
                Stream URL: <span className="font-mono">{selected?.urlHls}</span>
              </span>
            )}
            <span>
              Update terakhir: {selected?.updatedAt ? new Date(selected.updatedAt).toLocaleString('id-ID') : '-'}
            </span>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
