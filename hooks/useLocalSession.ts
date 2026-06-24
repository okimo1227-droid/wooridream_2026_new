"use client";

import { useCallback } from "react";
import type { SessionIdentity } from "@/types/portal";

const SESSION_KEY = "woori-dream-member-session";

export function useLocalSession() {
  const readSession = useCallback((): SessionIdentity | null => {
    if (typeof window === "undefined") {
      return null;
    }

    try {
      const raw = window.localStorage.getItem(SESSION_KEY);
      return raw ? (JSON.parse(raw) as SessionIdentity) : null;
    } catch {
      window.localStorage.removeItem(SESSION_KEY);
      return null;
    }
  }, []);

  const saveSession = useCallback((session: SessionIdentity) => {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }, []);

  const clearSession = useCallback(() => {
    window.localStorage.removeItem(SESSION_KEY);
  }, []);

  return { readSession, saveSession, clearSession };
}
