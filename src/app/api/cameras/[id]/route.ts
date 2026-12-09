import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { cameras, statusLogs } from '@/db/schema';
import { auth } from '@/lib/auth';
import type { CameraStatus } from '@/lib/stream-check';

const statuses: CameraStatus[] = ['online', 'offline', 'error'];

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { status } = await request.json().catch(() => ({}));
    if (!statuses.includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    const cameraId = Number((await params).id);
    if (!Number.isInteger(cameraId)) {
      return NextResponse.json({ error: 'Invalid camera ID' }, { status: 400 });
    }

    const updated = db.transaction((tx) => {
      const rows = tx.update(cameras)
        .set({ status, updatedAt: new Date() })
        .where(eq(cameras.id, cameraId))
        .returning({ id: cameras.id })
        .all();
      if (rows.length === 0) return false;
      tx.insert(statusLogs).values({
        cameraId,
        status,
        keterangan: `Status diubah secara manual menjadi ${status} oleh ${session.user.name}`,
      }).run();
      return true;
    });

    if (!updated) {
      return NextResponse.json({ error: 'Camera not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, status });
  } catch (error) {
    console.error('Error updating camera status:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
