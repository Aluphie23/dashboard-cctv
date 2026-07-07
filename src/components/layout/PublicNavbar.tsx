'use client';

import NextLink from 'next/link';

import { buttonVariants } from '@/components/ui/button';
import { LogIn, Video, Map } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { motion } from 'framer-motion';

export function PublicNavbar() {
  return (
    <motion.nav 
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60"
    >
      <div className="container mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <motion.div 
            whileHover={{ scale: 1.1, rotate: 5 }}
            className="bg-primary p-1.5 rounded-md"
          >
            <Video className="w-5 h-5 text-primary-foreground" />
          </motion.div>
          <span className="font-bold text-lg text-foreground">Kominfo CCTV Publik</span>
        </div>
        
        <div className="flex items-center space-x-4">
          <NextLink 
            href="/map" 
            className={buttonVariants({ variant: 'ghost', size: 'sm', className: "flex items-center space-x-2 text-foreground hover:bg-muted cursor-pointer transition-all hover:scale-105" })}
          >
            <Map className="w-4 h-4" />
            <span className="hidden sm:inline">Peta Lokasi</span>
          </NextLink>
          <ThemeToggle />
          <NextLink 
            href="/login" 
            className={buttonVariants({ variant: 'outline', size: 'sm', className: "flex items-center space-x-2 cursor-pointer transition-all hover:scale-105" })}
          >
            <LogIn className="w-4 h-4" />
            <span className="hidden sm:inline">Login Admin</span>
          </NextLink>
        </div>
      </div>
    </motion.nav>
  );
}
