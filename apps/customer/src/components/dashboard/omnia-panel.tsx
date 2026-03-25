"use client"

import * as React from "react"
import ReactMarkdown from "react-markdown"
import { Send, Sparkles, Bot, User, Plus, Loader2 } from "lucide-react"
import { Button } from "@repo/ui/button"
import { Input } from "@repo/ui/input"
import { cn } from "@repo/ui/lib/utils"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  createdAt: string
}

interface Thread {
  id: string
  title: string | null
  messages: Message[]
}

const WELCOME_MESSAGE = "Hallo! Ich bin OMNIA, Ihr intelligenter Assistent für alle Geschäftsbereiche. Wie kann ich Ihnen heute helfen?"

export function OmniaPanel() {
  const [thread, setThread] = React.useState<Thread | null>(null)
  const [input, setInput] = React.useState("")
  const [isTyping, setIsTyping] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(true)
  const messagesEndRef = React.useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  React.useEffect(() => {
    scrollToBottom()
  }, [thread?.messages])

  // Load or create thread on mount
  React.useEffect(() => {
    loadOrCreateThread()
  }, [])

  const loadOrCreateThread = async () => {
    setIsLoading(true)
    try {
      // Try to get existing threads
      const threadsRes = await fetch('/api/chat/threads')
      if (!threadsRes.ok) {
        const errorData = await threadsRes.json().catch(() => ({}))
        console.error('Threads fetch failed:', threadsRes.status, errorData)
        throw new Error(`Failed to fetch threads: ${threadsRes.status}`)
      }

      const { threads } = await threadsRes.json()

      if (threads && threads.length > 0) {
        // Load the most recent thread with all messages
        const threadRes = await fetch(`/api/chat/threads/${threads[0].id}`)
        if (threadRes.ok) {
          const { thread: loadedThread } = await threadRes.json()
          setThread(loadedThread)
          setIsLoading(false)
          return
        }
      }

      // No threads exist, create a new one
      await createNewThread()
    } catch (error) {
      console.error('Error loading thread:', error)
      // Create new thread as fallback
      await createNewThread()
    }
    setIsLoading(false)
  }

  const createNewThread = async () => {
    try {
      const res = await fetch('/api/chat/threads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      })

      if (res.ok) {
        const { thread: newThread } = await res.json()
        setThread(newThread)
      }
    } catch (error) {
      console.error('Error creating thread:', error)
    }
  }

  const handleNewChat = async () => {
    setIsLoading(true)
    await createNewThread()
    setIsLoading(false)
  }

  const handleSend = async () => {
    if (!input.trim() || !thread) return

    const userMessage: Message = {
      id: `temp-${Date.now()}`,
      role: "user",
      content: input,
      createdAt: new Date().toISOString(),
    }

    // Optimistically add user message
    setThread(prev => prev ? {
      ...prev,
      messages: [...prev.messages, userMessage]
    } : null)

    const messageText = input
    setInput("")
    setIsTyping(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: messageText,
          threadId: thread.id,
        }),
      })

      if (!response.ok) {
        throw new Error('Chat request failed')
      }

      const data = await response.json()

      const aiMessage: Message = {
        id: `temp-${Date.now() + 1}`,
        role: "assistant",
        content: data.response || "Entschuldigung, ich konnte Ihre Anfrage nicht verarbeiten.",
        createdAt: new Date().toISOString(),
      }

      setThread(prev => prev ? {
        ...prev,
        messages: [...prev.messages, aiMessage]
      } : null)
    } catch (error) {
      console.error('Chat error:', error)
      const errorMessage: Message = {
        id: `temp-${Date.now() + 1}`,
        role: "assistant",
        content: "Entschuldigung, es ist ein Fehler aufgetreten. Bitte versuchen Sie es erneut.",
        createdAt: new Date().toISOString(),
      }
      setThread(prev => prev ? {
        ...prev,
        messages: [...prev.messages, errorMessage]
      } : null)
    } finally {
      setIsTyping(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const messages = thread?.messages || []

  return (
    <div className="flex flex-col h-full bg-card rounded-2xl border border-border overflow-hidden animate-slide-in-left">
      {/* Header */}
      <div className="p-5 border-b border-border bg-gradient-to-r from-card to-secondary/30">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* OMNIA Avatar with glow effect */}
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-[var(--color-omnia)] blur-xl opacity-50 animate-omnia-pulse" />
              <div className="relative w-14 h-14 rounded-full bg-gradient-to-br from-[var(--color-omnia)] to-[#0077a3] flex items-center justify-center shadow-lg">
                <Sparkles className="w-7 h-7 text-white" />
              </div>
              {/* Animated ring */}
              <div className="absolute inset-0 rounded-full border-2 border-[var(--color-omnia)] animate-omnia-ring" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
                OMNIA
                <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--color-omnia)]/20 text-[var(--color-omnia)] font-medium">
                  AI
                </span>
              </h2>
              <p className="text-sm text-muted-foreground">
                Ihr intelligenter Business-Assistent
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleNewChat}
            disabled={isLoading}
            className="text-muted-foreground hover:text-foreground"
            title="Neuer Chat"
          >
            <Plus className="w-4 h-4 mr-1" />
            Neu
          </Button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="w-8 h-8 animate-spin text-[var(--color-omnia)]" />
          </div>
        ) : (
          <>
            {/* Welcome message if no messages */}
            {messages.length === 0 && (
              <div className="flex gap-3 animate-fade-in">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[var(--color-omnia)] to-[#0077a3] flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div className="max-w-[85%] rounded-2xl rounded-tl-sm px-4 py-3 text-sm bg-secondary/50">
                  <div className="omnia-markdown">
                    <ReactMarkdown>{WELCOME_MESSAGE}</ReactMarkdown>
                  </div>
                </div>
              </div>
            )}

            {messages.map((message, index) => (
              <div
                key={message.id}
                className={cn(
                  "flex gap-3 animate-fade-in",
                  message.role === "user" ? "flex-row-reverse" : ""
                )}
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                {/* Avatar */}
                <div
                  className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                    message.role === "assistant"
                      ? "bg-gradient-to-br from-[var(--color-omnia)] to-[#0077a3]"
                      : "bg-secondary"
                  )}
                >
                  {message.role === "assistant" ? (
                    <Bot className="w-4 h-4 text-white" />
                  ) : (
                    <User className="w-4 h-4 text-muted-foreground" />
                  )}
                </div>

                {/* Message bubble */}
                <div
                  className={cn(
                    "max-w-[85%] rounded-2xl px-4 py-3 text-sm",
                    message.role === "assistant"
                      ? "bg-secondary/50 rounded-tl-sm"
                      : "bg-[var(--color-omnia)] text-white rounded-tr-sm"
                  )}
                >
                  {message.role === "assistant" ? (
                    <div className="omnia-markdown">
                      <ReactMarkdown>{message.content}</ReactMarkdown>
                    </div>
                  ) : (
                    message.content
                  )}
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {isTyping && (
              <div className="flex gap-3 animate-fade-in">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[var(--color-omnia)] to-[#0077a3] flex items-center justify-center">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div className="bg-secondary/50 rounded-2xl rounded-tl-sm px-4 py-3">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Quick Actions */}
      <div className="px-4 py-2 border-t border-border/50">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
          {QUICK_ACTIONS.map((action) => (
            <button
              key={action}
              onClick={() => setInput(action)}
              disabled={isLoading}
              className="shrink-0 px-3 py-1.5 text-xs rounded-full border border-border bg-secondary/30 hover:bg-secondary/60 hover:border-[var(--color-omnia)]/50 transition-all duration-200 disabled:opacity-50"
            >
              {action}
            </button>
          ))}
        </div>
      </div>

      {/* Input */}
      <div className="p-4 border-t border-border bg-card">
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Fragen Sie OMNIA..."
            disabled={isLoading || !thread}
            className="flex-1 bg-secondary/50 border-border focus:border-[var(--color-omnia)] transition-colors"
          />
          <Button
            onClick={handleSend}
            disabled={!input.trim() || isLoading || !thread}
            className="bg-[var(--color-omnia)] hover:bg-[var(--color-omnia)]/90 text-white px-4"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}

const QUICK_ACTIONS = [
  "Neues Projekt starten",
  "Angebote vergleichen",
  "Status meiner Aufträge",
  "Kontakt aufnehmen",
]
