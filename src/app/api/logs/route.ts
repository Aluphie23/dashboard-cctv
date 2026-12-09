import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { desc, eq, and, gte, lt } from 'drizzle-orm';
import { db } from '@/db';
import { statusLogs, cameras } from '@/db/schema';
import { auth } from '@/lib/auth';

// shortcut: newest 500 rows only, no paging; add page/offset params when the log outgrows that.
const MAX_LOGS = 500;

export async function GET(request: Request) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const cameraId = searchParams.get('cameraId');
    const status = searchParams.get('status');
    // from/to are ISO instants: the browser turns the chosen day into its own local midnight-to-midnight.
    const from = searchParams.get('from');
    const to = searchParams.get('to');

    const conditions = [];
    if (cameraId) {
      conditions.push(eq(statusLogs.cameraId, Number(cameraId)));
    }
    if (status === 'online' || status === 'offline' || status === 'error') {
      conditions.push(eq(statusLogs.status, status));
    }
    for (const [value, op] of [[from, gte], [to, lt]] as const) {
      if (!value) continue;
      const date = new Date(value);
      if (isNaN(date.getTime())) {
        return NextResponse.json({ error: 'Invalid date' }, { status: 400 });
      }
      conditions.push(op(statusLogs.createdAt, date));
    }

    const logs = await db
      .select({
        id: statusLogs.id,
        cameraId: statusLogs.cameraId,
        cameraName: cameras.nama,
        status: statusLogs.status,
        keterangan: statusLogs.keterangan,
        createdAt: statusLogs.createdAt,
      })
      .from(statusLogs)
      .leftJoin(cameras, eq(statusLogs.cameraId, cameras.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(statusLogs.createdAt), desc(statusLogs.id))
      .limit(MAX_LOGS);

    return NextResponse.json(logs);
  } catch (error) {
    console.error('Error fetching logs:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
