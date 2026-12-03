import { useEffect, useRef, useState } from "react";
import { Download, Copy, Check, ChevronRight, ChevronLeft, X } from "lucide-react";
import { type Wish } from "../utils/wishes";
import {
  renderWishCardPngBlob,
  sanitizeCardFilename,
  triggerBlobDownload,
} from "../utils/exportWishCard";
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
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (wish) {
      if (!dlg.open) dlg.showModal();
      setCopied(false);
      setDownloaded(false);
      setDownloadError(null);
    } else if (dlg.open) {
      dlg.close();
    }
  }, [wish]);

  async function handleDownload() {
    if (!wish || downloading) return;
    setDownloading(true);
    setDownloadError(null);
    try {
      const blob = await renderWishCardPngBlob(wish);
      const filename = sanitizeCardFilename(wish.Name || "card");
      triggerBlobDownload(blob, filename);
      setDownloaded(true);
      onToast("تم تحميل الكارت كصورة!");
      window.setTimeout(() => setDownloaded(false), 2400);
    } catch {
      const msg = "التحميل فشل. تقدر تاخد سكرين شوت أو تنسخ النص.";
      setDownloadError(msg);
      onToast(msg);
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
          <div id="viewBody" className="pt-4">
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
              {downloaded ? (
                <Check className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Download className="h-4 w-4" aria-hidden="true" />
              )}
              <span>
                {downloading ? "جاري الحفظ…" : downloaded ? "تم حفظ الصورة" : "حمّل كصورة"}
              </span>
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

          {downloadError ? (
            <p role="alert" className="mt-3 text-center text-xs font-medium text-[#a8321f]">
              {downloadError}
            </p>
          ) : null}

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
