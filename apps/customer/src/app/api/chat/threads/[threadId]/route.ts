import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { db } from '@repo/database';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ threadId: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Nicht autorisiert' },
        { status: 401 }
      );
    }

    const { threadId } = await params;

    const thread = await db.chatThread.findFirst({
      where: {
        id: threadId,
        userId: session.user.id,
      },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!thread) {
      return NextResponse.json(
        { error: 'Thread nicht gefunden' },
        { status: 404 }
      );
    }

    return NextResponse.json({ thread });
  } catch (error) {
    console.error('Thread GET error:', error);
    return NextResponse.json(
      { error: 'Interner Serverfehler' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ threadId: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Nicht autorisiert' },
        { status: 401 }
      );
    }

    const { threadId } = await params;

    const thread = await db.chatThread.findFirst({
      where: {
        id: threadId,
        userId: session.user.id,
      },
    });

    if (!thread) {
      return NextResponse.json(
        { error: 'Thread nicht gefunden' },
        { status: 404 }
      );
    }

    await db.chatThread.delete({
      where: { id: threadId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Thread DELETE error:', error);
    return NextResponse.json(
      { error: 'Interner Serverfehler' },
      { status: 500 }
    );
  }
}
