import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { db } from '@repo/database';

export async function GET() {
  try {
    const session = await auth();

    console.log('Threads GET - Session:', session?.user?.id ? 'authenticated' : 'not authenticated');

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Nicht autorisiert' },
        { status: 401 }
      );
    }

    const threads = await db.chatThread.findMany({
      where: { userId: session.user.id },
      orderBy: { updatedAt: 'desc' },
      include: {
        messages: {
          take: 1,
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    console.log('Threads GET - Found:', threads.length, 'threads');

    return NextResponse.json({ threads });
  } catch (error) {
    console.error('Threads GET error:', error);
    return NextResponse.json(
      { error: 'Interner Serverfehler', details: String(error) },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Nicht autorisiert' },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const title = body.title || null;

    const thread = await db.chatThread.create({
      data: {
        userId: session.user.id,
        title,
      },
      include: {
        messages: true,
      },
    });

    return NextResponse.json({ thread });
  } catch (error) {
    console.error('Threads POST error:', error);
    return NextResponse.json(
      { error: 'Interner Serverfehler' },
      { status: 500 }
    );
  }
}
