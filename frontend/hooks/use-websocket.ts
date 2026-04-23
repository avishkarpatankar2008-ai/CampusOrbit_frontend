'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { api } from '@/lib/api'
import type { ChatMessage } from '@/lib/types'

interface UseWebSocketOptions {
  onMessage?: (message: ChatMessage) => void
  enabled?: boolean
}

export function useWebSocket({ onMessage, enabled = true }: UseWebSocketOptions) {
  const [isConnected, setIsConnected] = useState(false)
  const wsRef = useRef<WebSocket | null>(null)
  const reconnectRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const onMessageRef = useRef(onMessage)
  onMessageRef.current = onMessage

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return
    let url: string
    try {
      url = api.getWebSocketUrl()
    } catch {
      return // no token
    }

    const ws = new WebSocket(url)

    ws.onopen = () => {
      setIsConnected(true)
      if (reconnectRef.current) {
        clearTimeout(reconnectRef.current)
        reconnectRef.current = null
      }
    }

    ws.onmessage = (event) => {
      try {
        const raw = JSON.parse(event.data as string)
        const message: ChatMessage = raw.data ?? raw
        if (message.id && message.content) {
          onMessageRef.current?.(message)
        }
      } catch {
        // ignore
      }
    }

    ws.onerror = () => setIsConnected(false)

    ws.onclose = () => {
      setIsConnected(false)
      wsRef.current = null
      if (enabled) {
        reconnectRef.current = setTimeout(connect, 3000)
      }
    }

    wsRef.current = ws
  }, [enabled])

  useEffect(() => {
    if (!enabled) return
    connect()
    return () => {
      if (reconnectRef.current) clearTimeout(reconnectRef.current)
      wsRef.current?.close()
    }
  }, [enabled, connect])

  const sendRaw = useCallback((data: unknown) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(data))
    }
  }, [])

  return { isConnected, sendRaw }
}
