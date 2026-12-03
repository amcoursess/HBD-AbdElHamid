const CFG = { api: "https://abdelhamid-hbd.abdelhamidmabm.workers.dev/", page: 12, refreshMs: 60000 };

const AVATARS = [
  ["https://i.ibb.co/x8P7TXJ4/man-avatar-animation-gif-download-10059473.gif", "شاب"],
  ["https://i.ibb.co/35FhtxtL/girl-avatar-animation-gif-download-10059480.gif", "بنوتة"],
  ["https://i.ibb.co/TBzc3Mdn/young-man-animation-gif-download-10059471.gif", "بروفايل"],
  ["https://i.ibb.co/PZB9326L/young-woman-animation-gif-download-10059470.gif", "شابة"],
  ["https://i.ibb.co/KjKBsfwV/boy-animation-gif-download-5299294.gif", "ولد"],
  ["https://i.ibb.co/zT59JRtt/guy-in-glasses-animation-gif-download-7974743.gif", "كاجوال"],
  ["https://i.ibb.co/hRLK58j5/man-animation-gif-download-7388450.gif", "رسمي"],
  ["https://i.ibb.co/pjXQzGYy/female-animation-gif-download-7388447.gif", "سيدة"],
  ["https://i.ibb.co/4nk11WLc/confused-beard-man-animation-gif-download-7040219.gif", "مفكر"],
  ["https://i.ibb.co/gb8HQ65L/happy-man-animation-gif-download-7040224.gif", "فرحان"],
  ["https://i.ibb.co/Nd2HyjBB/man-with-winkle-eye-animation-gif-download-7040222.gif", "رايق"],
  ["https://i.ibb.co/zhn7WG32/cute-little-girl-animation-gif-download-7974740.gif", "صغيرة"],
  ["https://i.ibb.co/xKG8PYrn/girl-animation-gif-download-7974742.gif", "أنيقة"],
  ["https://i.ibb.co/kgGGYRhx/crying-girl-animation-gif-download-7040218.gif", "متأثرة"],
];
// الـ id لازم يفضل زي ما هو عشان التهاني القديمة في الشيت تظهر بنفس الشكل
const STYLES = [
  ["Style1", "ذهبي ملكي"], ["Style2", "أزرق عميق"], ["Style3", "احتفالي"], ["Style4", "زمردي فاخر"], ["Style5", "وردي راقي"],
  ["Style6", "بنفسجي ساحر"], ["Style7", "نيون حديث"], ["Style8", "كلاسيكي أنيق"], ["Style9", "برونزي دافئ"], ["Style10", "أحمر ملكي"],
];
const SECRET = "رسالة سرية", PUBLIC = "رسالة عامة";

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const safeImg = (u) => (/^https?:\/\//.test(u || "") ? u : AVATARS[0][0]);
const safeStyle = (id) => (STYLES.some((s) => s[0] === id) ? id : "Style1");

let all = [], view = [], shown = CFG.page, query = "", loaded = false;
const pick = { avatar: AVATARS[0][0], style: "Style1", type: PUBLIC };

const paper = (m) => `<div class="paper c-${safeStyle(m.CardStyle || m.style)}">
  <div class="who"><img class="av" src="${esc(safeImg(m.Avatar || m.avatar))}" alt="" crossorigin="anonymous">
  <div><b>${esc(m.Name) || "فاعل خير"}</b><small>${esc(m.MessageType || m.type) || PUBLIC}</small></div></div>
  <p>${esc(m.Message) || "كل سنة وانت طيب!"}</p></div>`;

function toast(t) {
  const el = $("#toast");
  el.textContent = t; el.classList.add("on");
  clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("on"), 3800);
}
function burst(big) {
  if (!window.confetti) return;
  const colors = ["#FF5E4D", "#FFC233", "#2EC4A0", "#6CB8FF", "#FF8FB8"];
  confetti({ particleCount: big ? 160 : 90, spread: 90, origin: { y: 0.65 }, colors, zIndex: 9999 });
  if (big) setTimeout(() => confetti({ particleCount: 80, angle: 120, spread: 70, origin: { x: 1, y: 0.7 }, colors, zIndex: 9999 }), 200);
}

/* ---------- الحيطة ---------- */
function render() {
  const q = query.trim().toLowerCase();
  view = q ? all.filter((m) => `${m.Name} ${m.Message}`.toLowerCase().includes(q)) : all;
  const grid = $("#grid"), empty = $("#empty");
  grid.innerHTML = view.slice(0, shown).map((m, i) => `<article class="card" role="button" tabindex="0" data-i="${i}" aria-label="تهنئة من ${esc(m.Name)}">${paper(m)}</article>`).join("");
  $("#count").textContent = all.length ? `(${all.length})` : "";
  $("#heroCount").textContent = all.length ? `${all.length} تهنئة وصلتني` : "شوف التهنئات";
  $("#more").hidden = view.length <= shown;
  empty.hidden = view.length > 0;
  if (!view.length) {
    empty.innerHTML = q ? "مفيش تهنئة بالاسم أو الكلمة دي." : "لسه مفيش تهاني. كون أول واحد يكتب.";
    if (!q) empty.innerHTML += `<br><a class="btn" href="#write">اكتب تهنئتك</a>`;
  }
}
function skeleton() { $("#grid").innerHTML = '<div class="skel"></div>'.repeat(3); }
function showError() {
  const e = $("#empty");
  $("#grid").innerHTML = ""; e.hidden = false;
  e.innerHTML = 'مقدرناش نحمّل التهنئات. اتأكد من النت وجرّب تاني.<br><button class="btn" id="retry" type="button">حاول تاني</button>';
  $("#retry").onclick = () => { skeleton(); $("#empty").hidden = true; load(); };
}
async function load(quiet) {
  try {
    const r = await fetch(CFG.api);
    const d = await r.json();
    if (!Array.isArray(d)) throw new Error("bad data");
    const pub = d.filter((m) => m.Message && !/سرية|secret/i.test(m.MessageType || m.type || "")).reverse();
    if (!quiet || pub.length !== all.length) { all = pub; render(); }
    loaded = true;
  } catch (err) {
    console.error(err);
    if (!loaded) showError();
  }
}

$("#q").oninput = (e) => { query = e.target.value; shown = CFG.page; render(); };
$("#more").onclick = () => { shown += CFG.page; render(); };

/* ---------- نافذة العرض + تحميل صورة ---------- */
const dlg = $("#viewer");
function openCard(i) {
  const m = view[i]; if (!m) return;
  $("#viewBody").innerHTML = paper(m);
  dlg.showModal();
}
$("#grid").onclick = (e) => { const c = e.target.closest(".card"); if (c) openCard(+c.dataset.i); };
$("#grid").onkeydown = (e) => {
  if (e.key !== "Enter" && e.key !== " ") return;
  const c = e.target.closest(".card"); if (c) { e.preventDefault(); openCard(+c.dataset.i); }
};
$("#close").onclick = () => dlg.close();
dlg.onclick = (e) => { if (e.target === dlg) dlg.close(); };
$("#dl").onclick = async (e) => {
  const btn = e.currentTarget, old = btn.textContent;
  btn.disabled = true; btn.textContent = "ثواني…";
  try {
    if (!window.html2canvas) await new Promise((ok, no) => {
      const s = document.createElement("script");
      s.src = "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js";
      s.onload = ok; s.onerror = no; document.head.appendChild(s);
    });
    const canvas = await html2canvas($("#viewBody .paper"), { useCORS: true, scale: 2, backgroundColor: null, logging: false });
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `HBD-${($("#viewBody b").textContent || "card").trim()}.png`;
    a.click();
  } catch (err) {
    toast("التحميل فشل. جرّب تاني أو خد سكرين شوت.");
  }
  btn.disabled = false; btn.textContent = old;
};

/* ---------- الفورم ---------- */
const avBox = $("#avatars"), stBox = $("#styles");
avBox.innerHTML = AVATARS.map(([src, label], i) =>
  `<button type="button" data-src="${src}" aria-label="${label}" aria-pressed="${i === 0}"><img src="${src}" alt="" loading="lazy" decoding="async" crossorigin="anonymous"></button>`).join("");
stBox.innerHTML = STYLES.map(([id, name], i) =>
  `<button type="button" class="c-${id}" data-id="${id}" aria-label="${name}" title="${name}" aria-pressed="${i === 0}"></button>`).join("");

function group(box, attr, key, after) {
  box.onclick = (e) => {
    const b = e.target.closest("button"); if (!b) return;
    box.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    pick[key] = b.dataset[attr]; after && after(); preview();
  };
}
const styleLabel = () => ($("#styleName").textContent = STYLES.find((s) => s[0] === pick.style)[1]);
group(avBox, "src", "avatar");
group(stBox, "id", "style", styleLabel);
group($("#type"), "v", "type", () => {
  pick.type = pick.type === "secret" ? SECRET : PUBLIC;
  $("#typeHint").textContent = pick.type === SECRET ? "هتوصل لعبحميد بس، ومش هتظهر على الحيطة." : "هتظهر على الحيطة لكل الزوار.";
});

function preview() {
  $("#pv").innerHTML = paper({
    Name: $("#name").value.trim() || "اسمك هنا", Message: $("#msg").value.trim() || "تهنئتك هتظهر هنا وانت بتكتب…",
    Avatar: pick.avatar, CardStyle: pick.style, MessageType: pick.type,
  });
  $("#len").textContent = $("#msg").value.length;
}
$("#name").oninput = $("#msg").oninput = preview;

$("#form").onsubmit = async (e) => {
  e.preventDefault();
  const btn = $("#send");
  const payload = { Name: $("#name").value.trim(), Message: $("#msg").value.trim(), MessageType: pick.type, Avatar: pick.avatar, CardStyle: pick.style };
  if (!payload.Name || !payload.Message) return;
  btn.disabled = true; btn.textContent = "جاري الإرسال…";
  try {
    await fetch(CFG.api, { method: "POST", body: JSON.stringify(payload), mode: "no-cors", headers: { "Content-Type": "application/json" } });
    burst(true);
    $("#msg").value = ""; $("#name").value = ""; preview();
    if (pick.type === SECRET) toast("وصلت رسالتك السرية. شكراً ليك!");
    else {
      all.unshift(payload); query = ""; $("#q").value = ""; render();
      toast("وصلت تهنئتك وبقت على الحيطة. شكراً ليك!");
      setTimeout(() => $("#wall").scrollIntoView(), 700);
    }
  } catch (err) {
    toast("التهنئة ماتبعتتش. اتأكد من النت وجرّب تاني.");
  }
  btn.disabled = false; btn.textContent = "ابعت التهنئة";
};

/* ---------- الشمعة ---------- */
$("#candle").onclick = (e) => {
  const c = e.currentTarget;
  if (c.classList.contains("out")) return;
  c.classList.add("out"); burst(true);
  toast("طفّيتها! تمنّى أمنية وسيب لي تهنئتك.");
  setTimeout(() => c.classList.remove("out"), 5000);
};

/* ---------- تشغيل ---------- */
$("#yr").textContent = new Date().getFullYear();
styleLabel(); preview(); skeleton(); load();
setInterval(() => load(true), CFG.refreshMs);
