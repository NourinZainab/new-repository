import { NextRequest } from 'next/server';
import { initDB } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    await initDB();
    return Response.json({ message: 'Database initialized successfully' });
  } catch (error: any) {
    console.error('Database initialization error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
