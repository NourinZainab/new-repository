import { NextRequest } from 'next/server';
import { query } from '@/lib/db';
import { getUserFromRequest, unauthorized } from '@/lib/auth';

export async function GET(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user) {
    return unauthorized();
  }

  try {
    const users = await query('SELECT id, username, full_name, avatar_color FROM users');
    return Response.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    return Response.json({ error: 'Failed to fetch users' }, { status: 500 });
  }
}
