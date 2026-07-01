import { NextResponse } from 'next/server';
import { db } from '@/db';
import { cameras } from '@/db/schema';
import { auth } from '@/lib/auth';
import { headers } from 'next/headers';

export async function GET(request: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers()
    });

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const allCameras = await db.select().from(cameras);
    return NextResponse.json(allCameras);
  } catch (error) {
    console.error('Error fetching cameras:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
