export type Lang = "en" | "si" | "ta";
export type ServiceType = "connection" | "billing" | "fault" | "meter" | "support" | "other";
export type Rating = 1 | 2 | 3 | 4 | 5;

export const SERVICES: ServiceType[] = ["connection", "billing", "fault", "meter", "support", "other"];
export const RATINGS: Rating[] = [5, 4, 3, 2, 1];

/** What the kiosk form submits. */
export interface FeedbackInput {
  language: Lang;
  service: ServiceType;
  /** Single satisfaction rating (1-5) */
  rating: Rating;
  /** 10-digit account number or mobile number; null = not provided */
  contact: string | null;
  comment: string;
}

/** A stored record. */
export interface Feedback extends FeedbackInput {
  id: string;
  createdAt: string; // ISO timestamp
}
