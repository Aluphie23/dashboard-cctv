'use client';

import { AdminNavbar } from '@/components/layout/AdminNavbar';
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
    <div className="w-full h-full flex items-center justify-center bg-zinc-900/50 animate-pulse rounded-lg">
      <span className="text-zinc-500">Memuat Peta...</span>
    </div>
  )
});

export default function AdminMapPage() {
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
    <div className="min-h-screen flex flex-col bg-zinc-950">
      <AdminNavbar />
      <main className="flex-1 container mx-auto p-4 md:p-6 flex flex-col space-y-4 h-[calc(100vh-3.5rem)]">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Peta Lokasi CCTV (Admin)</h1>
            <p className="text-zinc-400">Kelola dan pantau penyebaran kamera CCTV</p>
          </div>
          <Link 
            href="/admin" 
            className={buttonVariants({ variant: 'secondary', className: "flex items-center space-x-2" })}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Pemantauan Admin</span>
          </Link>
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex-1 min-h-[400px] border border-zinc-800 rounded-xl shadow-lg bg-zinc-900/40 p-2 relative z-0"
        >
          <MapComponent cameras={cameras} />
        </motion.div>
      </main>
    </div>
  );
}
