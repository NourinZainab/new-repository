import { NextRequest } from 'next/server';
import { query } from '@/lib/db';
import { getUserFromRequest, unauthorized } from '@/lib/auth';

export async function GET(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user) {
    return unauthorized();
  }

  try {
    const result = await query(
      `SELECT id, username, email, full_name, avatar_color
       FROM users
       WHERE id = $1`,
      [user.id]
    );

    if (result.length === 0) {
      return Response.json({ error: 'User not found' }, { status: 404 });
    }

    return Response.json(result[0]);
  } catch (error) {
    console.error('Get user error:', error);
    return Response.json({ error: 'Server error' }, { status: 500 });
  }
}
