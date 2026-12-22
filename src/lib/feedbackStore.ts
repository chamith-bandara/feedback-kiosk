import type { Feedback, FeedbackInput } from "./types";

/**
 * Storage abstraction. The UI only talks to `feedbackRepo`.
 * Backed by Neon PostgreSQL via Next.js `/api/feedback` route handlers.
 */
export interface FeedbackRepository {
  add(input: FeedbackInput): Promise<Feedback>;
  list(): Promise<Feedback[]>;
  clear(): Promise<void>;
  /** Poll for updates from any kiosk/device. Returns unsubscribe. */
  subscribe(cb: () => void): () => void;
}

const neonApiRepo: FeedbackRepository = {
  async add(input) {
    const res = await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    if (!res.ok) {
      throw new Error(`Failed to save feedback (${res.status})`);
    }
    return (await res.json()) as Feedback;
  },

  async list() {
    const res = await fetch("/api/feedback", { cache: "no-store" });
    if (!res.ok) {
      throw new Error(`Failed to fetch feedback (${res.status})`);
    }
    return (await res.json()) as Feedback[];
  },

  async clear() {
    const res = await fetch("/api/feedback", { method: "DELETE" });
    if (!res.ok) {
      throw new Error(`Failed to clear feedback (${res.status})`);
    }
  },

  subscribe() {
    // Manual refresh is used on the admin dashboard so Neon compute can scale to zero when idle.
    return () => {};
  },
};

export const feedbackRepo: FeedbackRepository = neonApiRepo;
