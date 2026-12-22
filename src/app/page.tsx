"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import SmileyRating from "@/components/SmileyRating";
import ThankYouScreen from "@/components/ThankYouScreen";
import VirtualKeyboard from "@/components/VirtualKeyboard";
import WelcomeScreen from "@/components/WelcomeScreen";
import { LANGS, dict } from "@/lib/i18n";
import { feedbackRepo } from "@/lib/feedbackStore";
import {
  SERVICES,
  type Lang,
  type Rating,
  type ServiceType,
} from "@/lib/types";

const THANKS_MS = 4000;
type Field = "contact" | "comment";

export default function KioskPage() {
  const [started, setStarted] = useState(false);
  const [lang, setLang] = useState<Lang>("en");
  const [service, setService] = useState<ServiceType | null>(null);
  const [rating, setRating] = useState<Rating | null>(null);
  const [contact, setContact] = useState("");
  const [comment, setComment] = useState("");
  const [activeField, setActiveField] = useState<Field | null>(null);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(4);
  const [error, setError] = useState<string | null>(null);

  const contactRef = useRef<HTMLInputElement>(null);
  const commentRef = useRef<HTMLTextAreaElement>(null);
  const kbRef = useRef<HTMLDivElement>(null);
  const t = dict[lang];

  const contactValid = /^\d{10}$/.test(contact);
  const complete = service && rating && contactValid;

  const reset = useCallback(() => {
    setStarted(false);
    setLang("en");
    setService(null);
    setRating(null);
    setContact("");
    setComment("");
    setActiveField(null);
    setSecondsLeft(4);
    setDone(false);
    setError(null);
    window.scrollTo({ top: 0 });
  }, []);

  // Thank-you countdown, then auto reset
  useEffect(() => {
    if (!done) return;
    const start = Date.now();
    const tick = window.setInterval(() => {
      const rem = Math.max(1, Math.ceil((THANKS_MS - (Date.now() - start)) / 1000));
      setSecondsLeft(rem);
    }, 200);
    const end = window.setTimeout(reset, THANKS_MS);
    return () => {
      window.clearInterval(tick);
      window.clearTimeout(end);
    };
  }, [done, reset]);

  // Close virtual keyboard when tapping outside the keyboard and text inputs
  useEffect(() => {
    if (!activeField) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (
        kbRef.current?.contains(target) ||
        contactRef.current?.contains(target) ||
        commentRef.current?.contains(target)
      ) {
        return;
      }
      setActiveField(null);
      (document.activeElement as HTMLElement | null)?.blur();
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [activeField]);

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
        contact,
        comment: comment.trim(),
      });
      setActiveField(null);
      setSecondsLeft(4);
      setDone(true);
    } catch {
      setError("Could not save feedback. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  const choiceClass = (selected: boolean) =>
    `min-h-[60px] rounded-2xl border-4 px-3 py-2.5 text-base font-bold leading-snug transition-all active:scale-95 sm:min-h-[72px] sm:px-4 sm:py-3 sm:text-xl ${
      selected
        ? "border-gold bg-maroon text-white shadow-lg ring-2 ring-gold"
        : "border-gold bg-white text-maroon hover:bg-warm"
    }`;

  if (!started) {
    return <WelcomeScreen onStart={() => setStarted(true)} />;
  }

  if (done) {
    return (
      <ThankYouScreen
        thanks={t.thanks}
        thanksSub={t.thanksSub}
        resetting={t.resetting}
        secondsLeft={secondsLeft}
      />
    );
  }

  return (
    <main className={`kiosk min-h-screen ${activeField ? "pb-[280px] sm:pb-[380px]" : "pb-10"}`}>
      {/* Header */}
      <header className="bg-maroon text-white shadow-lg">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4 sm:px-6 sm:py-4">
          <div className="flex items-center gap-3 sm:gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <div className="h-14 w-28 shrink-0 overflow-hidden rounded-xl bg-white px-2 py-1 sm:h-20 sm:w-40 sm:px-2.5 sm:py-1.5">
              <img src="/logo.png" alt="EDL Logo" className="h-full w-full object-contain" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold leading-tight sm:text-3xl">{t.title}</h1>
              <p className="text-xs text-gold-bright sm:text-base">{t.subtitle}</p>
            </div>
          </div>
          <div className="flex w-full overflow-hidden rounded-xl border-2 border-gold sm:w-auto sm:rounded-2xl" role="radiogroup">
            {LANGS.map((l) => (
              <button
                key={l.code}
                type="button"
                role="radio"
                aria-checked={lang === l.code}
                onClick={() => setLang(l.code)}
                className={`min-h-[44px] flex-1 px-3 text-sm font-bold transition-colors sm:min-h-[56px] sm:flex-none sm:px-5 sm:text-xl ${
                  lang === l.code ? "bg-gold text-maroon-dark" : "bg-maroon-dark text-white"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="mx-auto mt-5 flex max-w-5xl flex-col gap-6 px-4 sm:mt-8 sm:gap-8 sm:px-6">
        {/* Account / mobile number */}
        <section>
          <h2 className="mb-1 text-lg font-bold text-maroon sm:text-2xl">{t.contactLabel}</h2>
          <p className="mb-2.5 text-sm text-gray-600 sm:mb-3 sm:text-base">{t.contactHint}</p>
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
            className={`h-14 w-full rounded-2xl border-4 bg-white px-4 text-xl tracking-widest outline-none sm:h-16 sm:px-5 sm:text-2xl ${
              activeField === "contact" ? "border-gold ring-2 ring-gold" : "border-gold"
            }`}
          />
          {contact !== "" && !contactValid && <p className="mt-2 text-sm font-semibold text-red-600 sm:text-lg">{t.contactInvalid}</p>}
        </section>

        {/* Service */}
        <section>
          <h2 className="mb-3 text-lg font-bold text-maroon sm:text-2xl">{t.serviceQ}</h2>
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3 md:grid-cols-3">
            {SERVICES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setService(s)}
                className={`${choiceClass(service === s)} min-h-[72px] sm:min-h-[96px]`}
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

        {/* Comment */}
        <section>
          <h2 className="mb-3 text-lg font-bold text-maroon sm:text-2xl">{t.commentLabel}</h2>
          <textarea
            ref={commentRef}
            inputMode="none"
            rows={3}
            value={comment}
            placeholder={t.commentPlaceholder}
            onFocus={() => {
              setActiveField("comment");
              setTimeout(() => commentRef.current?.scrollIntoView({ block: "center", behavior: "smooth" }), 50);
            }}
            onChange={(e) => setComment(e.target.value)}
            className={`w-full resize-none rounded-2xl border-4 bg-white p-4 text-lg outline-none sm:p-5 sm:text-2xl ${
              activeField === "comment" ? "border-gold ring-2 ring-gold" : "border-gold"
            }`}
          />
        </section>

        {/* Submit */}
        <section className="flex flex-col items-center gap-3">
          {error && <p className="text-base font-semibold text-red-600 sm:text-lg">{error}</p>}
          {!complete && <p className="text-center text-sm text-gray-600 sm:text-lg">{t.incomplete}</p>}
          <button
            type="button"
            disabled={!complete || saving}
            onClick={submit}
            className="min-h-[60px] rounded-2xl border-4 border-gold bg-maroon px-10 text-xl font-extrabold text-white shadow-xl transition-all active:scale-95 disabled:cursor-not-allowed disabled:border-gray-300 disabled:bg-gray-300 disabled:text-gray-500 disabled:shadow-none sm:min-h-[76px] sm:rounded-3xl sm:px-14 sm:text-2xl"
          >
            {saving ? t.submitting : t.submit}
          </button>
        </section>
      </div>

      {activeField && (
        <div ref={kbRef}>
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
        </div>
      )}
    </main>
  );
}
