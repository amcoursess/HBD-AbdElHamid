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
