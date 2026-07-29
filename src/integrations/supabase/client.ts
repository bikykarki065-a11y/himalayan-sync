// Supabase client with defensive env-var handling and a safe fetch wrapper
// so transient network / DNS / CORS "Failed to fetch" errors don't blow up
// the whole React tree during dev or when the project is offline.
import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
  // Don't throw — components should still render with graceful fallbacks.
  // eslint-disable-next-line no-console
  console.warn(
    "[supabase] Missing VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY env vars. " +
    "Backend features will be disabled and UI will use fallback data.",
  );
}

// A fetch that never throws — returns a synthetic Response so supabase-js
// resolves cleanly with `{ data: null, error }` instead of surfacing a raw
// "TypeError: Failed to fetch" through the whole app.
const safeFetch: typeof fetch = async (input, init) => {
  try {
    return await fetch(input, init);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn("[supabase] network fetch failed — returning empty payload:", err);
    return new Response(
      JSON.stringify({ message: "Network unavailable", data: null }),
      { status: 503, headers: { "Content-Type": "application/json" } },
    );
  }
};

// Import the supabase client like this:
// import { supabase } from "@/integrations/supabase/client";

export const supabase = createClient<Database>(
  SUPABASE_URL || "https://placeholder.supabase.co",
  SUPABASE_PUBLISHABLE_KEY || "placeholder-anon-key",
  {
    auth: {
      storage: typeof window !== "undefined" ? window.localStorage : undefined,
      persistSession: true,
      autoRefreshToken: true,
    },
    global: {
      fetch: safeFetch,
    },
  },
);
