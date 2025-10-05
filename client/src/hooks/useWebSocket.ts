import { useEffect, useRef, useState } from "react";
import type { Message } from "@shared/schema";

interface WebSocketMessage {
  type: "new_message";
  message: Message;
}

export function useWebSocket(listingId: string, onMessage: (message: Message) => void) {
  const [isConnected, setIsConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const shouldReconnectRef = useRef(true);
  const listingIdRef = useRef(listingId);
  const onMessageRef = useRef(onMessage);
  const maxReconnectAttempts = 5;

  useEffect(() => {
    listingIdRef.current = listingId;
    onMessageRef.current = onMessage;
  });

  useEffect(() => {
    shouldReconnectRef.current = true;
    reconnectAttemptsRef.current = 0;

    function connect() {
      if (!shouldReconnectRef.current) return;
      
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/ws?listingId=${listingIdRef.current}`;
      
      try {
        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onopen = () => {
          setIsConnected(true);
          reconnectAttemptsRef.current = 0;
        };

        ws.onmessage = (event) => {
          try {
            const data: WebSocketMessage = JSON.parse(event.data);
            if (data.type === "new_message") {
              onMessageRef.current(data.message);
            }
          } catch (error) {
            console.error("Failed to parse WebSocket message:", error);
          }
        };

        ws.onerror = (error) => {
          console.error("WebSocket error:", error);
        };

        ws.onclose = () => {
          setIsConnected(false);
          
          if (shouldReconnectRef.current && reconnectAttemptsRef.current < maxReconnectAttempts) {
            const backoffDelay = Math.min(1000 * Math.pow(2, reconnectAttemptsRef.current), 10000);
            reconnectAttemptsRef.current++;
            reconnectTimeoutRef.current = setTimeout(() => {
              connect();
            }, backoffDelay);
          }
        };
      } catch (error) {
        console.error("Failed to create WebSocket:", error);
      }
    }

    connect();

    return () => {
      shouldReconnectRef.current = false;
      reconnectAttemptsRef.current = 0;
      
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
      
      if (wsRef.current) {
        if (wsRef.current.readyState === WebSocket.OPEN || wsRef.current.readyState === WebSocket.CONNECTING) {
          wsRef.current.close();
        }
        wsRef.current = null;
      }
    };
  }, [listingId]);

  return { isConnected };
}
