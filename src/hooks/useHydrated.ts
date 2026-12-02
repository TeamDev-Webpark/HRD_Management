"use client";

import { useEffect, useState } from "react";

/**
 * Returns true only after client hydration completes, preventing SSR/client
 * mismatches when reading from browser localStorage-backed services.
 */
export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  return hydrated;
}
