import { db } from './index';
import { cameras, statusLogs } from './schema';

// Replaces all cameras and logs with demo data.
async function seed() {
  console.log('Seeding database...');
  try {
    await db.delete(statusLogs);
    await db.delete(cameras);

    const demoStream = 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8';
    await db.insert(cameras).values([
      { nama: 'Kamera Depan Kantor', lokasi: 'Gerbang Utama', urlHls: demoStream, status: 'online', latitude: -3.9984, longitude: 122.5129, updatedAt: new Date() },
      { nama: 'Kamera Parkiran', lokasi: 'Area Parkir Timur', urlHls: demoStream, status: 'online', latitude: -3.9995, longitude: 122.5150, updatedAt: new Date() },
      { nama: 'Kamera Lobi', lokasi: 'Lobi Utama', urlHls: demoStream, status: 'offline', latitude: -3.9970, longitude: 122.5100, updatedAt: new Date() },
    ]);

    console.log('Database seeded successfully.');
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seed();
