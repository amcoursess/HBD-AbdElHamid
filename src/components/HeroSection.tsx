import { useState } from "react";
import { ArrowDown, PenLine } from "lucide-react";
import { FlowBackdrop } from "./FlowBackdrop";
import { BirthdayCandle } from "./BirthdayCandle";

interface HeroSectionProps {
  totalCount: number;
  candleOut: boolean;
  onBlowCandle: () => void;
}

export function HeroSection({ totalCount, candleOut, onBlowCandle }: HeroSectionProps) {
  const [portraitFailed, setPortraitFailed] = useState(false);

  return (
    <section id="top" className="relative overflow-hidden">
      <FlowBackdrop />
      <div className="relative z-10 mx-auto max-w-[1160px] px-5 pt-24 pb-10 sm:px-8 lg:pt-32 lg:pb-14">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
          <div className="flex flex-col justify-center">
            <p className="mb-3 text-sm font-medium text-[var(--gold)]">دفتر التهاني والذكريات</p>

            <h1
              className="font-display text-[clamp(3rem,8.5vw,6.4rem)] leading-[1.14] text-[var(--ink-primary)]"
              style={{ textWrap: "balance" }}
            >
              <span className="block text-[clamp(1.5rem,3.4vw,2.4rem)] text-[var(--gold)]">عيد ميلاد</span>
              <span className="mt-1 flex flex-wrap items-center gap-4">
                <span>عبدالحميد</span>
                <BirthdayCandle candleOut={candleOut} onBlowCandle={onBlowCandle} />
              </span>
            </h1>

            <p className="mt-5 max-w-[34em] text-base leading-relaxed text-[var(--ink-muted)] sm:text-lg">
              سعيد بوجودكم ومشاركتكم رسائل عيد ميلادي. سيب لي تهنئة أو ذكرى حلوة بينا، واختار شكل الكارت
              اللي يعجبك عشان تظهر على الحيطة أو توصلني برسالة خاصة.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
              <a
                href="#write"
                className="inline-flex min-h-[52px] w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[var(--ink-primary)] px-8 text-base font-semibold text-white shadow-[0_12px_28px_-10px_rgba(20,33,61,0.55)] transition-transform duration-150 hover:-translate-y-0.5 sm:w-auto"
              >
                <PenLine className="h-4 w-4 text-[var(--gold-soft)]" aria-hidden="true" />
                <span>اكتب تهنئتك دلوقتي</span>
              </a>
              <a
                href="#wall"
                className="inline-flex min-h-[50px] w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[var(--line-gold)] bg-white/80 px-6 text-base font-medium text-[var(--ink-primary)] transition-colors duration-150 hover:border-[var(--gold)] hover:text-[var(--gold-bright)] sm:w-auto"
              >
                <span className="tabular-nums">{totalCount > 0 ? `${totalCount} تهنئة وصلتني` : "شوف التهنئات"}</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <figure className="mx-auto w-full max-w-[380px] lg:max-w-[410px]">
            <div className="portrait-frame">
              <div className="aspect-[4/4.8] w-full">
                {portraitFailed ? (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-[var(--bg-elevated)] p-8 text-center">
                    <img src="/assets/aistudio/________-Ico_33765e90.png" alt="" className="h-44 w-44 object-contain" />
                    <span className="font-display mt-4 text-3xl text-[var(--gold)]">عبدالحميد</span>
                  </div>
                ) : (
                  <img
                    src="/assets/aistudio/Profile_Pic_HBD_2025_034bf216.jpg"
                    alt="عبدالحميد في احتفال عيد ميلاده"
                    onError={() => setPortraitFailed(true)}
                    className="h-full w-full object-cover object-top"
                  />
                )}
              </div>
            </div>
          </figure>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-6 border-y border-[var(--line-subtle)] py-5 sm:grid-cols-4">
          <div>
            <div className="text-xs text-[var(--ink-muted)]">تهاني السنة دي</div>
            <div className="font-display mt-1 text-2xl text-[var(--gold)] tabular-nums">{totalCount}</div>
          </div>
          <div>
            <div className="text-xs text-[var(--ink-muted)]">أشكال الكروت</div>
            <div className="font-display mt-1 text-2xl text-[var(--ink-primary)] tabular-nums">10 تصاميم</div>
          </div>
          <div>
            <div className="text-xs text-[var(--ink-muted)]">خيارات الإرسال</div>
            <div className="font-display mt-1 text-2xl text-[var(--ink-primary)]">عامة أو سرية</div>
          </div>
          <div>
            <div className="text-xs text-[var(--ink-muted)]">حفظ التهنئة</div>
            <div className="font-display mt-1 text-2xl text-[var(--ink-primary)]">تحميل كصورة</div>
          </div>
        </div>
      </div>
    </section>
  );
}
