import type { Feedback, FeedbackInput } from "./types";

/**
 * Storage abstraction. The UI only talks to `feedbackRepo`.
 * To move to Supabase, implement this interface (see the commented example
 * at the bottom) and change the export.
 */
export interface FeedbackRepository {
  add(input: FeedbackInput): Promise<Feedback>;
  list(): Promise<Feedback[]>;
  clear(): Promise<void>;
  /** Notify when data changes (other tabs, or realtime). Returns unsubscribe. */
  subscribe(cb: () => void): () => void;
}

const KEY = "ceb-feedback-kiosk:v1";

function readAll(): Feedback[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Feedback[]) : [];
  } catch {
    return [];
  }
}

const localStorageRepo: FeedbackRepository = {
  async add(input) {
    const record: Feedback = {
      ...input,
      id:
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      createdAt: new Date().toISOString(),
    };
    window.localStorage.setItem(KEY, JSON.stringify([record, ...readAll()]));
    return record;
  },
  async list() {
    return readAll();
  },
  async clear() {
    window.localStorage.removeItem(KEY);
  },
  subscribe(cb) {
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY || e.key === null) cb();
    };
    window.addEventListener("storage", onStorage);
    // Same-tab / fallback refresh
    const t = window.setInterval(cb, 3000);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.clearInterval(t);
    };
  },
};

export const feedbackRepo: FeedbackRepository = localStorageRepo;

/* Supabase example (npm i @supabase/supabase-js):
 *
 * import { createClient } from "@supabase/supabase-js";
 * const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
 *
 * const supabaseRepo: FeedbackRepository = {
 *   async add(input) {
 *     const { data, error } = await supabase.from("feedback").insert({ ...input }).select().single();
 *     if (error) throw error;
 *     return { ...data, createdAt: data.created_at } as Feedback;
 *   },
 *   async list() {
 *     const { data } = await supabase.from("feedback").select("*").order("created_at", { ascending: false });
 *     return (data ?? []).map((r) => ({ ...r, createdAt: r.created_at })) as Feedback[];
 *   },
 *   async clear() {},
 *   subscribe(cb) {
 *     const ch = supabase.channel("fb").on("postgres_changes", { event: "*", schema: "public", table: "feedback" }, cb).subscribe();
 *     return () => { supabase.removeChannel(ch); };
 *   },
 * };
 */
