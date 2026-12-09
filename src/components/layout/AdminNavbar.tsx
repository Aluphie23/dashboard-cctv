'use client';

import NextLink from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { LayoutGrid, ScrollText, LogOut, Video, Globe, Map } from 'lucide-react';
import { authClient } from '@/lib/auth-client';
import { Button, buttonVariants } from '@/components/ui/button';
import { ThemeToggle } from '@/components/ThemeToggle';

const navItems = [
  { name: 'Grid Kamera', href: '/admin', icon: LayoutGrid },
  { name: 'Peta CCTV', href: '/admin/map', icon: Map },
  { name: 'Log Status', href: '/admin/logs', icon: ScrollText },
  { name: 'Dasbor Publik', href: '/', icon: Globe },
];

export function AdminNavbar() {
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = async () => {
    await authClient.signOut();
    router.push('/login');
    router.refresh();
  };

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60"
    >
      <div className="container mx-auto px-4 h-14 flex items-center justify-between gap-2">
        <div className="flex items-center space-x-2">
          <div className="bg-primary p-1.5 rounded-md">
            <Video className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="font-bold text-lg hidden sm:inline">Kominfo CCTV</span>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <NextLink
                key={item.href}
                href={item.href}
                aria-label={item.name}
                aria-current={isActive ? 'page' : undefined}
                className={buttonVariants({
                  variant: isActive ? 'secondary' : 'ghost',
                  size: 'sm',
                  className: `flex items-center gap-2 ${isActive ? '' : 'text-muted-foreground hover:text-foreground'}`,
                })}
              >
                <item.icon className="w-4 h-4" />
                <span className="hidden lg:inline">{item.name}</span>
              </NextLink>
            );
          })}
          <ThemeToggle />
          <Button variant="destructive" size="sm" onClick={handleLogout} className="flex items-center gap-2">
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </Button>
        </div>
      </div>
    </motion.nav>
  );
}
