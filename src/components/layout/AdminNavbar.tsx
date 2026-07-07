'use client';

import NextLink from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { authClient } from '@/lib/auth-client';
import { Button } from '@/components/ui/button';
import { LayoutGrid, ScrollText, LogOut, Video, Globe, Map } from 'lucide-react';

import { motion } from 'framer-motion';

export function AdminNavbar() {
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = async () => {
    await authClient.signOut();
    router.push('/login');
  };

  const navItems = [
    { name: 'Grid Kamera', href: '/admin', icon: LayoutGrid },
    { name: 'Peta CCTV', href: '/admin/map', icon: Map },
    { name: 'Log Status', href: '/admin/logs', icon: ScrollText },
    { name: 'Dasbor Publik', href: '/', icon: Globe },
  ];

  return (
    <motion.nav 
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="sticky top-0 z-50 w-full border-b border-zinc-800 bg-zinc-950/80 backdrop-blur supports-[backdrop-filter]:bg-zinc-950/60"
    >
      <div className="container mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <motion.div 
            whileHover={{ scale: 1.1, rotate: 5 }}
            className="bg-blue-600 p-1.5 rounded-md"
          >
            <Video className="w-5 h-5 text-white" />
          </motion.div>
          <span className="font-bold text-lg text-white">Kominfo CCTV</span>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <NextLink key={item.href} href={item.href}>
                  <Button
                    variant={isActive ? 'secondary' : 'ghost'}
                    size="sm"
                    className={`flex items-center space-x-2 transition-all hover:scale-105 ${isActive ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white'}`}
                  >
                    <item.icon className="w-4 h-4" />
                    <span>{item.name}</span>
                  </Button>
                </NextLink>
              );
            })}
          </div>
          <Button variant="destructive" size="sm" onClick={handleLogout} className="flex items-center space-x-2 transition-all hover:scale-105">
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </Button>
        </div>
      </div>
    </motion.nav>
  );
}
