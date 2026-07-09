'use client';

import { PublicNavbar } from '@/components/layout/PublicNavbar';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';

// Leaflet relies on the window object, so it must be dynamically imported with ssr: false
const MapComponent = dynamic(() => import('@/components/MapComponent'), { 
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-muted/20 animate-pulse rounded-lg">
      <span className="text-muted-foreground">Memuat Peta...</span>
    </div>
  )
});

export default function MapPage() {
  const [cameras, setCameras] = useState([]);
  
  useEffect(() => {
    fetch('/api/cameras')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setCameras(data);
        } else {
          console.error('Expected array of cameras, got:', data);
        }
      })
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <PublicNavbar />
      <main className="flex-1 container mx-auto p-4 md:p-6 flex flex-col space-y-4 h-[calc(100vh-3.5rem)]">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div>
            <h1 className="text-2xl font-bold text-foreground tracking-tight">Peta Lokasi CCTV</h1>
            <p className="text-muted-foreground">Lihat penyebaran kamera CCTV di berbagai titik</p>
          </div>
          <Link 
            href="/" 
            className={buttonVariants({ variant: 'default', className: "flex items-center space-x-2" })}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Pemantauan</span>
          </Link>
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex-1 min-h-[400px] border border-border rounded-xl shadow-lg bg-card p-2 relative z-0"
        >
          <MapComponent cameras={cameras} />
        </motion.div>
      </main>
    </div>
  );
}
