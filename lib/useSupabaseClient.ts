"use client";

import { useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabasePublishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

export function useSupabaseClient() {
  const { getToken } = useAuth();
  // Clerk hands back a new `getToken` function reference on token refresh,
  // but it's a stable method of the live ClerkJS session -- calling an
  // "older" reference still fetches the current token. Previously this fed
  // useMemo's deps, so the Supabase client (and everything downstream keyed
  // off its identity, like useSubscription's refresh callback) got
  // recreated mid-session, re-firing its mount effect and racing a fresh
  // fetch against one already in flight. Capturing getToken once via a lazy
  // useState initializer keeps the client's identity stable for the whole
  // signed-in session (this hook's tree unmounts to <Landing/> on sign-out,
  // so there's no stale-session risk to worry about across sign-outs).
  const [client] = useState(() =>
    createClient(supabaseUrl, supabasePublishableKey, {
      async accessToken() {
        if (typeof window === "undefined") return null;
        return (await getToken()) ?? null;
      },
    })
  );
  return client;
}
