import { NextResponse } from 'next/server';
import { db } from '@/db';
import { cameras, statusLogs } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { auth } from '@/lib/auth';
import { headers } from 'next/headers';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers()
    });

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { status } = body;

    if (!status || !['online', 'offline', 'error'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    // Await params if it's considered a Promise in Next 15+ dynamic route segments
    const resolvedParams = await params;
    const cameraId = parseInt(resolvedParams.id);

    if (isNaN(cameraId)) {
      return NextResponse.json({ error: 'Invalid camera ID' }, { status: 400 });
    }

    // Update camera status
    await db.update(cameras)
      .set({ status: status as any, updatedAt: new Date() })
      .where(eq(cameras.id, cameraId));

    // Insert log
    await db.insert(statusLogs).values({
      cameraId,
      status: status as any,
      keterangan: `Status diubah secara manual menjadi ${status} oleh petugas`,
    });

    return NextResponse.json({ success: true, status });
  } catch (error) {
    console.error('Error updating camera status:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
