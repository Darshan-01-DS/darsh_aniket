"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { createClient } from "@/lib/supabase/client";

export interface WatchlistItem {
  id: string;
  name: string;
  provider: string;
  provider_type?: string;
  amount?: number;
  deadline?: string;
  course_levels?: string[];
  categories?: string[];
  genders?: string[];
  min_percentage?: number | null;
  description?: string;
  apply_url?: string;
  is_featured?: boolean;
  field_tags?: string[];
  emoji?: string;
  states?: string[];
  religions?: string[];
  documents_required?: string[];
  [key: string]: unknown;
}

interface WatchlistContextType {
  watchlist: WatchlistItem[];
  addToWatchlist: (s: WatchlistItem) => void;
  removeFromWatchlist: (id: string) => void;
  isInWatchlist: (id: string) => boolean;
  count: number;
}

const WatchlistContext = createContext<WatchlistContextType>({
  watchlist: [],
  addToWatchlist: () => {},
  removeFromWatchlist: () => {},
  isInWatchlist: () => false,
  count: 0,
});

export function WatchlistProvider({ children }: { children: React.ReactNode }) {
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();

    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) {
        // Guest fallback: use localStorage
        try {
          const stored = localStorage.getItem("sa_watchlist");
          if (stored) setWatchlist(JSON.parse(stored));
        } catch {}
        return;
      }

      setUserId(user.id);

      // Load watchlist from DB
      const { data: rows } = await (supabase.from("watchlist") as any)
        .select("scholarship_id")
        .eq("user_id", user.id);

      if (rows && rows.length > 0) {
        const ids = rows.map((r: any) => r.scholarship_id);
        const { data: scholarships } = await (supabase.from("scholarships") as any)
          .select("*")
          .in("id", ids);
        if (scholarships) setWatchlist(scholarships as WatchlistItem[]);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        setWatchlist([]);
        setUserId(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const addToWatchlist = useCallback(
    async (s: WatchlistItem) => {
      setWatchlist((prev) =>
        prev.some((x) => x.id === s.id) ? prev : [...prev, s]
      );
      if (userId) {
        const supabase = createClient();
        await (supabase.from("watchlist") as any).upsert(
          { user_id: userId, scholarship_id: s.id },
          { onConflict: "user_id,scholarship_id" }
        );
      } else {
        try {
          const updated = [
            ...watchlist.filter((x) => x.id !== s.id),
            s,
          ];
          localStorage.setItem("sa_watchlist", JSON.stringify(updated));
        } catch {}
      }
    },
    [userId, watchlist]
  );

  const removeFromWatchlist = useCallback(
    async (id: string) => {
      setWatchlist((prev) => prev.filter((s) => s.id !== id));
      if (userId) {
        const supabase = createClient();
        await (supabase.from("watchlist") as any)
          .delete()
          .eq("user_id", userId)
          .eq("scholarship_id", id);
      } else {
        try {
          localStorage.setItem(
            "sa_watchlist",
            JSON.stringify(watchlist.filter((s) => s.id !== id))
          );
        } catch {}
      }
    },
    [userId, watchlist]
  );

  const isInWatchlist = useCallback(
    (id: string) => watchlist.some((s) => s.id === id),
    [watchlist]
  );

  return (
    <WatchlistContext.Provider
      value={{
        watchlist,
        addToWatchlist,
        removeFromWatchlist,
        isInWatchlist,
        count: watchlist.length,
      }}
    >
      {children}
    </WatchlistContext.Provider>
  );
}

export function useWatchlist() {
  return useContext(WatchlistContext);
}
