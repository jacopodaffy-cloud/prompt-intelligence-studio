"use client";

import { useCallback, useEffect, useState } from "react";
import { SavedPrompt } from "./types";

const KEY = "pis.savedPrompts.v1";

function read(): SavedPrompt[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as SavedPrompt[]) : [];
  } catch {
    return [];
  }
}

function write(items: SavedPrompt[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new Event("pis:saved-change"));
}

export function useSavedPrompts() {
  const [items, setItems] = useState<SavedPrompt[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setItems(read());
    setReady(true);
    const sync = () => setItems(read());
    window.addEventListener("pis:saved-change", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("pis:saved-change", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const save = useCallback((p: Omit<SavedPrompt, "id" | "createdAt" | "updatedAt">) => {
    const now = Date.now();
    const item: SavedPrompt = {
      ...p,
      id: `p_${now}_${Math.random().toString(36).slice(2, 7)}`,
      createdAt: now,
      updatedAt: now,
    };
    const next = [item, ...read()];
    write(next);
    return item;
  }, []);

  const update = useCallback((id: string, patch: Partial<SavedPrompt>) => {
    const next = read().map((p) => (p.id === id ? { ...p, ...patch, updatedAt: Date.now() } : p));
    write(next);
  }, []);

  const remove = useCallback((id: string) => {
    write(read().filter((p) => p.id !== id));
  }, []);

  const duplicate = useCallback((id: string) => {
    const src = read().find((p) => p.id === id);
    if (!src) return;
    const now = Date.now();
    write([{ ...src, id: `p_${now}_${Math.random().toString(36).slice(2, 7)}`, title: `${src.title} (copy)`, createdAt: now, updatedAt: now }, ...read()]);
  }, []);

  return { items, ready, save, update, remove, duplicate };
}
