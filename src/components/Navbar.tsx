import { PenLine } from "lucide-react";

export function Navbar() {
  return (
    <header className="fixed inset-x-0 top-0 z-30 border-b border-[var(--line-subtle)] bg-[#f6f5f1]/94 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1160px] items-center justify-between gap-4 px-4 sm:gap-8 sm:px-8">
        <a
          href="#top"
          className="font-display flex shrink-0 items-center gap-2 whitespace-nowrap text-xl tracking-wide text-[var(--ink-primary)] transition-colors hover:text-[var(--gold)] sm:text-2xl"
        >
          <img
            src="/assets/aistudio/________-Ico_33765e90.png"
            alt=""
            className="h-8 w-8 object-contain"
          />
          <span>عبحميد</span>
        </a>

        <nav
          aria-label="التنقل الرئيسي"
          className="hidden items-center gap-7 text-sm font-medium text-[var(--ink-muted)] md:flex"
        >
          <a
            href="#top"
            className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[var(--gold)]"
          >
            الرئيسية
          </a>
          <a
            href="#wall"
            className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[var(--gold)]"
          >
            حيطة التهاني
          </a>
          <a
            href="#write"
            className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[var(--gold)]"
          >
            اكتب تهنئتك
          </a>
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <a
            href="#wall"
            className="whitespace-nowrap text-xs font-medium text-[var(--ink-muted)] transition-colors hover:text-[var(--ink-primary)] md:hidden"
          >
            التهاني
          </a>
          <a
            href="#write"
            className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--gold)] px-4 py-2 text-sm font-semibold text-[var(--on-gold)] shadow-sm transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[var(--gold-bright)] sm:px-5"
          >
            <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
            <span>اكتب تهنئتك</span>
          </a>
        </div>
      </div>
    </header>
  );
}
