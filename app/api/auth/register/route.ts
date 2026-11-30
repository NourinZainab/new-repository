import { NextRequest } from 'next/server';
import bcrypt from 'bcryptjs';
import { query } from '@/lib/db';
import { signToken } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const { username, email, password, full_name } = await request.json();

    if (!username || !email || !password || !full_name) {
      return Response.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    console.log('Registration attempt:', { username, email, full_name });

    const hashedPassword = await bcrypt.hash(password, 10);
    const avatarColors = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4'];
    const avatarColor = avatarColors[Math.floor(Math.random() * avatarColors.length)];

    // Try to insert user
    const result = await query(
      `INSERT INTO users (username, email, password, full_name, avatar_color)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, username, email, full_name, avatar_color`,
      [username, email, hashedPassword, full_name, avatarColor]
    );

    console.log('User created:', result[0]);

    const user = result[0];
    const token = signToken({ id: user.id, email: user.email });

    return Response.json({ token, user });
  } catch (error: any) {
    console.error('Registration error:', error);
    
    if (error.message?.includes('unique') || error.code === '23505') {
      return Response.json(
        { error: 'Username or email already exists' },
        { status: 400 }
      );
    }
    
    if (error.code === '42P01') {
      return Response.json(
        { error: 'Database tables not initialized. Please contact administrator.' },
        { status: 500 }
      );
    }
    
    return Response.json(
      { error: `Registration failed: ${error.message}` },
      { status: 500 }
    );
  }
}
