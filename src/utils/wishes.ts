import {
  AVATARS,
  PUBLIC,
  STYLES,
  type CardStyleId,
} from "../constants/wishesConfig";

export interface RawWish {
  Name?: string;
  Message?: string;
  MessageType?: string;
  type?: string;
  Avatar?: string;
  avatar?: string;
  CardStyle?: string;
  style?: string;
  Timestamp?: string;
}

export type RawWishInput = RawWish | [string?, string?, string?, string?, string?, string?];

export interface Wish {
  Name: string;
  Message: string;
  MessageType: string;
  Avatar: string;
  CardStyle: CardStyleId;
  Timestamp?: string;
}

export function safeImg(url?: string): string {
  const trimmed = (url ?? "").trim();
  if (/^http:\/\/(www\.)?svgrepo\.com\//i.test(trimmed)) {
    return trimmed
      .replace(/^http:\/\//i, "https://www.")
      .replace("https://www.www.", "https://www.");
  }
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("/assets/")) {
    return trimmed;
  }
  return AVATARS[0].src;
}

export function safeStyle(id?: string): CardStyleId {
  const found = STYLES.find((s) => s.id === id);
  return found ? found.id : "Style1";
}

function toRawWishObject(input: RawWishInput): RawWish {
  if (Array.isArray(input)) {
    return {
      Timestamp: input[0],
      Name: input[1],
      Message: input[2],
      MessageType: input[3],
      Avatar: input[4],
      CardStyle: input[5],
    };
  }
  return input ?? {};
}

export function isSecretWish(input: Pick<RawWish, "MessageType" | "type"> | RawWishInput): boolean {
  const raw = toRawWishObject(input as RawWishInput);
  const value = raw.MessageType || raw.type || "";
  return /سرية|secret/i.test(value);
}

export function normalizeWish(input: RawWishInput): Wish {
  const raw = toRawWishObject(input);
  return {
    Name: (raw.Name ?? "").trim() || "فاعل خير",
    Message: (raw.Message ?? "").trim() || "كل سنة وانت طيب!",
    MessageType: (raw.MessageType || raw.type || "").trim() || PUBLIC,
    Avatar: safeImg(raw.Avatar || raw.avatar),
    CardStyle: safeStyle(raw.CardStyle || raw.style),
    Timestamp: raw.Timestamp,
  };
}

export function filterPublicWishes(items: RawWishInput[]): Wish[] {
  return items
    .map(toRawWishObject)
    .filter((m) => Boolean(m && m.Message && String(m.Message).trim().length > 0 && !isSecretWish(m)))
    .map(normalizeWish)
    .reverse();
}

export function searchAndFilterWishes(
  items: Wish[],
  query: string,
  styleFilter: CardStyleId | "ALL" = "ALL"
): Wish[] {
  const q = query.trim().toLowerCase();
  return items.filter((m) => {
    const matchesStyle = styleFilter === "ALL" || m.CardStyle === styleFilter;
    if (!matchesStyle) return false;
    if (!q) return true;
    return `${m.Name} ${m.Message}`.toLowerCase().includes(q);
  });
}

function normalizeMatchText(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

export function wishIdentityKey(
  wish: Pick<Wish, "Timestamp" | "Name" | "Message" | "CardStyle" | "Avatar">
): string {
  return [
    (wish.Timestamp ?? "").trim(),
    normalizeMatchText(wish.Name),
    normalizeMatchText(wish.Message),
    wish.CardStyle,
    wish.Avatar,
  ].join("|");
}

export interface DeltaMergeResult {
  wishes: Wish[];
  addedCount: number;
  changed: boolean;
}

/**
 * Incrementally reconciles newly fetched backend wishes against existing confirmed state:
 * - Returns the exact previous array reference when nothing changed (zero React re-renders).
 * - Preserves existing object references for unchanged wishes so cards & avatars never flicker.
 * - Counts newly added items so UI can expand gracefully without reloading everything.
 */
export function mergeConfirmedWishesDelta(
  prevWishes: Wish[],
  nextWishes: Wish[]
): DeltaMergeResult {
  if (prevWishes.length === 0) {
    return { wishes: nextWishes, addedCount: nextWishes.length, changed: nextWishes.length > 0 };
  }

  const prevQueues = new Map<string, Wish[]>();
  for (const w of prevWishes) {
    const key = wishIdentityKey(w);
    const q = prevQueues.get(key);
    if (q) q.push(w);
    else prevQueues.set(key, [w]);
  }

  let addedCount = 0;
  let sameOrderAndRefs = prevWishes.length === nextWishes.length;
  const merged: Wish[] = new Array(nextWishes.length);

  for (let i = 0; i < nextWishes.length; i++) {
    const candidate = nextWishes[i];
    const key = wishIdentityKey(candidate);
    const q = prevQueues.get(key);
    const reused = q && q.length > 0 ? q.shift()! : null;

    if (reused) {
      merged[i] = reused;
      if (reused !== prevWishes[i]) sameOrderAndRefs = false;
    } else {
      merged[i] = candidate;
      addedCount++;
      sameOrderAndRefs = false;
    }
  }

  if (sameOrderAndRefs) {
    return { wishes: prevWishes, addedCount: 0, changed: false };
  }

  return { wishes: merged, addedCount, changed: true };
}

const CONFIRMED_CACHE_KEY = "abdelhamid_hbd_confirmed_cache_v1";

interface YearCacheEntry {
  wishes: Wish[];
  updatedAt: number;
}

export function loadConfirmedWishesCache(year: number): Wish[] | null {
  try {
    if (typeof localStorage === "undefined") return null;
    const raw = localStorage.getItem(CONFIRMED_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, YearCacheEntry>;
    const entry = parsed?.[String(year)];
    if (!entry || !Array.isArray(entry.wishes)) return null;
    return entry.wishes;
  } catch {
    return null;
  }
}

export function saveConfirmedWishesCache(year: number, wishes: Wish[]): void {
  try {
    if (typeof localStorage === "undefined") return;
    const raw = localStorage.getItem(CONFIRMED_CACHE_KEY);
    const existing: Record<string, YearCacheEntry> = raw ? JSON.parse(raw) : {};
    const safeStore = existing && typeof existing === "object" ? existing : {};
    safeStore[String(year)] = {
      wishes: wishes.slice(0, 150),
      updatedAt: Date.now(),
    };
    localStorage.setItem(CONFIRMED_CACHE_KEY, JSON.stringify(safeStore));
  } catch {
    // ignore quota or privacy-mode errors
  }
}

export function containsConfirmedWish(
  remoteWishes: Wish[],
  submitted: Pick<Wish, "Name" | "Message">
): boolean {
  const targetName = normalizeMatchText(submitted.Name);
  const targetMessage = normalizeMatchText(submitted.Message);
  return remoteWishes.some(
    (w) =>
      normalizeMatchText(w.Name) === targetName &&
      normalizeMatchText(w.Message) === targetMessage
  );
}

export function isValidPostResponseBody(rawText: string): boolean {
  const trimmed = rawText.trim();
  if (!trimmed) return true;
  try {
    const parsed = JSON.parse(trimmed) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object") return true;
    if (parsed.ok === false || parsed.success === false) return false;
    if (typeof parsed.status === "string" && /^err/i.test(parsed.status)) return false;
    if (typeof parsed.error === "string" && parsed.error.trim().length > 0) return false;
    return true;
  } catch {
    return !/^error[:\s]/i.test(trimmed);
  }
}

export interface WishValidationResult {
  valid: boolean;
  error?: string;
}

export function validateWishDraft(name: string, message: string): WishValidationResult {
  const cleanName = name.trim();
  const cleanMsg = message.trim();
  if (!cleanName) {
    return { valid: false, error: "اكتب اسمك الأول عشان نعرف مين صاحب التهنئة." };
  }
  if (cleanName.length > 40) {
    return { valid: false, error: "الاسم طويل شوية، الحد الأقصى ٤٠ حرف." };
  }
  if (!cleanMsg) {
    return { valid: false, error: "اكتب كلمة حلوة أو تهنئة قبل الإرسال." };
  }
  if (cleanMsg.length > 500) {
    return { valid: false, error: "التهنئة تعدّت الحد الأقصى (٥٠٠ حرف)." };
  }
  return { valid: true };
}
