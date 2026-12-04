import { Archive, Search, X } from "lucide-react";
import { STYLES, type CardStyleId } from "../constants/wishesConfig";
import { wishIdentityKey, type Wish } from "../utils/wishes";
import { WishPaper } from "./WishPaper";

interface WishesWallProps {
  loading: boolean;
  error: boolean;
  archiveNeedsLoad: boolean;
  totalCount: number;
  year: number;
  years: number[];
  currentYear: number;
  onYearChange: (year: number) => void;
  onLoadArchive: () => void;
  filteredWishes: Wish[];
  shownCount: number;
  query: string;
  styleFilter: CardStyleId | "ALL";
  onQueryChange: (value: string) => void;
  onStyleFilterChange: (style: CardStyleId | "ALL") => void;
  onShowMore: () => void;
  onRetry: () => void;
  onOpenCard: (index: number) => void;
}

export function WishesWall({
  loading,
  error,
  archiveNeedsLoad,
  totalCount,
  year,
  years,
  currentYear,
  onYearChange,
  onLoadArchive,
  filteredWishes,
  shownCount,
  query,
  styleFilter,
  onQueryChange,
  onStyleFilterChange,
  onShowMore,
  onRetry,
  onOpenCard,
}: WishesWallProps) {
  const visibleWishes = filteredWishes.slice(0, shownCount);
  const hasMore = filteredWishes.length > shownCount;
  const hasFilters = query.trim().length > 0 || styleFilter !== "ALL";

  return (
    <section id="wall" className="mx-auto max-w-[1160px] px-5 py-16 sm:px-8">
      {years.length > 1 ? (
        <div role="tablist" aria-label="السنة" className="mb-8 inline-flex rounded-full border border-[var(--line-subtle)] bg-[var(--bg-surface)] p-1">
          {years.map((y) => (
            <button
              key={y}
              type="button"
              role="tab"
              aria-selected={y === year}
              onClick={() => onYearChange(y)}
              className={`min-h-[40px] rounded-full px-6 text-sm tabular-nums transition-colors ${
                y === year
                  ? "bg-[var(--ink-primary)] font-semibold text-white"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              }`}
            >
              {y}
              {y === currentYear ? "" : " · ذكريات"}
            </button>
          ))}
        </div>
      ) : null}

      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-4xl text-[var(--ink-primary)] sm:text-5xl">
            {year === currentYear ? "حائط التهاني" : `حيطة تهاني ${year}`}
            {totalCount > 0 ? (
              <small
                id="count"
                className="font-body ms-3 text-base font-medium text-[var(--gold)] tabular-nums"
              >
                ({totalCount})
              </small>
            ) : null}
          </h2>
          <p className="mt-1.5 text-sm text-[var(--ink-muted)]">
            {archiveNeedsLoad
              ? `أرشيف تهاني ${year} محفوظ هنا، وتقدر تحمّله وقت ما تحب.`
              : "اضغط على أي كارت عشان تقرأه كامل أو تحمّله كصورة للذكرى."}
          </p>
        </div>

        {!archiveNeedsLoad ? (
          <div className="relative w-full sm:w-[320px]">
            <label htmlFor="q" className="sr-only">
              ابحث في التهنئات
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
              aria-hidden="true"
            />
            <input
              id="q"
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="ابحث بالاسم أو بالكلمة…"
              autoComplete="off"
              className="w-full rounded-xl border border-[var(--line-subtle)] bg-[var(--bg-surface)] py-3 pr-11 pl-10 text-sm text-[var(--ink-primary)] placeholder-[#8a93a8] transition-colors focus:border-[var(--gold)] focus:outline-none"
            />
            {query ? (
              <button
                type="button"
                onClick={() => onQueryChange("")}
                aria-label="مسح البحث"
                className="absolute top-1/2 left-3 -translate-y-1/2 rounded-full p-1 text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Interactive Style Filter Tabs */}
      {!archiveNeedsLoad ? (
        <div
          role="group"
          aria-label="تصفية حسب تصميم الكارت"
          className="mb-9 flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            onClick={() => onStyleFilterChange("ALL")}
            aria-pressed={styleFilter === "ALL"}
            className={`shrink-0 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
              styleFilter === "ALL"
                ? "bg-[var(--gold)] text-[var(--on-gold)] font-semibold"
                : "border border-[var(--line-subtle)] bg-[var(--bg-surface)]/80 text-[var(--ink-muted)] hover:border-[var(--gold)] hover:text-[var(--ink-primary)]"
            }`}
          >
            كل التصاميم
          </button>
          {STYLES.map((style) => {
            const active = styleFilter === style.id;
            return (
              <button
                key={style.id}
                type="button"
                onClick={() => onStyleFilterChange(style.id)}
                aria-pressed={active}
                className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
                  active
                    ? "bg-[var(--gold)] text-[var(--on-gold)] font-semibold"
                    : "border border-[var(--line-subtle)] bg-[var(--bg-surface)]/80 text-[var(--ink-muted)] hover:border-[var(--gold)] hover:text-[var(--ink-primary)]"
                }`}
              >
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: style.bg, borderColor: style.bd }}
                  className="h-3 w-3 rounded-full border"
                />
                <span>{style.name}</span>
              </button>
            );
          })}
        </div>
      ) : null}

      {/* On-Demand Archive Prompt OR Loading Skeletons OR States */}
      {archiveNeedsLoad ? (
        <div
          id="archivePrompt"
          className="rounded-2xl border border-[var(--line-subtle)] bg-[var(--bg-surface)] px-6 py-12 text-center shadow-[0_8px_24px_rgba(20,33,61,0.05)]"
        >
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--gold)]/12 text-[var(--gold)]">
            <Archive className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="font-display text-2xl text-[var(--ink-primary)]">
            ذكريات سنة {year}
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--ink-muted)]">
            عشان نحافظ على سرعة الموقع وتصفحك يكون خفيف، رسائل {year} بتتحمّل عند الطلب بس.
          </p>
          <button
            id="loadArchiveBtn"
            type="button"
            onClick={onLoadArchive}
            className="mt-6 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[var(--ink-primary)] px-7 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(20,33,61,0.18)] transition-transform duration-150 hover:-translate-y-0.5"
          >
            <Archive className="h-4 w-4 text-[var(--gold-soft)]" aria-hidden="true" />
            <span>عرض ذكريات {year}</span>
          </button>
        </div>
      ) : loading ? (
        <div
          id="grid"
          aria-busy="true"
          aria-label="جاري تحميل التهنئات"
          className="columns-1 gap-7 md:columns-2 lg:columns-3"
        >
          <div className="skeleton-card" />
          <div className="skeleton-card" />
          <div className="skeleton-card" />
        </div>
      ) : error ? (
        <div
          id="empty"
          className="rounded-2xl border border-dashed border-[var(--line-subtle)] bg-[var(--bg-surface)]/50 px-6 py-12 text-center"
        >
          <p className="text-[var(--ink-muted)]">
            مقدرناش نحمّل التهنئات دلوقتي. اتأكد من اتصال النت وجرّب تاني.
          </p>
          <button
            id="retry"
            type="button"
            onClick={onRetry}
            className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[var(--gold)] px-7 text-sm font-semibold text-[var(--on-gold)] transition-transform hover:-translate-y-0.5"
          >
            حاول تاني
          </button>
        </div>
      ) : visibleWishes.length === 0 ? (
        <div
          id="empty"
          className="rounded-2xl border border-dashed border-[var(--line-subtle)] bg-[var(--bg-surface)]/50 px-6 py-12 text-center"
        >
          <p className="text-[var(--ink-muted)]">
            {hasFilters
              ? "مفيش تهنئة مطابقة للبحث أو الفلتر ده."
              : "لسه مفيش تهاني. كون أول واحد يكتب تهنئة لعبحميد!"}
          </p>
          {hasFilters ? (
            <button
              type="button"
              onClick={() => {
                onQueryChange("");
                onStyleFilterChange("ALL");
              }}
              className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-full border border-[var(--line-gold)] px-7 text-sm font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--gold)] hover:text-[var(--gold)]"
            >
              عرض كل التهاني
            </button>
          ) : (
            <a
              href="#write"
              className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[var(--gold)] px-7 text-sm font-semibold text-[var(--on-gold)]"
            >
              اكتب تهنئتك
            </a>
          )}
        </div>
      ) : (
        <>
          <div
            id="grid"
            data-testid="wishes-grid"
            aria-live="polite"
            className="columns-1 gap-7 md:columns-2 lg:columns-3"
          >
            {(() => {
              const seenCounts = new Map<string, number>();
              return visibleWishes.map((wish, index) => {
                const baseKey = wishIdentityKey(wish);
                const occurrence = (seenCounts.get(baseKey) ?? 0) + 1;
                seenCounts.set(baseKey, occurrence);
                return (
                  <button
                    key={`${baseKey}#${occurrence}`}
                    type="button"
                    onClick={() => onOpenCard(index)}
                    aria-label={`تهنئة من ${wish.Name}`}
                    className="wish-card"
                  >
                    <WishPaper wish={wish} />
                  </button>
                );
              });
            })()}
          </div>

          {hasMore ? (
            <div className="mt-8 flex justify-center">
              <button
                id="more"
                type="button"
                onClick={onShowMore}
                className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[var(--line-gold)] bg-[var(--bg-surface)] px-8 text-sm font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--gold)] hover:text-[var(--gold)]"
              >
                عرض المزيد ({filteredWishes.length - visibleWishes.length} متبقية)
              </button>
            </div>
          ) : null}
        </>
      )}
    </section>
  );
}
