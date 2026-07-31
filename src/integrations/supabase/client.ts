// Supabase client with defensive env-var handling and a safe fetch wrapper
// so transient network / DNS / CORS "Failed to fetch" errors don't blow up
// the whole React tree during dev or when the project is offline.
import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
// Accept either naming convention for the publishable/anon key.
const SUPABASE_PUBLISHABLE_KEY = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY) as string | undefined;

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
  } catch (err: any) {
    const url = typeof input === "string" ? input : (input as Request)?.url ?? String(input);
    const detail = err?.message || String(err);
    // eslint-disable-next-line no-console
    console.error("[supabase] request failed:", { url, detail, err });
    return new Response(
      JSON.stringify({
        message: `Cannot reach the backend (${SUPABASE_URL}). ${detail}. Check that the Supabase project exists and VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY are correct.`,
        hint: "network_unreachable",
        data: null,
      }),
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
