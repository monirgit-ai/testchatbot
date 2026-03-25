import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { db } from '@repo/database';

const CHATBOT_URL = process.env.CHATBOT_URL || 'http://localhost:4111';

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Nicht autorisiert' },
        { status: 401 }
      );
    }

    const { message, threadId } = await request.json();

    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { error: 'Nachricht ist erforderlich' },
        { status: 400 }
      );
    }

    if (!threadId) {
      return NextResponse.json(
        { error: 'ThreadId ist erforderlich' },
        { status: 400 }
      );
    }

    // Verify thread belongs to user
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

    // Save user message to DB
    await db.chatMessage.create({
      data: {
        threadId,
        role: 'user',
        content: message,
      },
    });

    // Update thread title from first message if not set
    if (!thread.title) {
      const title = message.length > 50 ? message.substring(0, 50) + '...' : message;
      await db.chatThread.update({
        where: { id: threadId },
        data: { title },
      });
    }

    // Call Mastra chatbot service
    const response = await fetch(`${CHATBOT_URL}/api/agents/omniaAgent/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [
          {
            role: 'user',
            content: message,
          },
        ],
        threadId,
        resourceId: session.user.id,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Chatbot service error:', errorText);
      return NextResponse.json(
        { error: 'Chatbot-Service nicht erreichbar' },
        { status: 502 }
      );
    }

    const data = await response.json();
    const assistantMessage = data.text || data.content || data.message || '';

    // Save assistant message to DB
    await db.chatMessage.create({
      data: {
        threadId,
        role: 'assistant',
        content: assistantMessage,
      },
    });

    // Update thread timestamp
    await db.chatThread.update({
      where: { id: threadId },
      data: { updatedAt: new Date() },
    });

    return NextResponse.json({
      response: assistantMessage,
      threadId,
    });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: 'Interner Serverfehler' },
      { status: 500 }
    );
  }
}
