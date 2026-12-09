import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { auth } from '@/lib/auth';
import { checkAllCameras } from '@/lib/check-all-cameras';

export async function POST() {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json(await checkAllCameras());
  } catch (error) {
    console.error('Error checking camera status:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
