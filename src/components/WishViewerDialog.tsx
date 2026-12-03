import { useEffect, useRef, useState } from "react";
import html2canvas from "html2canvas";
import { Download, Copy, Check, ChevronRight, ChevronLeft, X } from "lucide-react";
import { type Wish } from "../utils/wishes";
import { WishPaper } from "./WishPaper";

interface WishViewerDialogProps {
  wish: Wish | null;
  currentIndex: number;
  totalCount: number;
  onClose: () => void;
  onNavigate: (direction: -1 | 1) => void;
  onToast: (message: string) => void;
}

export function WishViewerDialog({
  wish,
  currentIndex,
  totalCount,
  onClose,
  onNavigate,
  onToast,
}: WishViewerDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const paperHostRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (wish) {
      if (!dlg.open) dlg.showModal();
      setCopied(false);
    } else if (dlg.open) {
      dlg.close();
    }
  }, [wish]);

  async function handleDownload() {
    if (!wish || !paperHostRef.current) return;
    const target = paperHostRef.current.querySelector(".paper") as HTMLElement | null;
    if (!target) return;

    setDownloading(true);
    try {
      let dataUrl: string;
      try {
        const canvas = await html2canvas(target, {
          useCORS: true,
          allowTaint: false,
          scale: 2,
          backgroundColor: null,
          logging: false,
        });
        dataUrl = canvas.toDataURL("image/png");
      } catch {
        const initial = (wish.Name || "ع").trim().charAt(0) || "ع";
        const canvas = await html2canvas(target, {
          scale: 2,
          backgroundColor: null,
          logging: false,
          onclone: (doc) => {
            doc.querySelectorAll("#viewBody img").forEach((imgEl) => {
              const badge = doc.createElement("span");
              badge.textContent = initial;
              badge.style.cssText =
                "display:flex;align-items:center;justify-content:center;width:48px;height:48px;border-radius:9999px;border:2px solid #a87c32;background:#eceae3;color:#a87c32;font-weight:700;font-size:18px;flex-shrink:0;";
              imgEl.replaceWith(badge);
            });
          },
        });
        dataUrl = canvas.toDataURL("image/png");
      }
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `HBD-${(wish.Name || "card").trim()}.png`;
      link.click();
      onToast("تم تحميل الكارت كصورة!");
    } catch {
      onToast("التحميل فشل. تقدر تاخد سكرين شوت أو تنسخ النص.");
    } finally {
      setDownloading(false);
    }
  }

  async function handleCopy() {
    if (!wish) return;
    try {
      await navigator.clipboard.writeText(`${wish.Message}\n— ${wish.Name}`);
      setCopied(true);
      onToast("تم نسخ التهنئة!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onToast("تعذّر النسخ تلقائياً.");
    }
  }

  return (
    <dialog
      ref={dialogRef}
      id="viewer"
      aria-label={wish ? `تهنئة من ${wish.Name}` : "عرض التهنئة"}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="wish-dialog"
    >
      {wish ? (
        <div className="relative">
          <div ref={paperHostRef} id="viewBody" className="pt-4">
            <WishPaper wish={wish} />
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <button
              id="dl"
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[var(--gold)] px-6 text-sm font-semibold text-[var(--on-gold)] transition-transform hover:-translate-y-0.5 disabled:opacity-60"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{downloading ? "ثواني…" : "حمّل كصورة"}</span>
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[var(--line-subtle)] bg-[var(--bg-surface)] px-5 text-sm font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--gold)]"
            >
              {copied ? (
                <Check className="h-4 w-4 text-[var(--mint)]" aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{copied ? "اتنسخت" : "نسخ التهنئة"}</span>
            </button>

            <button
              id="close"
              type="button"
              onClick={onClose}
              aria-label="إغلاق"
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--line-subtle)] bg-[var(--bg-surface)] px-5 text-sm font-medium text-[var(--ink-muted)] transition-colors hover:border-[var(--ink-primary)] hover:text-[var(--ink-primary)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              <span>إغلاق</span>
            </button>
          </div>

          {totalCount > 1 ? (
            <div className="mt-4 flex items-center justify-center gap-4 text-xs text-[var(--ink-muted)]">
              <button
                type="button"
                onClick={() => onNavigate(-1)}
                disabled={currentIndex <= 0}
                aria-label="التهنئة السابقة"
                className="inline-flex h-10 items-center gap-1 rounded-full border border-[var(--line-subtle)] bg-[var(--bg-surface)]/80 px-4 text-[var(--ink-primary)] transition-colors hover:border-[var(--gold)] disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
                <span>السابق</span>
              </button>
              <span className="tabular-nums">
                {currentIndex + 1} / {totalCount}
              </span>
              <button
                type="button"
                onClick={() => onNavigate(1)}
                disabled={currentIndex >= totalCount - 1}
                aria-label="التهنئة التالية"
                className="inline-flex h-10 items-center gap-1 rounded-full border border-[var(--line-subtle)] bg-[var(--bg-surface)]/80 px-4 text-[var(--ink-primary)] transition-colors hover:border-[var(--gold)] disabled:opacity-40"
              >
                <span>التالي</span>
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </dialog>
  );
}
