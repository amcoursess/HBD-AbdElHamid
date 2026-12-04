import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import confetti from "canvas-confetti";
import { PenLine } from "lucide-react";
import { CFG, CURRENT_YEAR, SECRET, YEARS, type CardStyleId } from "./constants/wishesConfig";
import {
  containsConfirmedWish,
  filterPublicWishes,
  isValidPostResponseBody,
  loadConfirmedWishesCache,
  mergeConfirmedWishesDelta,
  saveConfirmedWishesCache,
  searchAndFilterWishes,
  type RawWishInput,
  type Wish,
} from "./utils/wishes";
import { Navbar } from "./components/Navbar";
import { FestiveRain } from "./components/FestiveRain";
import { HeroSection } from "./components/HeroSection";
import { WishesWall } from "./components/WishesWall";
import { WishComposer } from "./components/WishComposer";
import { WishViewerDialog } from "./components/WishViewerDialog";

const LEGACY_LOCAL_STORAGE_KEY = "abdelhamid_hbd_local_wishes_v1";

declare global {
  interface Window {
    __EARLY_WISHES_2026__?: Promise<RawWishInput[] | null> | null;
  }
}

function waitMs(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

async function fetchYearJsonWithTimeout(
  targetYear: number,
  timeoutMs = 10000
): Promise<RawWishInput[] | null> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(`${CFG.api}?year=${targetYear}`, {
      cache: "no-store",
      signal: controller.signal,
    });
    if (!response.ok) return null;
    const data = (await response.json()) as RawWishInput[];
    return Array.isArray(data) ? data : null;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

function fireCelebrationConfetti(big = true) {
  try {
    const colors = ["#A87C32", "#14213D", "#D9B96A", "#3F7FD0", "#D6558A"];
    confetti({
      particleCount: big ? 130 : 75,
      spread: 85,
      origin: { y: 0.65 },
      colors,
      zIndex: 9999,
    });
    if (big) {
      setTimeout(() => {
        confetti({
          particleCount: 70,
          angle: 120,
          spread: 70,
          origin: { x: 1, y: 0.7 },
          colors,
          zIndex: 9999,
        });
      }, 180);
    }
  } catch {
    // ignore confetti errors in reduced environments
  }
}

export default function App() {
  const [year, setYear] = useState<number>(CURRENT_YEAR);
  const [remoteByYear, setRemoteByYear] = useState<Record<number, Wish[]>>(() => {
    const cached = loadConfirmedWishesCache(CURRENT_YEAR);
    const initial: Record<number, Wish[]> = {};
    if (cached && cached.length > 0) {
      initial[CURRENT_YEAR] = cached;
    }
    return initial;
  });
  const [loadingYear, setLoadingYear] = useState<number | null>(() => {
    const cached = loadConfirmedWishesCache(CURRENT_YEAR);
    return cached && cached.length > 0 ? null : CURRENT_YEAR;
  });
  const [errorYear, setErrorYear] = useState<number | null>(null);

  const [query, setQuery] = useState("");
  const [styleFilter, setStyleFilter] = useState<CardStyleId | "ALL">("ALL");
  const [shownCount, setShownCount] = useState<number>(CFG.page);

  const [submitting, setSubmitting] = useState(false);
  const [candleOut, setCandleOut] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [writerInView, setWriterInView] = useState(false);

  const [toastText, setToastText] = useState("");
  const [toastOpen, setToastOpen] = useState(false);
  const toastTimerRef = useRef<number | null>(null);
  const candleTimerRef = useRef<number | null>(null);
  const lastFetchAtRef = useRef<number>(0);
  const activeYearRef = useRef<number>(year);

  useEffect(() => {
    activeYearRef.current = year;
  }, [year]);

  // Clean up any legacy localStorage wish cache from earlier builds
  useEffect(() => {
    try {
      localStorage.removeItem(LEGACY_LOCAL_STORAGE_KEY);
    } catch {
      // ignore storage access issues
    }
  }, []);

  useEffect(() => {
    const target = document.getElementById("write");
    if (!target) return;
    const obs = new IntersectionObserver(
      ([entry]) => setWriterInView(Boolean(entry?.isIntersecting)),
      { threshold: 0.15 }
    );
    obs.observe(target);
    return () => obs.disconnect();
  }, []);

  const showToast = useCallback((message: string) => {
    setToastText(message);
    setToastOpen(true);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastOpen(false), 3800);
  }, []);

  const fetchWishes = useCallback(
    async (targetYear: number, quiet = false, useEarlyPrefetch = false): Promise<Wish[] | null> => {
      if (!quiet) {
        setLoadingYear(targetYear);
        setErrorYear((prev) => (prev === targetYear ? null : prev));
      }

      try {
        let data: RawWishInput[] | null = null;

        if (useEarlyPrefetch && targetYear === CURRENT_YEAR && window.__EARLY_WISHES_2026__) {
          const earlyPromise = window.__EARLY_WISHES_2026__;
          window.__EARLY_WISHES_2026__ = null;
          data = await earlyPromise;
        }

        if (!Array.isArray(data)) {
          data = await fetchYearJsonWithTimeout(targetYear, 10000);
        }

        // One fast automatic retry on cold-start hiccup during initial load
        if (!Array.isArray(data) && !quiet) {
          await waitMs(650);
          data = await fetchYearJsonWithTimeout(targetYear, 12000);
        }

        if (!Array.isArray(data)) throw new Error("Invalid API payload");

        const parsed = filterPublicWishes(data);
        lastFetchAtRef.current = Date.now();
        saveConfirmedWishesCache(targetYear, parsed);

        let addedToActiveView = 0;
        setRemoteByYear((prev) => {
          const existing = prev[targetYear] ?? [];
          const delta = mergeConfirmedWishesDelta(existing, parsed);
          if (!delta.changed && prev[targetYear] !== undefined) {
            return prev;
          }
          if (existing.length > 0 && delta.addedCount > 0 && targetYear === activeYearRef.current) {
            addedToActiveView = delta.addedCount;
          }
          return { ...prev, [targetYear]: delta.wishes };
        });

        if (addedToActiveView > 0) {
          setShownCount((prev) => prev + addedToActiveView);
        }

        setErrorYear((prev) => (prev === targetYear ? null : prev));
        return parsed;
      } catch {
        if (!quiet) setErrorYear(targetYear);
        return null;
      } finally {
        if (!quiet) {
          setLoadingYear((prev) => (prev === targetYear ? null : prev));
        }
      }
    },
    []
  );

  // Initial load: reuse confirmed cache immediately if present while quietly checking delta;
  // otherwise use early parallel prefetch so first-time visitors wait as little as possible.
  useEffect(() => {
    const hasInitialCache = Boolean(loadConfirmedWishesCache(CURRENT_YEAR)?.length);
    fetchWishes(CURRENT_YEAR, hasInitialCache, true);

    const id = window.setInterval(() => fetchWishes(CURRENT_YEAR, true), CFG.refreshMs);
    const onVisibilityChange = () => {
      if (
        document.visibilityState === "visible" &&
        Date.now() - lastFetchAtRef.current > 15000
      ) {
        fetchWishes(CURRENT_YEAR, true);
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [fetchWishes]);

  const isCurrentYear = year === CURRENT_YEAR;
  const archiveNeedsLoad =
    !isCurrentYear &&
    remoteByYear[year] === undefined &&
    loadingYear !== year &&
    errorYear !== year;

  const allWishes = useMemo(() => remoteByYear[year] ?? [], [remoteByYear, year]);
  const currentYearCount = useMemo(
    () => (remoteByYear[CURRENT_YEAR] ?? []).length,
    [remoteByYear]
  );

  const filteredWishes = useMemo(
    () => searchAndFilterWishes(allWishes, query, styleFilter),
    [allWishes, query, styleFilter]
  );

  const activeWish =
    selectedIdx !== null && filteredWishes[selectedIdx]
      ? filteredWishes[selectedIdx]
      : null;

  async function handleSubmitWish(
    payload: Wish
  ): Promise<{ ok: boolean; error?: string }> {
    setSubmitting(true);
    try {
      const response = await fetch(CFG.api, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          Name: payload.Name,
          Message: payload.Message,
          MessageType: payload.MessageType,
          Avatar: payload.Avatar,
          CardStyle: payload.CardStyle,
        }),
      });

      const bodyText = await response.text().catch(() => "");
      if (!response.ok || !isValidPostResponseBody(bodyText)) {
        const failMsg = "التهنئة ماتأكدتش في السيرفر. جرّب تاني.";
        showToast(failMsg);
        return { ok: false, error: failMsg };
      }

      if (payload.MessageType === SECRET) {
        fireCelebrationConfetti(true);
        showToast("وصلت رسالتك السرية لعبحميد واتسجلت بنجاح. شكراً ليك!");
        return { ok: true };
      }

      // Poll backend GET until the newly submitted public wish actually appears in live sheet data.
      const retryDelays = [0, 800, 1200, 1600];
      let confirmedWishes: Wish[] | null = null;
      let confirmedInBackend = false;

      for (const delay of retryDelays) {
        if (delay > 0) await waitMs(delay);
        const latest = await fetchWishes(CURRENT_YEAR, true);
        if (latest && containsConfirmedWish(latest, payload)) {
          confirmedWishes = latest;
          confirmedInBackend = true;
          break;
        }
      }

      if (!confirmedInBackend || !confirmedWishes) {
        const unconfirmedMsg =
          "مقدرناش نتأكد إن التهنئة اتسجلت في البيانات. اتأكد من النت وحاول تاني.";
        showToast(unconfirmedMsg);
        return { ok: false, error: unconfirmedMsg };
      }

      setQuery("");
      setStyleFilter("ALL");
      setYear(CURRENT_YEAR);
      setShownCount((prev) => Math.max(prev, CFG.page));
      fireCelebrationConfetti(true);
      showToast("اتسجلت تهنئتك وظهرت رسمياً على الحيطة. شكراً ليك!");
      window.setTimeout(() => {
        document.getElementById("wall")?.scrollIntoView({ behavior: "smooth" });
      }, 450);
      return { ok: true };
    } catch {
      const netMsg = "التهنئة ماتبعتتش. اتأكد من النت وجرّب تاني.";
      showToast(netMsg);
      return { ok: false, error: netMsg };
    } finally {
      setSubmitting(false);
    }
  }

  function handleLoadArchiveYear(targetYear: number) {
    const cached = loadConfirmedWishesCache(targetYear);
    if (cached && cached.length > 0) {
      setRemoteByYear((prev) => ({ ...prev, [targetYear]: cached }));
      fetchWishes(targetYear, true);
    } else {
      fetchWishes(targetYear, false);
    }
  }

  function handleBlowCandle() {
    if (candleOut) {
      setCandleOut(false);
      if (candleTimerRef.current) window.clearTimeout(candleTimerRef.current);
      return;
    }
    setCandleOut(true);
    fireCelebrationConfetti(true);
    showToast("طفّيت الشمعة! اتمنّى أمنية حلوة واكتب تهنئتك.");
    if (candleTimerRef.current) window.clearTimeout(candleTimerRef.current);
    candleTimerRef.current = window.setTimeout(() => {
      setCandleOut(false);
    }, 6000);
  }

  return (
    <div className="relative min-h-screen">
      <FestiveRain />
      <Navbar />

      <main className="relative z-10">
        <HeroSection
          totalCount={currentYearCount}
          candleOut={candleOut}
          onBlowCandle={handleBlowCandle}
        />

        <WishesWall
          loading={loadingYear === year && allWishes.length === 0}
          error={errorYear === year && allWishes.length === 0}
          archiveNeedsLoad={archiveNeedsLoad}
          totalCount={allWishes.length}
          year={year}
          years={YEARS}
          currentYear={CURRENT_YEAR}
          onYearChange={(y) => {
            setYear(y);
            setQuery("");
            setStyleFilter("ALL");
            setShownCount(CFG.page);
            setSelectedIdx(null);
          }}
          onLoadArchive={() => handleLoadArchiveYear(year)}
          filteredWishes={filteredWishes}
          shownCount={shownCount}
          query={query}
          styleFilter={styleFilter}
          onQueryChange={(val) => {
            setQuery(val);
            setShownCount(CFG.page);
          }}
          onStyleFilterChange={(st) => {
            setStyleFilter(st);
            setShownCount(CFG.page);
          }}
          onShowMore={() => setShownCount((prev) => prev + CFG.page)}
          onRetry={() => fetchWishes(year, false)}
          onOpenCard={(idx) => setSelectedIdx(idx)}
        />

        <WishComposer submitting={submitting} onSubmitWish={handleSubmitWish} />
      </main>

      <footer className="relative z-10 mx-auto max-w-[1160px] border-t border-[var(--line-subtle)] px-5 py-10 text-center text-sm text-[var(--ink-muted)] sm:px-8">
        <p>© {new Date().getFullYear()} عبدالحميد · شكراً لكل كلمة حلوة وكل وجود</p>
      </footer>

      <WishViewerDialog
        wish={activeWish}
        currentIndex={selectedIdx ?? 0}
        totalCount={filteredWishes.length}
        onClose={() => setSelectedIdx(null)}
        onNavigate={(dir) => {
          setSelectedIdx((prev) => {
            if (prev === null) return null;
            const next = prev + dir;
            if (next < 0 || next >= filteredWishes.length) return prev;
            return next;
          });
        }}
        onToast={showToast}
      />

      {!writerInView ? (
        <a
          href="#write"
          className="fixed bottom-5 left-5 z-20 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[var(--ink-primary)] px-5 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(20,33,61,0.38)] transition-transform duration-150 hover:-translate-y-0.5 md:hidden"
        >
          <PenLine className="h-4 w-4 text-[var(--gold-soft)]" aria-hidden="true" />
          <span>اكتب تهنئتك</span>
        </a>
      ) : null}

      <div
        id="toast"
        role="status"
        aria-live="polite"
        className={`fixed bottom-6 left-1/2 z-50 max-w-[calc(100%-32px)] -translate-x-1/2 rounded-xl border border-[var(--gold)] bg-[var(--bg-surface)] px-5 py-3.5 text-sm font-medium text-[var(--ink-primary)] shadow-[0_14px_34px_rgba(20,33,61,0.25)] transition-all duration-200 ${
          toastOpen
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none translate-y-6 opacity-0"
        }`}
      >
        {toastText}
      </div>
    </div>
  );
}