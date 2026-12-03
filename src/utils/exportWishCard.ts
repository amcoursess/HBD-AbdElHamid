import { CURRENT_YEAR, STYLES, type CardStyleId } from "../constants/wishesConfig";
import { safeImg, safeStyle, type Wish } from "./wishes";

interface CardThemeColors {
  bg: string;
  fg: string;
  ac: string;
  bd: string;
  ruled?: boolean;
}

const CARD_THEMES: Record<CardStyleId, CardThemeColors> = {
  Style1: { bg: "#fbf6e8", fg: "#3a2a07", ac: "#b8862b", bd: "#e6d4a3" },
  Style2: { bg: "#eef4fc", fg: "#142c52", ac: "#3f7fd0", bd: "#c6d9f1" },
  Style3: { bg: "#fff4d6", fg: "#3d2a00", ac: "#f0a81b", bd: "#f6dc96" },
  Style4: { bg: "#eaf6f1", fg: "#0d3f33", ac: "#1f9d7e", bd: "#bfe3d6" },
  Style5: { bg: "#fbeef3", fg: "#5a1838", ac: "#d6558a", bd: "#f0c6d7" },
  Style6: { bg: "#f2eefb", fg: "#2c1b5c", ac: "#7d5fd6", bd: "#d6cbf0" },
  Style7: { bg: "#14213d", fg: "#e6f4f8", ac: "#3cc7dc", bd: "#28395e" },
  Style8: { bg: "#ffffff", fg: "#262630", ac: "#9aa3b5", bd: "#dcdfe6", ruled: true },
  Style9: { bg: "#f8eee6", fg: "#4a230d", ac: "#c4733f", bd: "#e8cdb7" },
  Style10: { bg: "#fbecee", fg: "#5e111b", ac: "#c63a4b", bd: "#efc3c9" },
};

export function wrapTextLines(
  text: string,
  maxWidth: number,
  measureWidth: (sample: string) => number
): string[] {
  const paragraphs = (text || "").replace(/\r\n/g, "\n").split("\n");
  const lines: string[] = [];

  for (const para of paragraphs) {
    const trimmedPara = para.trim();
    if (!trimmedPara) {
      lines.push("");
      continue;
    }

    const words = trimmedPara.split(/\s+/);
    let currentLine = "";

    for (const word of words) {
      const candidate = currentLine ? `${currentLine} ${word}` : word;
      if (measureWidth(candidate) <= maxWidth) {
        currentLine = candidate;
      } else {
        if (currentLine) {
          lines.push(currentLine);
          currentLine = "";
        }
        // Break oversized single tokens gracefully character by character
        if (measureWidth(word) > maxWidth) {
          let chunk = "";
          for (const ch of Array.from(word)) {
            const nextChunk = chunk + ch;
            if (chunk && measureWidth(nextChunk) > maxWidth) {
              lines.push(chunk);
              chunk = ch;
            } else {
              chunk = nextChunk;
            }
          }
          currentLine = chunk;
        } else {
          currentLine = word;
        }
      }
    }

    if (currentLine) {
      lines.push(currentLine);
    }
  }

  return lines.length > 0 ? lines : [""];
}

export function sanitizeCardFilename(name: string): string {
  const clean = (name || "card")
    .trim()
    .replace(/[\\/:*?"<>|\u0000-\u001F]+/g, "")
    .replace(/\s+/g, "-")
    .slice(0, 48);
  return `HBD-${clean || "card"}.png`;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radii: [number, number, number, number]
) {
  const [tl, tr, br, bl] = radii;
  ctx.beginPath();
  ctx.moveTo(x + tl, y);
  ctx.lineTo(x + w - tr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + tr);
  ctx.lineTo(x + w, y + h - br);
  ctx.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
  ctx.lineTo(x + bl, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - bl);
  ctx.lineTo(x, y + tl);
  ctx.quadraticCurveTo(x, y, x + tl, y);
  ctx.closePath();
}

function drawSparkle(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.quadraticCurveTo(cx + r * 0.16, cy - r * 0.16, cx + r, cy);
  ctx.quadraticCurveTo(cx + r * 0.16, cy + r * 0.16, cx, cy + r);
  ctx.quadraticCurveTo(cx - r * 0.16, cy + r * 0.16, cx - r, cy);
  ctx.quadraticCurveTo(cx - r * 0.16, cy - r * 0.16, cx, cy - r);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

const avatarBlobCache = new Map<string, Blob>();

async function fetchCorsAvatarImage(url: string): Promise<{ img: HTMLImageElement; cleanup: () => void } | null> {
  if (!url) return null;
  let blob = avatarBlobCache.get(url);

  if (!blob) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 1800);
    try {
      const res = await fetch(url, {
        mode: "cors",
        cache: "no-store",
        referrerPolicy: "no-referrer",
        signal: controller.signal,
      });
      if (!res.ok) return null;
      blob = await res.blob();
      avatarBlobCache.set(url, blob);
    } catch {
      return null;
    } finally {
      window.clearTimeout(timer);
    }
  }

  try {
    const objectUrl = URL.createObjectURL(blob);
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Image decode failed"));
      el.src = objectUrl;
    });
    return {
      img,
      cleanup: () => URL.revokeObjectURL(objectUrl),
    };
  } catch {
    return null;
  }
}

export async function renderWishCardPngBlob(wish: Wish): Promise<Blob> {
  if (typeof document !== "undefined" && document.fonts?.ready) {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => window.setTimeout(resolve, 1200)),
      ]);
    } catch {
      // ignore font loading timeout
    }
  }

  const styleId = safeStyle(wish.CardStyle);
  const theme = CARD_THEMES[styleId];
  const styleMeta = STYLES.find((s) => s.id === styleId);

  const width = 920;
  const outerPad = 56;
  const cardWidth = width - outerPad * 2; // 808
  const cardPadX = 48;
  const cardPadTop = 64;
  const cardPadBottom = 46;
  const headerHeight = 88;
  const messageGap = 24;
  const footerBand = 72;

  const messageFont = '500 28px "IBM Plex Sans Arabic", "Readex Pro", sans-serif';
  const lineHeight = 52;
  const messageMaxWidth = cardWidth - cardPadX * 2;

  // Offscreen measurement context
  const measureCanvas = document.createElement("canvas");
  const mCtx = measureCanvas.getContext("2d");
  if (!mCtx) throw new Error("Canvas context unavailable");
  mCtx.font = messageFont;
  const messageText = (wish.Message || "كل سنة وانت طيب!").trim();
  const lines = wrapTextLines(messageText, messageMaxWidth, (s) => mCtx.measureText(s).width);

  const messageHeight = Math.max(lines.length, 1) * lineHeight;
  const cardHeight = cardPadTop + headerHeight + messageGap + messageHeight + cardPadBottom;
  const height = outerPad + 24 + cardHeight + footerBand;

  const scale = 2; // Crisp high-DPI souvenir export
  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");
  ctx.scale(scale, scale);

  // 1. Porcelain celebratory backdrop
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, "#f9f7f2");
  bgGrad.addColorStop(1, "#f2efe6");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Delicate outer double border + subtle corner sparkles
  ctx.strokeStyle = "rgba(168, 124, 50, 0.24)";
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 20, 20, width - 40, height - 40, [24, 24, 24, 24]);
  ctx.stroke();

  drawSparkle(ctx, 56, 56, 10, "rgba(168, 124, 50, 0.45)");
  drawSparkle(ctx, width - 56, 56, 10, "rgba(168, 124, 50, 0.45)");
  drawSparkle(ctx, 74, height - 46, 7, "rgba(20, 33, 61, 0.22)");
  drawSparkle(ctx, width - 74, height - 46, 7, "rgba(168, 124, 50, 0.35)");

  // 2. Sticky Note Card Container with soft depth shadow
  const cardX = outerPad;
  const cardY = outerPad + 16;

  ctx.save();
  ctx.shadowColor = "rgba(20, 33, 61, 0.16)";
  ctx.shadowBlur = 34;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 16;
  ctx.fillStyle = theme.bg;
  drawRoundedRect(ctx, cardX, cardY, cardWidth, cardHeight, [14, 14, 28, 14]);
  ctx.fill();
  ctx.restore();

  // Optional notebook ruled lines (Style8)
  if (theme.ruled) {
    ctx.save();
    drawRoundedRect(ctx, cardX, cardY, cardWidth, cardHeight, [14, 14, 28, 14]);
    ctx.clip();
    ctx.strokeStyle = "#e3e8f1";
    ctx.lineWidth = 1.5;
    for (let ry = cardY + 54; ry < cardY + cardHeight - 16; ry += 52) {
      ctx.beginPath();
      ctx.moveTo(cardX, ry);
      ctx.lineTo(cardX + cardWidth, ry);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Crisp card border
  ctx.strokeStyle = theme.bd;
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, cardX, cardY, cardWidth, cardHeight, [14, 14, 28, 14]);
  ctx.stroke();

  // Subtle folded corner curl on bottom-left
  ctx.save();
  drawRoundedRect(ctx, cardX, cardY, cardWidth, cardHeight, [14, 14, 28, 14]);
  ctx.clip();
  ctx.fillStyle = styleId === "Style7" ? "rgba(255, 255, 255, 0.08)" : "rgba(20, 33, 61, 0.08)";
  ctx.beginPath();
  ctx.moveTo(cardX, cardY + cardHeight - 30);
  ctx.lineTo(cardX + 30, cardY + cardHeight);
  ctx.lineTo(cardX, cardY + cardHeight);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 3. Realistic Masking Tape on Top Center
  ctx.save();
  ctx.translate(width / 2, cardY - 2);
  ctx.rotate((-2.2 * Math.PI) / 180);
  ctx.shadowColor = "rgba(20, 33, 61, 0.16)";
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  const tapeW = 148;
  const tapeH = 38;
  const tapeGrad = ctx.createLinearGradient(0, -tapeH / 2, 0, tapeH / 2);
  tapeGrad.addColorStop(0, "rgba(255, 255, 255, 0.85)");
  tapeGrad.addColorStop(0.5, "rgba(235, 221, 189, 0.9)");
  tapeGrad.addColorStop(1, "rgba(255, 255, 255, 0.72)");
  ctx.fillStyle = tapeGrad;
  ctx.fillRect(-tapeW / 2, -tapeH / 2, tapeW, tapeH);
  ctx.shadowColor = "transparent";
  ctx.strokeStyle = "rgba(20, 33, 61, 0.12)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-tapeW / 2, -tapeH / 2, tapeW, tapeH);
  ctx.restore();

  // 4. Avatar + Sender Header (RTL layout: Avatar on right side of card)
  const avatarRadius = 42;
  const avatarCenterX = cardX + cardWidth - cardPadX - avatarRadius;
  const avatarCenterY = cardY + cardPadTop + avatarRadius;

  const loadedAvatar = await fetchCorsAvatarImage(safeImg(wish.Avatar));

  ctx.save();
  ctx.beginPath();
  ctx.arc(avatarCenterX, avatarCenterY, avatarRadius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.clip();

  if (loadedAvatar) {
    try {
      const { img } = loadedAvatar;
      const isSvg = /\.svg(\?|$)/i.test(safeImg(wish.Avatar));
      const inset = isSvg ? 10 : 0;
      const box = avatarRadius * 2 - inset * 2;
      const aspect = (img.naturalWidth || 1) / (img.naturalHeight || 1);
      let drawW = box;
      let drawH = box;
      if (isSvg) {
        if (aspect > 1) drawH = box / aspect;
        else drawW = box * aspect;
      } else {
        if (aspect > 1) drawW = box * aspect;
        else drawH = box / aspect;
      }
      ctx.drawImage(
        img,
        avatarCenterX - drawW / 2,
        avatarCenterY - drawH / 2,
        drawW,
        drawH
      );
    } finally {
      loadedAvatar.cleanup();
    }
  } else {
    const initial = (wish.Name || "ع").trim().charAt(0) || "ع";
    ctx.fillStyle = "#f6f5f1";
    ctx.fillRect(
      avatarCenterX - avatarRadius,
      avatarCenterY - avatarRadius,
      avatarRadius * 2,
      avatarRadius * 2
    );
    ctx.fillStyle = theme.ac;
    ctx.font = '700 34px "IBM Plex Sans Arabic", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(initial, avatarCenterX, avatarCenterY + 2);
  }
  ctx.restore();

  // Avatar circular border
  ctx.beginPath();
  ctx.arc(avatarCenterX, avatarCenterY, avatarRadius, 0, Math.PI * 2);
  ctx.strokeStyle = theme.bd;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Sender Name & Metadata (right-aligned to the left of the avatar)
  const textRightX = avatarCenterX - avatarRadius - 22;
  ctx.save();
  ctx.direction = "rtl";
  ctx.textAlign = "right";
  ctx.textBaseline = "alphabetic";

  ctx.fillStyle = theme.fg;
  ctx.font = '700 32px "IBM Plex Sans Arabic", "Readex Pro", sans-serif';
  const safeName = (wish.Name || "فاعل خير").trim();
  ctx.fillText(safeName, textRightX, avatarCenterY - 4, textRightX - (cardX + cardPadX));

  ctx.globalAlpha = 0.72;
  ctx.font = '500 20px "IBM Plex Sans Arabic", "Readex Pro", sans-serif';
  const metaText = styleMeta
    ? `${wish.MessageType || "رسالة عامة"} · ${styleMeta.name}`
    : wish.MessageType || "رسالة عامة";
  ctx.fillText(metaText, textRightX, avatarCenterY + 30);
  ctx.restore();

  // Thin divider under header
  ctx.strokeStyle = styleId === "Style7" ? "rgba(230, 244, 248, 0.14)" : "rgba(20, 33, 61, 0.08)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cardX + cardPadX, cardY + cardPadTop + headerHeight + 8);
  ctx.lineTo(cardX + cardWidth - cardPadX, cardY + cardPadTop + headerHeight + 8);
  ctx.stroke();

  // 5. Wish Message Body
  ctx.save();
  ctx.direction = "rtl";
  ctx.textAlign = "right";
  ctx.textBaseline = "top";
  ctx.fillStyle = theme.fg;
  ctx.font = messageFont;
  const msgStartY = cardY + cardPadTop + headerHeight + messageGap + 6;
  const msgRightX = cardX + cardWidth - cardPadX;

  lines.forEach((line, idx) => {
    if (line) {
      ctx.fillText(line, msgRightX, msgStartY + idx * lineHeight);
    }
  });
  ctx.restore();

  // 6. Souvenir Signature Footer
  ctx.save();
  ctx.direction = "rtl";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#5d6881";
  ctx.font = '600 18px "IBM Plex Sans Arabic", "Readex Pro", sans-serif';
  ctx.fillText(
    `ذكرى عيد ميلاد عبدالحميد · ${CURRENT_YEAR}`,
    width / 2,
    cardY + cardHeight + 38
  );
  ctx.restore();

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Failed to encode PNG"));
      },
      "image/png",
      1
    );
  });
}

export function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.rel = "noopener";
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 2500);
}
