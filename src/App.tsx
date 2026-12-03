import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import confetti from "canvas-confetti";
import { PenLine } from "lucide-react";
import { CFG, CURRENT_YEAR, SECRET, YEARS, type CardStyleId } from "./constants/wishesConfig";
import {
  filterPublicWishes,
  mergeLocalAndRemoteWishes,
  searchAndFilterWishes,
  type RawWish,
  type Wish,
} from "./utils/wishes";
import { Navbar } from "./components/Navbar";
import { FestiveRain } from "./components/FestiveRain";
import { HeroSection } from "./components/HeroSection";
import { WishesWall } from "./components/WishesWall";
import { WishComposer } from "./components/WishComposer";
import { WishViewerDialog } from "./components/WishViewerDialog";

const LOCAL_STORAGE_KEY = "abdelhamid_hbd_local_wishes_v1";

function loadLocalWishes(): Wish[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalWish(wish: Wish) {
  try {
    const existing = loadLocalWishes();
    const updated = [wish, ...existing].slice(0, 30);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // ignore storage quota errors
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
  const [remoteByYear, setRemoteByYear] = useState<Record<number, Wish[]>>({});
  const [localWishes, setLocalWishes] = useState<Wish[]>(() => loadLocalWishes());
  const [loadingYear, setLoadingYear] = useState<number | null>(CURRENT_YEAR);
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
    async (targetYear: number, quiet = false) => {
      if (!quiet) {
        setLoadingYear(targetYear);
        setErrorYear((prev) => (prev === targetYear ? null : prev));
      }
      try {
        const response = await fetch(`${CFG.api}?year=${targetYear}`);
        const data = (await response.json()) as RawWish[];
        if (!Array.isArray(data)) throw new Error("Invalid API payload");
        setRemoteByYear((prev) => ({ ...prev, [targetYear]: filterPublicWishes(data) }));
        setErrorYear((prev) => (prev === targetYear ? null : prev));
      } catch {
        if (!quiet) setErrorYear(targetYear);
      } finally {
        if (!quiet) {
          setLoadingYear((prev) => (prev === targetYear ? null : prev));
        }
      }
    },
    []
  );

  // Fetch only the current year on initial load; archive years (e.g. 2025) load strictly on demand.
  useEffect(() => {
    fetchWishes(CURRENT_YEAR, false);
    const id = window.setInterval(() => fetchWishes(CURRENT_YEAR, true), CFG.refreshMs);
    return () => window.clearInterval(id);
  }, [fetchWishes]);

  const isCurrentYear = year === CURRENT_YEAR;
  const archiveNeedsLoad =
    !isCurrentYear &&
    remoteByYear[year] === undefined &&
    loadingYear !== year &&
    errorYear !== year;

  const remoteWishes = useMemo(() => remoteByYear[year] ?? [], [remoteByYear, year]);
  const currentYearCount = useMemo(
    () => mergeLocalAndRemoteWishes(remoteByYear[CURRENT_YEAR] ?? [], localWishes).length,
    [remoteByYear, localWishes]
  );

  const allWishes = useMemo(
    () => (isCurrentYear ? mergeLocalAndRemoteWishes(remoteWishes, localWishes) : remoteWishes),
    [isCurrentYear, remoteWishes, localWishes]
  );

  const filteredWishes = useMemo(
    () => searchAndFilterWishes(allWishes, query, styleFilter),
    [allWishes, query, styleFilter]
  );

  const activeWish =
    selectedIdx !== null && filteredWishes[selectedIdx]
      ? filteredWishes[selectedIdx]
      : null;

  async function handleSubmitWish(payload: Wish): Promise<boolean> {
    setSubmitting(true);
    try {
      await fetch(CFG.api, {
        method: "POST",
        body: JSON.stringify({
          Name: payload.Name,
          Message: payload.Message,
          MessageType: payload.MessageType,
          Avatar: payload.Avatar,
          CardStyle: payload.CardStyle,
        }),
        mode: "no-cors",
        headers: { "Content-Type": "application/json" },
      });

      fireCelebrationConfetti(true);

      if (payload.MessageType === SECRET) {
        showToast("وصلت رسالتك السرية لعبحميد بس. شكراً ليك!");
      } else {
        const optimisticWish: Wish = { ...payload, isLocalOptimistic: true };
        saveLocalWish(optimisticWish);
        setLocalWishes((prev) => [optimisticWish, ...prev]);
        setQuery("");
        setStyleFilter("ALL");
        setYear(CURRENT_YEAR);
        setShownCount(CFG.page);
        showToast("وصلت تهنئتك وبقت على الحيطة. شكراً ليك!");
        window.setTimeout(() => {
          document.getElementById("wall")?.scrollIntoView({ behavior: "smooth" });
        }, 550);
      }
      return true;
    } catch {
      showToast("التهنئة ماتبعتتش. اتأكد من النت وجرّب تاني.");
      return false;
    } finally {
      setSubmitting(false);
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
          onLoadArchive={() => fetchWishes(year, false)}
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