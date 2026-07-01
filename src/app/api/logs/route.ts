import { NextResponse } from 'next/server';
import { db } from '@/db';
import { statusLogs, cameras } from '@/db/schema';
import { auth } from '@/lib/auth';
import { headers } from 'next/headers';
import { desc, eq, and, gte, lte } from 'drizzle-orm';

export async function GET(request: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers()
    });

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const cameraId = searchParams.get('cameraId');
    const status = searchParams.get('status');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    const conditions = [];

    if (cameraId) {
      conditions.push(eq(statusLogs.cameraId, parseInt(cameraId)));
    }
    if (status && status !== 'all') {
      conditions.push(eq(statusLogs.status, status as 'online' | 'offline' | 'error'));
    }
    if (startDate) {
      conditions.push(gte(statusLogs.createdAt, new Date(startDate)));
    }
    if (endDate) {
      // Add one day to include the end date fully if it's just a date string
      const end = new Date(endDate);
      end.setDate(end.getDate() + 1);
      conditions.push(lte(statusLogs.createdAt, end));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const logs = await db
      .select({
        id: statusLogs.id,
        cameraId: statusLogs.cameraId,
        cameraName: cameras.nama,
        status: statusLogs.status,
        keterangan: statusLogs.keterangan,
        createdAt: statusLogs.createdAt
      })
      .from(statusLogs)
      .leftJoin(cameras, eq(statusLogs.cameraId, cameras.id))
      .where(whereClause)
      .orderBy(desc(statusLogs.createdAt));

    return NextResponse.json(logs);
  } catch (error) {
    console.error('Error fetching logs:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
