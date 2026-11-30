import { NextRequest } from 'next/server';
import { sql } from '@/lib/db';
import { getUserFromRequest, unauthorized, forbidden } from '@/lib/auth';

export async function PUT(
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

    // Check ownership
    const noteCheck = await sql`
      SELECT user_id FROM notes WHERE id = ${id}
    `;

    if (noteCheck.length === 0) {
      return Response.json({ error: 'Note not found' }, { status: 404 });
    }

    if (noteCheck[0].user_id !== user.id) {
      return forbidden();
    }

    await sql`
      UPDATE notes SET content = ${content} WHERE id = ${id}
    `;

    const result = await sql`
      SELECT n.*, u.username, u.full_name, u.avatar_color
      FROM notes n
      JOIN users u ON n.user_id = u.id
      WHERE n.id = ${id}
    `;

    return Response.json(result[0]);
  } catch (error) {
    console.error('Update note error:', error);
    return Response.json({ error: 'Failed to update note' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = getUserFromRequest(request);
  if (!user) {
    return unauthorized();
  }

  const { id } = await params;

  try {
    // Check ownership
    const noteCheck = await sql`
      SELECT user_id FROM notes WHERE id = ${id}
    `;

    if (noteCheck.length === 0) {
      return Response.json({ error: 'Note not found' }, { status: 404 });
    }

    if (noteCheck[0].user_id !== user.id) {
      return forbidden();
    }

    await sql`DELETE FROM notes WHERE id = ${id}`;
    return Response.json({ message: 'Note deleted successfully' });
  } catch (error) {
    console.error('Delete note error:', error);
    return Response.json({ error: 'Failed to delete note' }, { status: 500 });
  }
}
