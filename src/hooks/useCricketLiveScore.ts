"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { CricketLiveScore } from "@/types";
import { api } from "@/lib/api";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export function useCricketLiveScore(matchId: string) {
  const [liveScore, setLiveScore] = useState<CricketLiveScore | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const heartbeatIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const fetchRestFallback = useCallback(async () => {
    try {
      const data = await api.getCricketLiveScore(matchId);
      setLiveScore(data);
      setError(null);
    } catch (err: unknown) {
      const e = err as { message?: string };
      setError(e.message || "Failed to load live score");
    } finally {
      setLoading(false);
    }
  }, [matchId]);

  useEffect(() => {
    let isMounted = true;

    // Convert http/https URL to ws/wss
    const wsBaseUrl = API_BASE_URL.replace(/^http/, "ws");
    const wsUrl = `${wsBaseUrl}/matches/${matchId}/cricket/ws`;

    const connectWebSocket = () => {
      try {
        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onopen = () => {
          if (!isMounted) return;
          setIsConnected(true);
          setError(null);

          // Heartbeat ping every 15s to keep alive
          if (heartbeatIntervalRef.current) clearInterval(heartbeatIntervalRef.current);
          heartbeatIntervalRef.current = setInterval(() => {
            if (ws.readyState === WebSocket.OPEN) {
              ws.send("ping");
            }
          }, 15000);
        };

        ws.onmessage = (event) => {
          if (!isMounted) return;
          try {
            if (event.data === "pong") return;
            const scoreData: CricketLiveScore = JSON.parse(event.data);
            setLiveScore(scoreData);
            setLoading(false);
          } catch (err) {
            console.warn("Failed to parse live cricket message", err);
          }
        };

        ws.onerror = () => {
          if (!isMounted) return;
          setIsConnected(false);
          // Fall back to REST fetch on error
          fetchRestFallback();
        };

        ws.onclose = () => {
          if (!isMounted) return;
          setIsConnected(false);
          if (heartbeatIntervalRef.current) clearInterval(heartbeatIntervalRef.current);

          // Attempt reconnection after 3 seconds
          if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
          reconnectTimeoutRef.current = setTimeout(() => {
            if (isMounted) {
              connectWebSocket();
            }
          }, 3000);
        };
      } catch {
        fetchRestFallback();
      }
    };

    // Initial fetch via REST to immediately render
    fetchRestFallback().then(() => {
      if (isMounted) {
        connectWebSocket();
      }
    });

    // Fallback polling every 5s if WebSocket is disconnected
    const pollingInterval = setInterval(() => {
      if (!isConnected && isMounted) {
        fetchRestFallback();
      }
    }, 5000);

    return () => {
      isMounted = false;
      if (wsRef.current) {
        wsRef.current.close();
      }
      if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
      if (heartbeatIntervalRef.current) clearInterval(heartbeatIntervalRef.current);
      clearInterval(pollingInterval);
    };
  }, [matchId, fetchRestFallback, isConnected]);

  return {
    liveScore,
    setLiveScore,
    loading,
    error,
    isConnected,
    refresh: fetchRestFallback,
  };
}
