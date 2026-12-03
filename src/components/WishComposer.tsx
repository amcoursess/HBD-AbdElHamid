import { useState, type FormEvent } from "react";
import { Loader2, Sparkles, Send } from "lucide-react";
import {
  AVATARS,
  PUBLIC,
  QUICK_WISHES,
  SECRET,
  STYLES,
  type CardStyleId,
} from "../constants/wishesConfig";
import { validateWishDraft, type Wish } from "../utils/wishes";
import { WishPaper } from "./WishPaper";

interface WishComposerProps {
  submitting: boolean;
  onSubmitWish: (payload: Wish) => Promise<{ ok: boolean; error?: string }>;
}

export function WishComposer({ submitting, onSubmitWish }: WishComposerProps) {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [avatar, setAvatar] = useState(AVATARS[0].src);
  const [cardStyle, setCardStyle] = useState<CardStyleId>("Style1");
  const [messageType, setMessageType] = useState<string>(PUBLIC);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [failedAvatars, setFailedAvatars] = useState<Record<string, boolean>>({});

  const activeStyle = STYLES.find((s) => s.id === cardStyle) ?? STYLES[0];

  const previewWish: Wish = {
    Name: name.trim() || "اسمك هنا",
    Message: message.trim() || "تهنئتك هتظهر هنا بشكل مباشر وانت بتكتب…",
    Avatar: avatar,
    CardStyle: cardStyle,
    MessageType: messageType,
  };

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const check = validateWishDraft(name, message);
    if (!check.valid) {
      setErrorMsg(check.error ?? "تأكد من كتابة اسمك وتهنئتك.");
      return;
    }
    setErrorMsg(null);
    const res = await onSubmitWish({
      Name: name.trim(),
      Message: message.trim(),
      MessageType: messageType,
      Avatar: avatar,
      CardStyle: cardStyle,
    });
    if (res.ok) {
      setName("");
      setMessage("");
    } else if (res.error) {
      setErrorMsg(res.error);
    }
  }

  return (
    <section
      id="write"
      className="mx-auto max-w-[1160px] border-t border-[var(--line-subtle)] px-5 py-16 sm:px-8"
    >
      <div className="mb-10">
        <h2 className="font-display text-4xl text-[var(--ink-primary)] sm:text-5xl">
          اكتب تهنئتك
        </h2>
        <p className="mt-1.5 text-sm text-[var(--ink-muted)]">
          صمّم كارتك على ذوقك وشوف شكله لحظة بلحظة قبل ما تبعته.
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
        <form
          id="form"
          onSubmit={handleSubmit}
          noValidate
          autoComplete="off"
          className="min-w-0 space-y-7 rounded-2xl border border-[var(--line-subtle)] bg-[var(--bg-surface)] p-5 sm:p-8"
        >
          {/* Avatars */}
          <fieldset className="min-w-0">
            <legend className="mb-3 text-sm font-medium text-[var(--ink-primary)]">
              اختار شخصيتك
            </legend>
            <div
              id="avatars"
              role="group"
              aria-label="الشخصيات"
              className="grid grid-cols-5 gap-2.5 sm:grid-cols-7 sm:gap-3"
            >
              {AVATARS.map((av) => {
                const selected = avatar === av.src;
                const broken = failedAvatars[av.src];
                return (
                  <button
                    key={av.src}
                    type="button"
                    aria-label={av.label}
                    aria-pressed={selected}
                    onClick={() => setAvatar(av.src)}
                    className={`relative mx-auto flex h-13 w-13 items-center justify-center overflow-hidden rounded-full border-2 bg-white p-1.5 transition-transform duration-150 sm:h-14 sm:w-14 ${
                      selected
                        ? "scale-105 border-[var(--gold)] ring-3 ring-[var(--gold)] ring-offset-2 ring-offset-[var(--bg-surface)]"
                        : "border-[var(--line-subtle)] hover:scale-105 hover:border-[var(--gold)]"
                    }`}
                  >
                    {broken ? (
                      <span className="flex h-full w-full items-center justify-center rounded-full bg-[var(--bg-elevated)] text-[11px] font-semibold text-[var(--gold)]">
                        {av.label}
                      </span>
                    ) : (
                      <img
                        src={av.src}
                        alt=""
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedAvatars((prev) => ({ ...prev, [av.src]: true }))
                        }
                        className="h-full w-full object-contain"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Name + Visibility */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div className="min-w-0">
              <label htmlFor="name" className="mb-2 block text-sm font-medium text-[var(--ink-primary)]">
                الاسم
              </label>
              <input
                id="name"
                type="text"
                required
                maxLength={40}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="اسمك إيه؟"
                className="w-full rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-sm text-[var(--ink-primary)] placeholder-[#8a93a8] transition-colors focus:border-[var(--gold)] focus:outline-none"
              />
            </div>

            <fieldset className="min-w-0">
              <legend className="mb-2 text-sm font-medium text-[var(--ink-primary)]">
                مين يشوفها؟
              </legend>
              <div
                id="type"
                className="flex rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-canvas)] p-1"
              >
                <button
                  type="button"
                  aria-pressed={messageType === PUBLIC}
                  onClick={() => setMessageType(PUBLIC)}
                  className={`min-h-[40px] flex-1 rounded-lg text-sm transition-colors ${
                    messageType === PUBLIC
                      ? "bg-[var(--gold)] font-semibold text-[var(--on-gold)]"
                      : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  الكل
                </button>
                <button
                  type="button"
                  aria-pressed={messageType === SECRET}
                  onClick={() => setMessageType(SECRET)}
                  className={`min-h-[40px] flex-1 rounded-lg text-sm transition-colors ${
                    messageType === SECRET
                      ? "bg-[var(--gold)] font-semibold text-[var(--on-gold)]"
                      : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  أنا بس
                </button>
              </div>
              <small id="typeHint" className="mt-1.5 block text-xs text-[var(--ink-muted)]">
                {messageType === SECRET
                  ? "هتوصل لعبحميد بس، ومش هتظهر على الحيطة."
                  : "هتظهر على الحيطة لكل الزوار."}
              </small>
            </fieldset>
          </div>

          {/* Quick Wishes */}
          <div className="min-w-0">
            <div className="mb-2 flex items-center gap-1.5 text-xs text-[var(--ink-muted)]">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[var(--gold)]" aria-hidden="true" />
              <span>أفكار سريعة (اضغط للاختيار):</span>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {QUICK_WISHES.map((template, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setMessage(template);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  className="w-full min-w-0 truncate rounded-lg border border-[var(--line-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-start text-xs text-[var(--ink-muted)] transition-colors hover:border-[var(--gold)] hover:text-[var(--ink-primary)]"
                >
                  {template}
                </button>
              ))}
            </div>
          </div>

          {/* Message */}
          <div>
            <label htmlFor="msg" className="mb-2 block text-sm font-medium text-[var(--ink-primary)]">
              تهنئتك
            </label>
            <textarea
              id="msg"
              required
              rows={4}
              maxLength={500}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="اكتب اللي في قلبك لعبحميد…"
              className="w-full rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-sm leading-relaxed text-[var(--ink-primary)] placeholder-[#8a93a8] transition-colors focus:border-[var(--gold)] focus:outline-none"
            />
            <div className="mt-1.5 flex items-center justify-between text-xs text-[var(--ink-muted)]">
              <span>اكتب بحرية، رسالتك هتفضل ذكرى جميلة</span>
              <span className="tabular-nums">
                <span id="len">{message.length}</span> / 500
              </span>
            </div>
          </div>

          {/* Card Styles */}
          <fieldset>
            <legend className="mb-3 text-sm font-medium text-[var(--ink-primary)]">
              شكل الكارت:{" "}
              <b id="styleName" className="font-semibold text-[var(--gold)]">
                {activeStyle.name}
              </b>
            </legend>
            <div
              id="styles"
              role="group"
              aria-label="شكل الكارت"
              className="grid grid-cols-2 gap-2.5 sm:grid-cols-5"
            >
              {STYLES.map((style) => {
                const selected = cardStyle === style.id;
                return (
                  <button
                    key={style.id}
                    type="button"
                    title={style.name}
                    aria-label={style.name}
                    aria-pressed={selected}
                    onClick={() => setCardStyle(style.id)}
                    className={`flex min-h-[44px] items-center gap-2 rounded-xl border px-3 py-2 text-start text-xs font-medium transition-all duration-150 ${
                      selected
                        ? "border-[var(--ink-primary)] bg-[var(--ink-primary)] text-white shadow-sm"
                        : "border-[var(--line-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] hover:border-[var(--gold)]"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      style={{
                        backgroundColor: style.bg,
                        borderColor: style.accent,
                      }}
                      className="h-5 w-5 shrink-0 rounded-md border-2"
                    />
                    <span className="truncate">{style.name}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {errorMsg ? (
            <p
              role="alert"
              className="rounded-xl border border-[#c8553d]/40 bg-[#c8553d]/10 px-4 py-3 text-sm text-[#a8321f]"
            >
              {errorMsg}
            </p>
          ) : null}

          <button
            id="send"
            type="submit"
            disabled={submitting}
            aria-busy={submitting}
            className="inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-full bg-[var(--gold)] px-8 text-base font-semibold text-[var(--on-gold)] shadow-[0_10px_24px_rgba(168,124,50,0.22)] transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[var(--gold-bright)] disabled:pointer-events-none disabled:opacity-75"
          >
            {submitting ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                <span>جاري الإرسال والتأكيد…</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>ابعت التهنئة</span>
              </>
            )}
          </button>
        </form>

        {/* Live Sticky Preview */}
        <aside aria-label="معاينة الكارت" className="min-w-0 lg:sticky lg:top-24">
          <div className="mb-4 flex items-center justify-between text-xs text-[var(--ink-muted)]">
            <span>كده هيظهر كارتك</span>
            <span>{activeStyle.name}</span>
          </div>
          <div id="pv" className="pt-3">
            <WishPaper wish={previewWish} />
          </div>
        </aside>
      </div>
    </section>
  );
}
