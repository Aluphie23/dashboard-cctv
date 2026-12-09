import { NextResponse } from 'next/server';
import { db } from '@/db';
import { cameras } from '@/db/schema';

// Public on purpose: the public dashboard and map need the list and stream URLs.
export async function GET() {
  try {
    const allCameras = await db.select().from(cameras);
    return NextResponse.json(allCameras);
  } catch (error) {
    console.error('Error fetching cameras:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
