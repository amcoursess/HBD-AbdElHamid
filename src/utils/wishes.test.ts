import test from "node:test";
import assert from "node:assert/strict";
import {
  containsConfirmedWish,
  filterPublicWishes,
  isSecretWish,
  isValidPostResponseBody,
  mergeConfirmedWishesDelta,
  safeImg,
  safeStyle,
  searchAndFilterWishes,
  validateWishDraft,
  wishIdentityKey,
} from "./wishes";
import { sanitizeCardFilename, wrapTextLines } from "./exportWishCard";
import { AVATARS, PUBLIC, SECRET } from "../constants/wishesConfig";

test("safeImg preserves existing GIF/image URLs, upgrades svgrepo http->https, and falls back safely", () => {
  assert.equal(safeImg("https://example.com/a.svg"), "https://example.com/a.svg");
  assert.equal(safeImg("/assets/aistudio/pic.jpg"), "/assets/aistudio/pic.jpg");
  const legacyGif = "https://i.ibb.co/x8P7TXJ4/man-avatar-animation-gif-download-10059473.gif";
  assert.equal(safeImg(legacyGif), legacyGif);
  assert.equal(
    safeImg("http://svgrepo.com/show/404543/avatar-beard-man-person.svg"),
    "https://www.svgrepo.com/show/404543/avatar-beard-man-person.svg"
  );
  assert.equal(safeImg("javascript:alert(1)"), AVATARS[0].src);
  assert.equal(safeImg(""), AVATARS[0].src);
});

test("safeStyle validates known Style1..Style10 ids and defaults to Style1", () => {
  assert.equal(safeStyle("Style4"), "Style4");
  assert.equal(safeStyle("Style10"), "Style10");
  assert.equal(safeStyle("UnknownStyle"), "Style1");
});

test("isSecretWish identifies Arabic and English secret markers", () => {
  assert.equal(isSecretWish({ MessageType: SECRET }), true);
  assert.equal(isSecretWish({ type: "Secret message" }), true);
  assert.equal(isSecretWish({ MessageType: PUBLIC }), false);
});

test("filterPublicWishes drops empty or secret messages and reverses order", () => {
  const raw = [
    { Name: "أول", Message: "تهنئة قديمة", MessageType: PUBLIC, CardStyle: "Style2" },
    { Name: "سري", Message: "كلام خاص", MessageType: SECRET, CardStyle: "Style3" },
    { Name: "فاضي", Message: "   ", MessageType: PUBLIC },
    { Name: "ثاني", Message: "تهنئة جديدة", MessageType: PUBLIC, CardStyle: "Style5" },
  ];
  const filtered = filterPublicWishes(raw);
  assert.equal(filtered.length, 2);
  assert.equal(filtered[0].Name, "ثاني");
  assert.equal(filtered[0].CardStyle, "Style5");
  assert.equal(filtered[1].Name, "أول");
});

test("searchAndFilterWishes filters by text query and card style", () => {
  const wishes = filterPublicWishes([
    { Name: "أحمد", Message: "كل سنة وانت بخير", CardStyle: "Style1", MessageType: PUBLIC },
    { Name: "مريم", Message: "عيد ميلاد سعيد يا بطل", CardStyle: "Style4", MessageType: PUBLIC },
  ]);
  assert.equal(searchAndFilterWishes(wishes, "سعيد").length, 1);
  assert.equal(searchAndFilterWishes(wishes, "", "Style1").length, 1);
  assert.equal(searchAndFilterWishes(wishes, "أحمد", "Style4").length, 0);
});

test("containsConfirmedWish verifies submitted wish is present in backend data", () => {
  const remote = [
    { Name: "سارة  أحمد", Message: "كل عام   وانت بخير", MessageType: PUBLIC, Avatar: AVATARS[1].src, CardStyle: "Style5" as const },
  ];
  assert.equal(
    containsConfirmedWish(remote, { Name: "سارة أحمد", Message: "كل عام وانت بخير" }),
    true
  );
  assert.equal(
    containsConfirmedWish(remote, { Name: "يوسف", Message: "أحلى عيد ميلاد" }),
    false
  );
});

test("isValidPostResponseBody catches backend JSON/text errors and accepts success responses", () => {
  assert.equal(isValidPostResponseBody('{"status":"success"}'), true);
  assert.equal(isValidPostResponseBody('{"ok":true}'), true);
  assert.equal(isValidPostResponseBody(""), true);
  assert.equal(isValidPostResponseBody('{"ok":false}'), false);
  assert.equal(isValidPostResponseBody('{"status":"error","error":"failed"}'), false);
  assert.equal(isValidPostResponseBody("Error: sheet write failed"), false);
});

test("validateWishDraft rejects blank inputs and accepts valid wishes", () => {
  assert.equal(validateWishDraft("", "رسالة").valid, false);
  assert.equal(validateWishDraft("أحمد", "   ").valid, false);
  assert.equal(validateWishDraft("أحمد", "كل سنة وانت طيب").valid, true);
});

test("filterPublicWishes preserves exact Avatar from row[4] and object Avatar field", () => {
  const gifUrl = "https://i.ibb.co/35FhtxtL/girl-avatar-animation-gif-download-10059480.gif";
  const svgUrl = "https://www.svgrepo.com/show/384671/account-avatar-profile-user-14.svg";
  const fromTuple = filterPublicWishes([
    ["2026-01-01", "سارة", "كل سنة وانت طيب", PUBLIC, gifUrl, "Style2"],
  ]);
  const fromObj = filterPublicWishes([
    { Name: "عمر", Message: "أحلى أمنيات", MessageType: PUBLIC, Avatar: svgUrl, CardStyle: "Style3" },
  ]);
  assert.equal(fromTuple[0].Avatar, gifUrl);
  assert.equal(fromObj[0].Avatar, svgUrl);
});

test("wrapTextLines wraps Arabic paragraphs cleanly and honors explicit newlines", () => {
  const lines = wrapTextLines("كل سنة وانت\nطيب يا عبحميد وعقبال مية سنة", 120, (s) => s.length * 10);
  assert.equal(lines[0], "كل سنة وانت");
  assert.ok(lines.length >= 3);
  assert.ok(lines.every((l) => l.length * 10 <= 120));
});

test("sanitizeCardFilename removes unsafe filesystem characters and keeps Arabic names", () => {
  assert.equal(sanitizeCardFilename("أحمد / محمد:*?"), "HBD-أحمد-محمد.png");
  assert.equal(sanitizeCardFilename("   "), "HBD-card.png");
});

test("mergeConfirmedWishesDelta preserves unchanged wish references and counts new additions smoothly", () => {
  const w1 = { Name: "أحمد", Message: "كل سنة وانت طيب", MessageType: PUBLIC, Avatar: AVATARS[0].src, CardStyle: "Style1" as const };
  const w2 = { Name: "منة", Message: "عقبال سنين كتير", MessageType: PUBLIC, Avatar: AVATARS[1].src, CardStyle: "Style2" as const };
  const prev = [w2, w1];

  // Same items -> returns exact same array reference with changed=false
  const same = mergeConfirmedWishesDelta(prev, [{ ...w2 }, { ...w1 }]);
  assert.equal(same.changed, false);
  assert.equal(same.addedCount, 0);
  assert.equal(same.wishes, prev);

  // One new item prepended -> reuses w2 and w1 exact references
  const w3 = { Name: "سيف", Message: "عيد سعيد", MessageType: PUBLIC, Avatar: AVATARS[2].src, CardStyle: "Style3" as const };
  const updated = mergeConfirmedWishesDelta(prev, [w3, { ...w2 }, { ...w1 }]);
  assert.equal(updated.changed, true);
  assert.equal(updated.addedCount, 1);
  assert.equal(updated.wishes.length, 3);
  assert.equal(updated.wishes[0].Name, "سيف");
  assert.equal(updated.wishes[1], w2);
  assert.equal(updated.wishes[2], w1);
  assert.ok(wishIdentityKey(w1).includes("أحمد"));
});
