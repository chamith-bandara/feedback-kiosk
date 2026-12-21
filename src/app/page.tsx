"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import SmileyRating from "@/components/SmileyRating";
import VirtualKeyboard from "@/components/VirtualKeyboard";
import WelcomeScreen from "@/components/WelcomeScreen";
import { LANGS, dict } from "@/lib/i18n";
import { feedbackRepo } from "@/lib/feedbackStore";
import {
  RESOLUTIONS,
  SERVICES,
  type Lang,
  type Rating,
  type Resolution,
  type ServiceType,
} from "@/lib/types";

const THANKS_MS = 4000;
type Field = "contact" | "comment";

export default function KioskPage() {
  const [started, setStarted] = useState(false);
  const [lang, setLang] = useState<Lang>("en");
  const [service, setService] = useState<ServiceType | null>(null);
  const [rating, setRating] = useState<Rating | null>(null);
  const [resolved, setResolved] = useState<Resolution | null>(null);
  const [contact, setContact] = useState("");
  const [comment, setComment] = useState("");
  const [activeField, setActiveField] = useState<Field | null>(null);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const contactRef = useRef<HTMLInputElement>(null);
  const commentRef = useRef<HTMLTextAreaElement>(null);
  const t = dict[lang];

  const contactValid = /^\d{10}$/.test(contact);
  const complete = service && rating && resolved && contactValid;

  const reset = useCallback(() => {
    setStarted(false);
    setLang("en");
    setService(null);
    setRating(null);
    setResolved(null);
    setContact("");
    setComment("");
    setActiveField(null);
    setElapsed(0);
    setDone(false);
    setError(null);
    window.scrollTo({ top: 0 });
  }, []);

  // Thank-you countdown, then auto reset
  useEffect(() => {
    if (!done) return;
    const start = Date.now();
    const tick = window.setInterval(() => setElapsed(Math.min(Date.now() - start, THANKS_MS)), 50);
    const end = window.setTimeout(reset, THANKS_MS);
    return () => {
      window.clearInterval(tick);
      window.clearTimeout(end);
    };
  }, [done, reset]);

  const setter = activeField === "contact" ? setContact : setComment;
  const typeKey = (s: string) =>
    setter((v) => (activeField === "contact" ? (v + s).replace(/\D/g, "").slice(0, 10) : (v + s).slice(0, 500)));
  const backspace = () => setter((v) => Array.from(v).slice(0, -1).join(""));
  const clear = () => setter("");

  async function submit() {
    if (!complete || saving) return;
    setSaving(true);
    setError(null);
    try {
      await feedbackRepo.add({
        language: lang,
        service: service!,
        rating: rating!,
        resolved: resolved!,
        contact,
        comment: comment.trim(),
      });
      setActiveField(null);
      setElapsed(0);
      setDone(true);
    } catch {
      setError("Could not save feedback. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  const choiceClass = (selected: boolean) =>
    `min-h-[72px] rounded-2xl border-4 px-4 py-3 text-xl font-bold transition-all active:scale-95 ${
      selected
        ? "border-gold bg-maroon text-white shadow-lg ring-2 ring-gold"
        : "border-gold bg-white text-maroon hover:bg-warm"
    }`;

  if (!started) {
    return <WelcomeScreen onStart={() => setStarted(true)} />;
  }

  if (done) {
    return (
      <main className="kiosk flex min-h-screen flex-col items-center justify-center bg-maroon px-6 text-center text-white animate-fadeIn">
        <div className="rounded-full bg-gold p-6 text-maroon-dark">
          <CheckCircle2 size={110} strokeWidth={2.5} />
        </div>
        <h1 className="mt-8 text-6xl font-extrabold">{t.thanks}</h1>
        <p className="mt-4 text-3xl text-gold-bright">{t.thanksSub}</p>
        <div className="mt-12 w-full max-w-xl">
          <div className="h-5 overflow-hidden rounded-full bg-maroon-dark">
            <div
              className="h-full rounded-full bg-gold"
              style={{ width: `${(elapsed / THANKS_MS) * 100}%` }}
            />
          </div>
          <p className="mt-3 text-xl opacity-90">
            {t.resetting} {Math.max(0, Math.ceil((THANKS_MS - elapsed) / 1000))}
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className={`kiosk min-h-screen ${activeField ? "pb-[380px]" : "pb-10"}`}>
      {/* Header */}
      <header className="bg-maroon text-white shadow-lg">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <div className="h-20 w-36 overflow-hidden rounded-xl bg-white">
              <img src="/logo.png" alt="Logo" className="h-full w-full scale-[1.45] object-cover" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold leading-tight">{t.title}</h1>
              <p className="text-base text-gold-bright">{t.subtitle}</p>
            </div>
          </div>
          <div className="flex overflow-hidden rounded-2xl border-2 border-gold" role="radiogroup">
            {LANGS.map((l) => (
              <button
                key={l.code}
                type="button"
                role="radio"
                aria-checked={lang === l.code}
                onClick={() => setLang(l.code)}
                className={`min-h-[56px] px-5 text-xl font-bold transition-colors ${
                  lang === l.code ? "bg-gold text-maroon-dark" : "bg-maroon-dark text-white"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="mx-auto mt-8 flex max-w-5xl flex-col gap-8 px-6">
        {/* Account / mobile number */}
        <section>
          <h2 className="mb-1 text-2xl font-bold text-maroon">{t.contactLabel}</h2>
          <p className="mb-3 text-base text-gray-600">{t.contactHint}</p>
          <input
            ref={contactRef}
            type="text"
            inputMode="none"
            maxLength={10}
            value={contact}
            placeholder={t.contactPlaceholder}
            onFocus={() => {
              setActiveField("contact");
              setTimeout(() => contactRef.current?.scrollIntoView({ block: "center", behavior: "smooth" }), 50);
            }}
            onChange={(e) => setContact(e.target.value.replace(/\D/g, "").slice(0, 10))}
            className={`h-16 w-full rounded-2xl border-4 bg-white px-5 text-2xl tracking-widest outline-none ${
              activeField === "contact" ? "border-gold ring-2 ring-gold" : "border-gold"
            }`}
          />
          {contact !== "" && !contactValid && <p className="mt-2 text-lg font-semibold text-red-600">{t.contactInvalid}</p>}
        </section>

        {/* Service */}
        <section>
          <h2 className="mb-3 text-2xl font-bold text-maroon">{t.serviceQ}</h2>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {SERVICES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setService(s)}
                className={`${choiceClass(service === s)} min-h-[96px]`}
              >
                {t.services[s]}
              </button>
            ))}
          </div>
        </section>

        {/* Ratings */}
        <section>
          <SmileyRating title={t.ratingTitle} labels={t.ratingLabels} value={rating} onChange={setRating} />
        </section>

        {/* Resolved */}
        <section>
          <h2 className="mb-3 text-2xl font-bold text-maroon">{t.resolvedQ}</h2>
          <div className="grid grid-cols-3 gap-3">
            {RESOLUTIONS.map((r) => (
              <button key={r} type="button" onClick={() => setResolved(r)} className={choiceClass(resolved === r)}>
                {t.resolutions[r]}
              </button>
            ))}
          </div>
        </section>

        {/* Comment */}
        <section>
          <h2 className="mb-3 text-2xl font-bold text-maroon">{t.commentLabel}</h2>
          <textarea
            ref={commentRef}
            inputMode="none"
            rows={4}
            value={comment}
            placeholder={t.commentPlaceholder}
            onFocus={() => {
              setActiveField("comment");
              setTimeout(() => commentRef.current?.scrollIntoView({ block: "center", behavior: "smooth" }), 50);
            }}
            onChange={(e) => setComment(e.target.value)}
            className={`w-full resize-none rounded-2xl border-4 bg-white p-5 text-2xl outline-none ${
              activeField === "comment" ? "border-gold ring-2 ring-gold" : "border-gold"
            }`}
          />
        </section>

        {/* Submit */}
        <section className="flex flex-col items-center gap-3">
          {error && <p className="text-lg font-semibold text-red-600">{error}</p>}
          {!complete && <p className="text-center text-lg text-gray-600">{t.incomplete}</p>}
          <button
            type="button"
            disabled={!complete || saving}
            onClick={submit}
            className="min-h-[88px] w-full rounded-3xl border-4 border-gold bg-maroon px-8 text-3xl font-extrabold text-white shadow-xl transition-all active:scale-95 disabled:cursor-not-allowed disabled:border-gray-300 disabled:bg-gray-300 disabled:text-gray-500 disabled:shadow-none"
          >
            {saving ? t.submitting : t.submit}
          </button>
        </section>
      </div>

      {activeField && (
        <VirtualKeyboard
          lang={lang}
          numeric={activeField === "contact"}
          onKey={typeKey}
          onBackspace={backspace}
          onClear={clear}
          onDone={() => {
            setActiveField(null);
            (document.activeElement as HTMLElement | null)?.blur();
          }}
        />
      )}
    </main>
  );
}
