import { NextRequest } from 'next/server';
import { query } from '@/lib/db';
import { getUserFromRequest, unauthorized } from '@/lib/auth';

export async function GET(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user) {
    return unauthorized();
  }

  try {
    const { searchParams } = new URL(request.url);
    const start = searchParams.get('start');
    const end = searchParams.get('end');

    let meetings;
    if (start && end) {
      meetings = await query(
        `SELECT m.*, u.username, u.full_name, u.avatar_color as creator_avatar
         FROM meetings m
         JOIN users u ON m.created_by = u.id
         WHERE m.start_time >= $1 AND m.end_time <= $2
         ORDER BY m.start_time ASC`,
        [start, end]
      );
    } else {
      meetings = await query(
        `SELECT m.*, u.username, u.full_name, u.avatar_color as creator_avatar
         FROM meetings m
         JOIN users u ON m.created_by = u.id
         ORDER BY m.start_time ASC`
      );
    }

    return Response.json(meetings);
  } catch (error) {
    console.error('Get meetings error:', error);
    return Response.json({ error: 'Failed to fetch meetings' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user) {
    return unauthorized();
  }

  try {
    const { title, description, start_time, end_time } = await request.json();

    if (!title || !start_time || !end_time) {
      return Response.json(
        { error: 'Title, start time, and end time are required' },
        { status: 400 }
      );
    }

    const result = await query(
      `INSERT INTO meetings (title, description, start_time, end_time, created_by)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [title, description, start_time, end_time, user.id]
    );

    const meeting = result[0];

    const fullMeeting = await query(
      `SELECT m.*, u.username, u.full_name, u.avatar_color as creator_avatar
       FROM meetings m
       JOIN users u ON m.created_by = u.id
       WHERE m.id = $1`,
      [meeting.id]
    );

    return Response.json(fullMeeting[0], { status: 201 });
  } catch (error) {
    console.error('Create meeting error:', error);
    return Response.json({ error: 'Failed to create meeting' }, { status: 500 });
  }
}
