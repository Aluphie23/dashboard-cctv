import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { cameras, statusLogs } from '@/db/schema';
import { checkStream } from '@/lib/stream-check';

const reasons = {
  online: 'Stream dapat diakses',
  offline: 'Stream tidak merespons',
  error: 'Stream merespons tetapi bukan playlist HLS yang valid',
};

// Checks every camera's HLS URL, saves the result and logs only the cameras whose status changed.
export async function checkAllCameras() {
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
  return { checked: results.length, changed };
}
