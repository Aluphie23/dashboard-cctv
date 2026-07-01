import { NextResponse } from 'next/server';
import { db } from '@/db';
import { cameras, statusLogs } from '@/db/schema';
import { eq } from 'drizzle-orm';

// Mock function to simulate a camera check
export async function POST() {
  try {
    const allCameras = await db.select().from(cameras);
    
    for (const camera of allCameras) {
      // For simulation, 10% chance of status changing
      if (Math.random() < 0.1) {
        const newStatus = camera.status === 'online' ? (Math.random() < 0.5 ? 'offline' : 'error') : 'online';
        
        await db.update(cameras)
          .set({ status: newStatus as any, updatedAt: new Date() })
          .where(eq(cameras.id, camera.id));
          
        await db.insert(statusLogs).values({
          cameraId: camera.id,
          status: newStatus as any,
          keterangan: `Status changed to ${newStatus} (Simulated)`,
        });
      } else {
        // Just update the timestamp
        await db.update(cameras)
          .set({ updatedAt: new Date() })
          .where(eq(cameras.id, camera.id));
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error checking camera status:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
