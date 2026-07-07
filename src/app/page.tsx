'use client';

import { useEffect, useState } from 'react';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { HlsPlayer } from '@/components/HlsPlayer';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Camera, MapPin, Activity, AlertTriangle, Search } from 'lucide-react';
import { motion } from 'framer-motion';

interface CameraData {
  id: number;
  nama: string;
  lokasi: string;
  urlHls: string;
  status: 'online' | 'offline' | 'error';
  updatedAt: string;
}

export default function PublicDashboardPage() {
  const [cameras, setCameras] = useState<CameraData[]>([]);
  const [selectedCamera, setSelectedCamera] = useState<CameraData | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Poll for camera status every 10 seconds
  useEffect(() => {
    const fetchCameras = async () => {
      try {
        const res = await fetch('/api/cameras');
        if (res.ok) {
          const data = await res.json();
          setCameras(data);
        }
      } catch (error) {
        console.error('Failed to fetch cameras:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCameras();

    const interval = setInterval(() => {
      fetchCameras();
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <PublicNavbar />
      
      <main className="flex-1 container mx-auto p-4 md:p-6 space-y-6">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          <div>
            <h1 className="text-2xl font-bold text-foreground tracking-tight">CCTV Publik</h1>
            <p className="text-muted-foreground">Pantau kamera publik secara real-time</p>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Cari kamera atau lokasi..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 bg-background border-border text-foreground placeholder:text-muted-foreground focus-visible:ring-primary"
              />
            </div>
            
            <div className="flex items-center space-x-2 bg-card border border-border rounded-lg p-2 w-full sm:w-auto">
              <div className="flex items-center space-x-2 px-3">
                <span className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]"></span>
                <span className="text-sm font-medium text-foreground">
                  {cameras.filter(c => c.status === 'online').length} Online
                </span>
              </div>
              <div className="w-px h-4 bg-border"></div>
              <div className="flex items-center space-x-2 px-3">
                <span className="w-2 h-2 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]"></span>
                <span className="text-sm font-medium text-foreground">
                  {cameras.filter(c => c.status !== 'online').length} Offline
                </span>
              </div>
            </div>
          </div>
        </motion.div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="border-border bg-card animate-pulse h-64"></Card>
            ))}
          </div>
        ) : (
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            {cameras
              .filter(camera => 
                camera.nama.toLowerCase().includes(searchQuery.toLowerCase()) || 
                camera.lokasi.toLowerCase().includes(searchQuery.toLowerCase())
              )
              .map((camera) => (
              <motion.div variants={itemVariants} key={camera.id}>
                <Card 
                  className={`overflow-hidden border-border bg-card transition-all cursor-pointer group hover:shadow-lg ${
                    camera.status !== 'online' ? 'border-destructive/50' : 'hover:border-primary/50'
                  }`}
                  onClick={() => setSelectedCamera(camera)}
                >
                <div className="relative aspect-video bg-black flex items-center justify-center overflow-hidden">
                  {camera.status === 'online' ? (
                    <HlsPlayer url={camera.urlHls} muted={true} className="group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-zinc-500">
                      <AlertTriangle className="w-10 h-10 mb-2 text-destructive/50" />
                      <span>Stream Unavailable</span>
                    </div>
                  )}
                  
                  <div className="absolute top-2 right-2 flex space-x-2">
                    <Badge variant={camera.status === 'online' ? 'default' : 'destructive'} 
                      className={`${camera.status === 'online' ? 'bg-green-500/10 text-green-500 border border-green-500/20 hover:bg-green-500/20' : ''}`}
                    >
                      <Activity className="w-3 h-3 mr-1" />
                      {camera.status.toUpperCase()}
                    </Badge>
                  </div>
                </div>
                
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-foreground flex items-center">
                        <Camera className="w-4 h-4 mr-2 text-muted-foreground" />
                        {camera.nama}
                      </h3>
                      <p className="text-sm text-muted-foreground flex items-center mt-1">
                        <MapPin className="w-3 h-3 mr-1" />
                        {camera.lokasi}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              </motion.div>
            ))}
          </motion.div>
        )}
      </main>

      {/* Camera Detail Dialog */}
      <Dialog open={!!selectedCamera} onOpenChange={(open) => !open && setSelectedCamera(null)}>
        <DialogContent className="sm:max-w-4xl bg-background border-border p-0 overflow-hidden">
          <DialogHeader className="p-6 border-b border-border bg-muted/50">
            <div className="flex items-center justify-between">
              <div>
                <DialogTitle className="text-xl text-foreground flex items-center">
                  <Camera className="w-5 h-5 mr-2 text-primary" />
                  {selectedCamera?.nama}
                </DialogTitle>
                <DialogDescription className="flex items-center mt-1">
                  <MapPin className="w-4 h-4 mr-1" />
                  {selectedCamera?.lokasi}
                </DialogDescription>
              </div>
              {selectedCamera && (
                <Badge variant={selectedCamera.status === 'online' ? 'default' : 'destructive'} 
                  className={`text-sm px-3 py-1 ${selectedCamera.status === 'online' ? 'bg-green-500/20 text-green-500' : ''}`}
                >
                  {selectedCamera.status.toUpperCase()}
                </Badge>
              )}
            </div>
          </DialogHeader>
          
          <div className="bg-black aspect-video relative flex items-center justify-center">
            {selectedCamera?.status === 'online' ? (
              <HlsPlayer url={selectedCamera.urlHls} muted={false} autoPlay={true} className="w-full h-full" />
            ) : (
              <div className="text-center text-muted-foreground">
                <AlertTriangle className="w-16 h-16 mx-auto mb-4 text-destructive/50" />
                <p className="text-lg">Kamera tidak dapat diakses.</p>
                <p className="text-sm mt-1">Status terakhir: {selectedCamera?.status}</p>
              </div>
            )}
          </div>
          
          <div className="p-4 bg-muted/50 text-xs text-muted-foreground flex justify-between items-center">
            <span>Update Terakhir: {selectedCamera && new Date(selectedCamera.updatedAt).toLocaleString('id-ID')}</span>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
