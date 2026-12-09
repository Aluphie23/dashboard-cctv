import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { cameras, statusLogs } from '@/db/schema';
import { auth } from '@/lib/auth';
import { checkStream } from '@/lib/stream-check';

const reasons = {
  online: 'Stream dapat diakses',
  offline: 'Stream tidak merespons',
  error: 'Stream merespons tetapi bukan playlist HLS yang valid',
};

// Checks every camera's HLS URL and logs only the cameras whose status changed.
export async function POST() {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const allCameras = await db.select().from(cameras);
    const results = await Promise.all(
      allCameras.map(async (camera) => ({ camera, status: await checkStream(camera.urlHls) })),
    );

    const now = new Date();
    db.transaction((tx) => {
      for (const { camera, status } of results) {
        tx.update(cameras).set({ status, updatedAt: now }).where(eq(cameras.id, camera.id)).run();
        if (status !== camera.status) {
          tx.insert(statusLogs).values({
            cameraId: camera.id,
            status,
            keterangan: `Pengecekan otomatis: ${reasons[status]}`,
          }).run();
        }
      }
    });

    const changed = results.filter(({ camera, status }) => status !== camera.status).length;
    return NextResponse.json({ checked: results.length, changed });
  } catch (error) {
    console.error('Error checking camera status:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
