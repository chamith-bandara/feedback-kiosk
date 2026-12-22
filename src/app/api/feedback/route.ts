import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import { getSql } from "@/lib/db";
import { SERVICES, type Feedback, type FeedbackInput, type Lang, type Rating, type ServiceType } from "@/lib/types";

export const dynamic = "force-dynamic";

interface FeedbackRow {
  id: string;
  language: Lang;
  service: ServiceType;
  rating: number;
  contact: string | null;
  comment: string;
  created_at: string | Date;
}

function toFeedback(row: FeedbackRow): Feedback {
  return {
    id: row.id,
    language: row.language,
    service: row.service,
    rating: Number(row.rating) as Rating,
    contact: row.contact,
    comment: row.comment,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

const VALID_LANGS: Lang[] = ["en", "si", "ta"];

export async function GET() {
  const user = await verifySessionToken(cookies().get(SESSION_COOKIE)?.value);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const sql = getSql();
    const rows = (await sql`
      SELECT id, language, service, rating, contact, comment, created_at
      FROM feedback
      ORDER BY created_at DESC
    `) as FeedbackRow[];
    return NextResponse.json(rows.map(toFeedback));
  } catch (err) {
    console.error("GET /api/feedback error:", err);
    return NextResponse.json({ error: "Failed to load feedback" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<FeedbackInput>;
    const language = body.language;
    const service = body.service;
    const rating = Number(body.rating);
    const contact = body.contact === undefined || body.contact === null || body.contact === "" ? null : String(body.contact);
    const comment = String(body.comment ?? "").trim().slice(0, 500);

    if (!language || !VALID_LANGS.includes(language)) {
      return NextResponse.json({ error: "Invalid language" }, { status: 400 });
    }
    if (!service || !SERVICES.includes(service)) {
      return NextResponse.json({ error: "Invalid service" }, { status: 400 });
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json({ error: "Invalid rating" }, { status: 400 });
    }
    if (contact !== null && !/^\d{10}$/.test(contact)) {
      return NextResponse.json({ error: "Contact must be 10 digits" }, { status: 400 });
    }

    const sql = getSql();
    const rows = (await sql`
      INSERT INTO feedback (language, service, rating, contact, comment)
      VALUES (${language}, ${service}, ${rating}, ${contact}, ${comment})
      RETURNING id, language, service, rating, contact, comment, created_at
    `) as FeedbackRow[];

    return NextResponse.json(toFeedback(rows[0]), { status: 201 });
  } catch (err) {
    console.error("POST /api/feedback error:", err);
    return NextResponse.json({ error: "Failed to save feedback" }, { status: 500 });
  }
}

export async function DELETE() {
  const user = await verifySessionToken(cookies().get(SESSION_COOKIE)?.value);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const sql = getSql();
    await sql`DELETE FROM feedback`;
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/feedback error:", err);
    return NextResponse.json({ error: "Failed to clear feedback" }, { status: 500 });
  }
}
