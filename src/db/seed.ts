import { db } from './index';
import { cameras, users, statusLogs } from './schema';
import { auth } from '@/lib/auth';

async function seed() {
  console.log('Seeding database...');
  
  try {
    // We will just use the auth library to sign up the initial user so it handles password hashing
    // But since this is a simple script, let's create a user directly for simplicity if we can't invoke auth easily.
    // Wait, Better Auth might need to run in a context where fetch is available, etc.
    // Instead, let's just insert mock cameras. We will provide a simple signup page or handle it via a script.
    
    // Insert mock cameras
    await db.insert(cameras).values([
      {
        nama: 'Kamera Depan Kantor',
        lokasi: 'Gerbang Utama',
        urlHls: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
        status: 'online',
        updatedAt: new Date()
      },
      {
        nama: 'Kamera Parkiran',
        lokasi: 'Area Parkir Timur',
        urlHls: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
        status: 'online',
        updatedAt: new Date()
      },
      {
        nama: 'Kamera Lobi',
        lokasi: 'Lobi Utama',
        urlHls: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
        status: 'offline',
        updatedAt: new Date()
      }
    ]);
    
    console.log('Database seeded successfully.');
  } catch (error) {
    console.error('Error seeding database:', error);
  }
}

seed();
