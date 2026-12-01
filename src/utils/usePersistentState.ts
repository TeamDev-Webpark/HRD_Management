"use client";

import { useEffect, useState } from "react";

/**
 * React state backed by localStorage so user edits persist across page switches and reloads.
 */
export function usePersistentState<T>(
  storageKey: string,
  initialValue: T
): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [state, setState] = useState<T>(initialValue);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        setState(JSON.parse(raw) as T);
      }
    } catch {
      // Ignore storage read errors
    } finally {
      setHydrated(true);
    }
  }, [storageKey]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      // Ignore storage write errors
    }
  }, [storageKey, state, hydrated]);

  useEffect(() => {
    const handleReset = () => {
      setState(initialValue);
    };
    window.addEventListener("hrd-reset", handleReset);
    return () => window.removeEventListener("hrd-reset", handleReset);
  }, [initialValue]);

  return [state, setState];
}
