'use client'

import { useState, useEffect, useRef, useCallback, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import useSWR from 'swr'
import { format } from 'date-fns'
import { MessageCircle, Send, Loader2, ArrowLeft, WifiOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Skeleton } from '@/components/ui/skeleton'
import { Empty, EmptyIcon, EmptyTitle, EmptyDescription } from '@/components/ui/empty'
import { api } from '@/lib/api'
import { useAuth } from '@/lib/auth-context'
import type { Conversation, ChatMessage } from '@/lib/types'
import { toast } from 'sonner'

function ChatPageContent() {
  const searchParams = useSearchParams()
  const initialUserId = searchParams.get('user')
  const { user } = useAuth()
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [isLoadingMessages, setIsLoadingMessages] = useState(false)
  const [wsConnected, setWsConnected] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const wsRef = useRef<WebSocket | null>(null)
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const {
    data: conversations,
    isLoading: isLoadingConversations,
    mutate: mutateConversations,
  } = useSWR<Conversation[]>(
    user ? 'conversations' : null,
    () => api.getConversations(),
    { onError: () => { /* silently fail — endpoint may not exist */ } }
  )

  // Start conversation with user from URL param
  useEffect(() => {
    if (initialUserId && conversations && !selectedConversation) {
      const existing = conversations.find((c) =>
        c.participant_ids.includes(initialUserId)
      )
      if (existing) {
        setSelectedConversation(existing)
        return
      }
      const startNew = async () => {
        try {
          const conversation = await api.startConversation(initialUserId)
          setSelectedConversation(conversation)
          mutateConversations()
        } catch (err) {
          console.error('Failed to start conversation:', err)
        }
      }
      startNew()
    }
  }, [initialUserId, conversations, selectedConversation, mutateConversations])

  // Load messages when conversation is selected
  useEffect(() => {
    if (!selectedConversation) return
    const load = async () => {
      setIsLoadingMessages(true)
      try {
        const msgs = await api.getMessages(selectedConversation.id)
        setMessages(msgs)
      } catch {
        toast.error('Failed to load messages')
      } finally {
        setIsLoadingMessages(false)
      }
    }
    load()
  }, [selectedConversation])

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // WebSocket — only connect when we have a token
  const connectWebSocket = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return
    let wsUrl: string
    try {
      wsUrl = api.getWebSocketUrl()
    } catch {
      return // no token yet
    }

    const ws = new WebSocket(wsUrl)

    ws.onopen = () => {
      setWsConnected(true)
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current)
        reconnectTimeoutRef.current = null
      }
    }

    ws.onmessage = (event) => {
      try {
        const raw = JSON.parse(event.data as string)
        // Handle both wrapped { type, data } and flat message objects
        const message: ChatMessage = raw.data ?? raw
        if (!message.id || !message.content) return
        setMessages((prev) => {
          // deduplicate by id
          if (prev.some((m) => m.id === message.id)) return prev
          return [...prev, message]
        })
        mutateConversations()
      } catch {
        // ignore malformed frames
      }
    }

    ws.onerror = () => {
      setWsConnected(false)
    }

    ws.onclose = () => {
      setWsConnected(false)
      wsRef.current = null
      // Reconnect after 3 s
      reconnectTimeoutRef.current = setTimeout(connectWebSocket, 3000)
    }

    wsRef.current = ws
  }, [mutateConversations])

  useEffect(() => {
    if (!user) return
    connectWebSocket()
    return () => {
      if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current)
      wsRef.current?.close()
    }
  }, [user, connectWebSocket])

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || !selectedConversation) return

    setIsSending(true)
    try {
      const message = await api.sendMessage(selectedConversation.id, newMessage.trim())
      setMessages((prev) =>
        prev.some((m) => m.id === message.id) ? prev : [...prev, message]
      )
      setNewMessage('')
      mutateConversations()
    } catch {
      toast.error('Failed to send message')
    } finally {
      setIsSending(false)
    }
  }

  const getOtherParticipant = useCallback(
    (conversation: Conversation) =>
      conversation.participants?.find((p) => p.id !== user?.id) ?? null,
    [user?.id]
  )

  const showConversationList = !selectedConversation

  return (
    <div className="flex h-[calc(100vh-8rem)] gap-4">
      {/* Conversations List */}
      <div
        className={`${showConversationList ? 'flex' : 'hidden'} md:flex w-full md:w-80 flex-shrink-0 flex-col`}
      >
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-xl font-bold">Messages</h1>
          {wsConnected && (
            <span className="flex items-center gap-1 text-xs text-green-600">
              <span className="h-2 w-2 rounded-full bg-green-500" />
              Live
            </span>
          )}
          {!wsConnected && (
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <WifiOff className="h-3 w-3" />
              Offline
            </span>
          )}
        </div>
        <Card className="flex-1 overflow-hidden">
          {isLoadingConversations ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-3 w-32" />
                  </div>
                </div>
              ))}
            </div>
          ) : conversations && conversations.length > 0 ? (
            <div className="divide-y overflow-y-auto h-full">
              {conversations.map((conversation) => {
                const otherUser = getOtherParticipant(conversation)
                return (
                  <button
                    key={conversation.id}
                    onClick={() => setSelectedConversation(conversation)}
                    className={`flex w-full items-center gap-3 p-4 text-left transition-colors hover:bg-muted/50 ${
                      selectedConversation?.id === conversation.id ? 'bg-muted' : ''
                    }`}
                  >
                    <Avatar>
                      <AvatarImage src={otherUser?.avatar_url} alt={otherUser?.name} />
                      <AvatarFallback>
                        {otherUser?.name?.charAt(0).toUpperCase() || '?'}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{otherUser?.name || 'Unknown'}</p>
                      {conversation.last_message && (
                        <p className="truncate text-sm text-muted-foreground">
                          {conversation.last_message.content}
                        </p>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          ) : (
            <div className="flex h-full items-center justify-center p-4">
              <Empty>
                <EmptyIcon>
                  <MessageCircle className="h-8 w-8" />
                </EmptyIcon>
                <EmptyTitle>No conversations yet</EmptyTitle>
                <EmptyDescription>
                  Start a conversation by messaging an item owner.
                </EmptyDescription>
              </Empty>
            </div>
          )}
        </Card>
      </div>

      {/* Chat Area */}
      <div className={`${!showConversationList ? 'flex' : 'hidden'} md:flex flex-1 flex-col`}>
        {selectedConversation ? (
          <>
            {/* Chat Header */}
            <div className="mb-4 flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                onClick={() => setSelectedConversation(null)}
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <Avatar>
                <AvatarImage
                  src={getOtherParticipant(selectedConversation)?.avatar_url}
                  alt={getOtherParticipant(selectedConversation)?.name}
                />
                <AvatarFallback>
                  {getOtherParticipant(selectedConversation)?.name?.charAt(0).toUpperCase() ||
                    '?'}
                </AvatarFallback>
              </Avatar>
              <p className="font-medium">
                {getOtherParticipant(selectedConversation)?.name || 'Unknown'}
              </p>
            </div>

            {/* Messages */}
            <Card className="flex-1 overflow-hidden">
              <div className="flex h-full flex-col">
                <div className="flex-1 overflow-y-auto p-4">
                  {isLoadingMessages ? (
                    <div className="space-y-4">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div
                          key={i}
                          className={`flex ${i % 2 === 0 ? 'justify-start' : 'justify-end'}`}
                        >
                          <Skeleton className="h-12 w-48 rounded-lg" />
                        </div>
                      ))}
                    </div>
                  ) : messages.length > 0 ? (
                    <div className="space-y-4">
                      {messages.map((message) => {
                        const isOwn = message.sender_id === user?.id
                        return (
                          <div
                            key={message.id}
                            className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                          >
                            <div
                              className={`max-w-[75%] rounded-lg px-4 py-2 ${
                                isOwn
                                  ? 'bg-primary text-primary-foreground'
                                  : 'bg-muted'
                              }`}
                            >
                              <p className="whitespace-pre-wrap break-words">
                                {message.content}
                              </p>
                              <p
                                className={`mt-1 text-xs ${
                                  isOwn
                                    ? 'text-primary-foreground/70'
                                    : 'text-muted-foreground'
                                }`}
                              >
                                {format(new Date(message.created_at), 'p')}
                              </p>
                            </div>
                          </div>
                        )
                      })}
                      <div ref={messagesEndRef} />
                    </div>
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <p className="text-muted-foreground">
                        No messages yet. Start the conversation!
                      </p>
                    </div>
                  )}
                </div>

                {/* Message Input */}
                <form onSubmit={handleSendMessage} className="border-t p-4">
                  <div className="flex gap-2">
                    <Input
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Type a message..."
                      disabled={isSending}
                    />
                    <Button type="submit" disabled={isSending || !newMessage.trim()}>
                      {isSending ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </form>
              </div>
            </Card>
          </>
        ) : (
          <div className="hidden md:flex flex-1 items-center justify-center rounded-lg border bg-card">
            <Empty>
              <EmptyIcon>
                <MessageCircle className="h-10 w-10" />
              </EmptyIcon>
              <EmptyTitle>Select a conversation</EmptyTitle>
              <EmptyDescription>
                Choose a conversation from the list to start messaging.
              </EmptyDescription>
            </Empty>
          </div>
        )}
      </div>
    </div>
  )
}

export default function ChatPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-[calc(100vh-8rem)] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      }
    >
      <ChatPageContent />
    </Suspense>
  )
}
