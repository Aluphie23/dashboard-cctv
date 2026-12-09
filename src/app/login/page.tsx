'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth-client';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { ShieldCheck, Video, LockKeyhole, Activity, Cctv } from 'lucide-react';
import { motion } from 'framer-motion';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await authClient.signIn.email({
        email,
        password,
      });

      if (error) {
        toast.error(error.message || 'Email atau password salah');
      } else {
        toast.success('Berhasil masuk');
        router.push('/admin');
        router.refresh();
      }
    } catch {
      toast.error('Terjadi kesalahan, coba lagi');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex w-full bg-zinc-950 font-sans">
      
      {/* Left Column - Branding (Hidden on mobile) */}
      <div className="hidden lg:flex w-1/2 relative flex-col justify-between overflow-hidden bg-zinc-950 border-r border-zinc-800">
        {/* Animated Background Gradients */}
        <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-blue-900/20 blur-[120px] animate-pulse pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40vw] h-[40vw] rounded-full bg-indigo-900/20 blur-[120px] pointer-events-none" style={{ animation: 'pulse 5s cubic-bezier(0.4, 0, 0.6, 1) infinite' }} />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none mix-blend-overlay" />
        
        {/* Grid Pattern overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>

        <div className="relative z-10 p-12 mt-10">
          <div className="flex items-center space-x-3 mb-12">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 shadow-[0_0_20px_rgba(37,99,235,0.4)]">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-white tracking-tight">Kementerian Kominfo</span>
          </div>

          <h1 className="text-5xl font-bold tracking-tight text-white leading-tight mb-6">
            Pusat Kendali <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">
              Kamera Pengawas
            </span>
          </h1>
          
          <p className="text-zinc-400 text-lg max-w-md leading-relaxed">
            Sistem pemantauan terpadu untuk mengelola, memantau, dan memastikan seluruh kamera CCTV beroperasi dengan optimal secara real-time.
          </p>

          <div className="mt-12 grid grid-cols-2 gap-6 max-w-md">
            <div className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-2xl backdrop-blur-sm">
              <Video className="w-6 h-6 text-blue-400 mb-3" />
              <h3 className="font-semibold text-white mb-1">Live Streaming</h3>
              <p className="text-sm text-zinc-500">Akses langsung ke seluruh titik kamera HLS.</p>
            </div>
            <div className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-2xl backdrop-blur-sm">
              <Activity className="w-6 h-6 text-indigo-400 mb-3" />
              <h3 className="font-semibold text-white mb-1">Real-time Log</h3>
              <p className="text-sm text-zinc-500">Pencatatan status perangkat secara otomatis.</p>
            </div>
          </div>
        </div>

        <div className="relative z-10 p-12 text-sm text-zinc-500 font-medium">
          &copy; {new Date().getFullYear()} Kementerian Komunikasi dan Informatika RI.
        </div>
      </div>

      {/* Right Column - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 lg:p-24 relative">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="w-full max-w-[400px] space-y-8 relative z-10"
        >
          
          <div className="text-center lg:text-left">
            <div className="lg:hidden mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 shadow-[0_0_20px_rgba(37,99,235,0.4)] mb-6">
              <Cctv className="w-7 h-7 text-white" />
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-white mb-2">Selamat Datang</h2>
            <p className="text-zinc-400">Masuk ke akun petugas Anda untuk melanjutkan.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6 mt-8">
            <div className="space-y-2 group">
              <Label htmlFor="email" className="text-xs font-semibold uppercase tracking-wider text-zinc-400 group-focus-within:text-blue-400 transition-colors">
                Email Petugas
              </Label>
              <div className="relative">
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@instansi.go.id"
                  autoComplete="username"
                  className="pl-11 h-12 bg-zinc-900/50 border-zinc-800 text-white placeholder:text-zinc-600 focus-visible:ring-1 focus-visible:ring-blue-500/50 focus-visible:border-blue-500/50 transition-all rounded-xl"
                  required
                />
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-blue-500 transition-colors">
                  <ShieldCheck className="w-5 h-5" />
                </div>
              </div>
            </div>
            
            <div className="space-y-2 group">
              <Label htmlFor="password" className="text-xs font-semibold uppercase tracking-wider text-zinc-400 group-focus-within:text-blue-400 transition-colors">
                Password
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="pl-11 h-12 bg-zinc-900/50 border-zinc-800 text-white placeholder:text-zinc-600 focus-visible:ring-1 focus-visible:ring-blue-500/50 focus-visible:border-blue-500/50 transition-all rounded-xl"
                  required
                />
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-blue-500 transition-colors">
                  <LockKeyhole className="w-5 h-5" />
                </div>
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full h-12 mt-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold tracking-wide shadow-[0_0_20px_rgba(37,99,235,0.3)] hover:shadow-[0_0_30px_rgba(37,99,235,0.5)] transition-all duration-300 relative overflow-hidden group" 
              disabled={loading}
            >
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
              <span className="relative flex items-center justify-center gap-2">
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Memverifikasi...
                  </>
                ) : (
                  'Masuk ke Sistem'
                )}
              </span>
            </Button>
          </form>
          
        </motion.div>
      </div>
    </div>
  );
}
