interface BirthdayCandleProps {
  candleOut: boolean;
  onBlowCandle: () => void;
}

export function BirthdayCandle({ candleOut, onBlowCandle }: BirthdayCandleProps) {
  return (
    <button
      id="candle"
      type="button"
      onClick={onBlowCandle}
      title={candleOut ? "اتمنّيت أمنيتك! اضغط لإشعال الشمعة تاني" : "اطفي الشمعة وتمنّى أمنية"}
      aria-label={
        candleOut
          ? "اتمنّيت أمنيتك! اضغط لإشعال الشمعة تاني"
          : "اطفي الشمعة وتمنّى أمنية"
      }
      className={`group relative inline-flex shrink-0 cursor-pointer flex-col items-center border-0 bg-transparent p-1 transition-transform duration-200 hover:-translate-y-1 focus-visible:rounded-2xl ${
        candleOut ? "candle-out" : ""
      }`}
    >
      <svg
        viewBox="0 0 64 112"
        className="h-[74px] w-[42px] sm:h-[88px] sm:w-[50px]"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="candleHaloGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffc84d" stopOpacity="0.55" />
            <stop offset="55%" stopColor="#f59e0b" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="waxBodyGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f7ebd2" />
            <stop offset="32%" stopColor="#fffdf7" />
            <stop offset="72%" stopColor="#efe0be" />
            <stop offset="100%" stopColor="#d8bf8c" />
          </linearGradient>

          <linearGradient id="goldHolderGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8f6620" />
            <stop offset="35%" stopColor="#e5be6b" />
            <stop offset="68%" stopColor="#b88835" />
            <stop offset="100%" stopColor="#775318" />
          </linearGradient>

          <linearGradient id="outerFlameGrad" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#d9532f" />
            <stop offset="55%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#fde047" />
          </linearGradient>

          <clipPath id="candleWaxClip">
            <rect x="20" y="45" width="24" height="50" rx="4" />
          </clipPath>
        </defs>

        {/* Warm ambient halo behind flame */}
        <circle cx="32" cy="26" r="24" fill="url(#candleHaloGrad)" className="candle-halo" />

        {/* Rising smoke wisps after blowing out */}
        <g className="candle-smoke">
          <path
            d="M32 38 C28 31, 37 26, 31 18 C28 14, 33 10, 31 6"
            fill="none"
            stroke="#5d6881"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.7"
          />
          <path
            d="M36 35 C40 29, 34 24, 38 17"
            fill="none"
            stroke="#8e99b0"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.55"
          />
        </g>

        {/* Sculpted layered flame */}
        <g className="candle-flame">
          <path
            d="M32 9 C40 19, 43 27, 43 32 A11 11 0 0 1 21 32 C21 27, 24 19, 32 9 Z"
            fill="url(#outerFlameGrad)"
          />
          <path
            d="M32 19 C36.2 24.5, 37.5 29, 37.5 32.5 A5.5 5.5 0 0 1 26.5 32.5 C26.5 29, 27.8 24.5, 32 19 Z"
            fill="#fff4c2"
          />
          <ellipse cx="32" cy="34.5" rx="2.4" ry="3.2" fill="#ffffff" opacity="0.9" />
        </g>

        {/* Wick */}
        <path
          d="M32 39 L32 46"
          stroke="#2c241b"
          strokeWidth="2.2"
          strokeLinecap="round"
        />

        {/* Cylindrical candle body + gold ribbon stripes */}
        <g clipPath="url(#candleWaxClip)">
          <rect x="20" y="45" width="24" height="50" fill="url(#waxBodyGrad)" />
          <path
            d="M16 58 L48 48 M16 71 L48 61 M16 84 L48 74 M16 97 L48 87"
            stroke="#c6963e"
            strokeWidth="4.2"
            opacity="0.72"
          />
          <rect x="23.5" y="45" width="3.5" height="50" fill="#ffffff" opacity="0.35" />
        </g>

        {/* Top wax rim + delicate melted wax drips */}
        <ellipse cx="32" cy="46.5" rx="12" ry="3.2" fill="#fffdf8" stroke="#dfcaa0" strokeWidth="0.9" />
        <path
          d="M23 47 C23 53, 25.6 54, 25.6 48.2 M36 47.5 C36 55.5, 38.8 55.5, 38.8 48"
          fill="#fffaf0"
          stroke="#e4cfa5"
          strokeWidth="0.6"
        />

        {/* Ornate brass saucer base */}
        <ellipse cx="32" cy="101.5" rx="22" ry="4.8" fill="rgba(20, 33, 61, 0.14)" />
        <path
          d="M12 95.5 C12 101.5, 52 101.5, 52 95.5 L48 93 C48 96.5, 16 96.5, 16 93 Z"
          fill="url(#goldHolderGrad)"
        />
        <ellipse cx="32" cy="94" rx="16.5" ry="3.4" fill="#d9b465" stroke="#8f6620" strokeWidth="0.8" />
        <rect x="26" y="92" width="12" height="3.5" rx="1.75" fill="url(#goldHolderGrad)" />
      </svg>

      <span className="mt-0.5 text-[11px] font-medium text-[var(--gold)] opacity-85 transition-opacity group-hover:opacity-100">
        {candleOut ? "أشعلها تاني" : "اطفي الشمعة"}
      </span>
    </button>
  );
}
