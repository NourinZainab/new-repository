import { NextRequest } from 'next/server';
import { query } from '@/lib/db';
import { getUserFromRequest, unauthorized } from '@/lib/auth';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = getUserFromRequest(request);
  if (!user) {
    return unauthorized();
  }

  const { id } = await params;

  try {
    const notes = await query(
      `SELECT n.*, u.username, u.full_name, u.avatar_color
       FROM notes n
       JOIN users u ON n.user_id = u.id
       WHERE n.meeting_id = $1
       ORDER BY n.created_at ASC`,
      [id]
    );

    return Response.json(notes);
  } catch (error) {
    console.error('Get notes error:', error);
    return Response.json({ error: 'Failed to fetch notes' }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = getUserFromRequest(request);
  if (!user) {
    return unauthorized();
  }

  const { id } = await params;

  try {
    const { content } = await request.json();

    if (!content || !content.trim()) {
      return Response.json(
        { error: 'Note content is required' },
        { status: 400 }
      );
    }

    const result = await query(
      `INSERT INTO notes (meeting_id, user_id, content)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [id, user.id, content]
    );

    const note = result[0];

    const fullNote = await query(
      `SELECT n.*, u.username, u.full_name, u.avatar_color
       FROM notes n
       JOIN users u ON n.user_id = u.id
       WHERE n.id = $1`,
      [note.id]
    );

    return Response.json(fullNote[0], { status: 201 });
  } catch (error) {
    console.error('Create note error:', error);
    return Response.json({ error: 'Failed to create note' }, { status: 500 });
  }
}
