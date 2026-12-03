import { useEffect, useRef, useState } from "react";

interface WishAvatarProps {
  src: string;
  name: string;
  borderColor?: string;
  sizeClass?: string;
}

export function WishAvatar({
  src,
  name,
  borderColor = "var(--card-bd, #e2a93b)",
  sizeClass = "h-12 w-12",
}: WishAvatarProps) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const initial = (name || "ع").trim().charAt(0) || "ع";
  const isSvg = /\.svg(\?|$)/i.test(src);

  useEffect(() => {
    setFailed(false);
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  if (failed || !src) {
    return (
      <span
        aria-hidden="true"
        style={{ borderColor }}
        className={`${sizeClass} flex shrink-0 items-center justify-center rounded-full border-2 bg-[var(--bg-surface)] text-lg font-bold text-[var(--gold)]`}
      >
        {initial}
      </span>
    );
  }

  return (
    <span
      style={{ borderColor }}
      className={`${sizeClass} relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border-2 bg-white`}
    >
      {!loaded ? (
        <span
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center bg-[var(--bg-canvas)] text-sm font-bold text-[var(--gold)]"
        >
          {initial}
        </span>
      ) : null}
      <img
        ref={imgRef}
        src={src}
        alt=""
        decoding="async"
        referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`relative z-10 h-full w-full ${
          isSvg ? "object-contain p-1" : "object-cover"
        }`}
      />
    </span>
  );
}
