"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { HuntEvent } from "./events";

export type Session = { id: string; code: string; name: string };

const SESSION_KEY = "island-hunt-session";

export function getSession(): Session | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

export function saveSession(session: Session) {
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession() {
  window.localStorage.removeItem(SESSION_KEY);
}

export async function api<T>(
  path: string,
  init?: RequestInit
): Promise<{ ok: true; data: T } | { ok: false; error: string }> {
  try {
    const res = await fetch(path, {
      ...init,
      headers: { "Content-Type": "application/json", ...init?.headers },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { ok: false, error: (data as { error?: string }).error ?? "Something went wrong" };
    }
    return { ok: true, data: data as T };
  } catch {
    return { ok: false, error: "Network error — check your connection" };
  }
}

/**
 * Subscribe to the live event stream. Falls back gracefully: on connection loss
 * the browser's EventSource auto-reconnects, and callers should still poll
 * critical state at a slow interval.
 */
export function useEventStream(
  founderId: string | null | undefined,
  onEvent: (event: HuntEvent) => void,
  enabled = true
) {
  const handlerRef = useRef(onEvent);
  handlerRef.current = onEvent;

  useEffect(() => {
    if (!enabled) return;
    const url = founderId
      ? `/api/stream?founderId=${encodeURIComponent(founderId)}`
      : "/api/stream";
    const source = new EventSource(url);
    source.onmessage = (msg) => {
      try {
        handlerRef.current(JSON.parse(msg.data) as HuntEvent);
      } catch {
        // ignore malformed frames
      }
    };
    return () => source.close();
  }, [founderId, enabled]);
}

/** Fetch + refetch helper with an interval fallback for when SSE misses. */
export function usePolledFetch<T>(url: string | null, intervalMs = 15000) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const urlRef = useRef(url);
  urlRef.current = url;

  const refetch = useCallback(async () => {
    const current = urlRef.current;
    if (!current) return;
    const result = await api<T>(current);
    if (result.ok) {
      setData(result.data);
      setError(null);
    } else {
      setError(result.error);
    }
  }, []);

  useEffect(() => {
    if (!url) return;
    refetch();
    const timer = setInterval(refetch, intervalMs);
    return () => clearInterval(timer);
  }, [url, intervalMs, refetch]);

  return { data, error, refetch };
}
