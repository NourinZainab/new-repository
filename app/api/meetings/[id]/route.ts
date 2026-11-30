import { NextRequest } from 'next/server';
import { sql } from '@/lib/db';
import { getUserFromRequest, unauthorized } from '@/lib/auth';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const user = getUserFromRequest(request);
  if (!user) {
    return unauthorized();
  }

  try {
    const result = await sql`
      SELECT m.*, u.username, u.full_name, u.avatar_color as creator_avatar
      FROM meetings m
      JOIN users u ON m.created_by = u.id
      WHERE m.id = ${params.id}
    `;

    if (result.length === 0) {
      return Response.json({ error: 'Meeting not found' }, { status: 404 });
    }

    return Response.json(result[0]);
  } catch (error) {
    console.error('Get meeting error:', error);
    return Response.json({ error: 'Failed to fetch meeting' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const user = getUserFromRequest(request);
  if (!user) {
    return unauthorized();
  }

  try {
    const { title, description, start_time, end_time } = await request.json();

    await sql`
      UPDATE meetings
      SET title = ${title}, description = ${description},
          start_time = ${start_time}, end_time = ${end_time}
      WHERE id = ${params.id}
    `;

    const result = await sql`
      SELECT m.*, u.username, u.full_name, u.avatar_color as creator_avatar
      FROM meetings m
      JOIN users u ON m.created_by = u.id
      WHERE m.id = ${params.id}
    `;

    if (result.length === 0) {
      return Response.json({ error: 'Meeting not found' }, { status: 404 });
    }

    return Response.json(result[0]);
  } catch (error) {
    console.error('Update meeting error:', error);
    return Response.json({ error: 'Failed to update meeting' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const user = getUserFromRequest(request);
  if (!user) {
    return unauthorized();
  }

  try {
    await sql`DELETE FROM meetings WHERE id = ${params.id}`;
    return Response.json({ message: 'Meeting deleted successfully' });
  } catch (error) {
    console.error('Delete meeting error:', error);
    return Response.json({ error: 'Failed to delete meeting' }, { status: 500 });
  }
}
