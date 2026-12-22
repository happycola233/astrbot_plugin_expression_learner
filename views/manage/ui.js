// Small helpers for the pages. 读空气 and 表达学习 use the same file.

export const $ = (id) => document.getElementById(id);

// ---- text ----

export function esc(value) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch],
  );
}

export const literal = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function highlight(text, query) {
  const words = query.split(/\s+/).filter(Boolean);
  if (!words.length) return esc(text);
  return String(text)
    .split(new RegExp(`(${words.map(literal).join("|")})`, "gi"))
    .map((piece, index) => (index % 2 ? `<mark>${esc(piece)}</mark>` : esc(piece)))
    .join("");
}

// ---- times and numbers ----

const pad = (number) => String(number).padStart(2, "0");

export function clock(seconds) {
  const date = new Date(seconds * 1000);
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function dayName(seconds) {
  const date = new Date(seconds * 1000);
  const midnight = new Date().setHours(0, 0, 0, 0);
  const days = Math.round((midnight - new Date(date).setHours(0, 0, 0, 0)) / 86400000);
  if (days === 0) return "今天";
  if (days === 1) return "昨天";
  const year = date.getFullYear() === new Date().getFullYear() ? "" : `${date.getFullYear()} 年 `;
  return `${year}${date.getMonth() + 1} 月 ${date.getDate()} 日`;
}

// "2026-12-18" to "今天" or "12 月 18 日".
export const dayLabel = (key) => dayName(new Date(`${key}T12:00:00`).getTime() / 1000);

export function ago(seconds) {
  if (!seconds) return "—";
  const diff = Date.now() / 1000 - seconds;
  if (diff < 60) return "刚刚";
  if (diff < 3600) return `${Math.floor(diff / 60)} 分钟前`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} 小时前`;
  return `${Math.floor(diff / 86400)} 天前`;
}

export const fullTime = (seconds) => (seconds ? new Date(seconds * 1000).toLocaleString("zh-CN", { hour12: false }) : "");

// A number and its unit apart, as the unit is drawn smaller.
export function split(number) {
  if (!number) return ["0", ""];
  if (number < 10000) return [number.toLocaleString("zh-CN"), ""];
  return [(number / 10000).toFixed(number < 1000000 ? 1 : 0), "万"];
}

export const amount = (number) => split(number).join(" ").trim();
export const percent = (share) => `${share > 0 && share < 0.01 ? "不到 1" : Math.round(share * 100)}%`;

// Round up to a scale whose half is a whole number.
export function niceTop(value) {
  const step = 10 ** Math.floor(Math.log10(Math.max(value, 1)));
  return Math.max(4, [1, 2, 4, 6, 8, 10].map((factor) => factor * step).find((top) => top >= value));
}

// ---- pieces of a page ----

export const icon = (name) => `<svg class="ico" aria-hidden="true"><use href="#i-${name}" /></svg>`;

export const segmented = (name, options, value, label = "") =>
  `<div class="segmented" role="group"${label ? ` aria-label="${label}"` : ""}>${options
    .map(
      ([key, text]) =>
        `<button type="button" data-do="${name}" data-value="${esc(key)}" aria-pressed="${key === value}">${esc(text)}</button>`,
    )
    .join("")}</div>`;

export const empty = (title, text, symbol = "") =>
  `<div class="empty">${symbol ? icon(symbol) : ""}<strong>${esc(title)}</strong>${text ? `<p>${esc(text)}</p>` : ""}</div>`;

export const searchBox = (id, value, placeholder) =>
  `<label class="search">${icon("search")}<input id="${id}" type="search" value="${esc(value)}" placeholder="${placeholder}" aria-label="${placeholder}" /></label>`;

export const skeleton = (rows) => `<div class="card skeleton">${"<i></i>".repeat(rows)}</div>`;
export const spinner = `<span class="spin" role="status" aria-label="正在加载"></span>`;

// The letter shows until the picture from QQ is there, or if it never comes.
const loaded = new Set();
const portrait = (letter, source) =>
  `<span class="avatar${loaded.has(source) ? " seen" : ""}" aria-hidden="true">${esc(letter)}${
    source ? `<img src="${source}" alt="" referrerpolicy="no-referrer" />` : ""
  }</span>`;
const isNumber = (id) => /^[1-9]\d{4,11}$/.test(id);

export const avatar = (name, uid) =>
  portrait([...name][0] || "?", isNumber(uid) ? `https://q1.qlogo.cn/g?b=qq&nk=${uid}&s=100` : "");
export const groupAvatar = (name, id) =>
  portrait([...name][0] || "群", isNumber(id) ? `https://p.qlogo.cn/gh/${id}/${id}/100` : "");

document.addEventListener(
  "load",
  ({ target }) => {
    if (!target.matches?.(".avatar img")) return;
    // Some pictures are see-through, and the letter would be seen behind them.
    loaded.add(target.getAttribute("src"));
    target.parentElement.classList.add("seen");
  },
  true,
);
document.addEventListener(
  "error",
  ({ target }) => {
    if (target.matches?.(".avatar img, .poke img")) target.remove();
  },
  true,
);

// ---- telling how it went ----

let toastTimer = null;
export function toast(message, bad = false) {
  const box = $("toast");
  // An open dialog covers everything outside of it.
  (document.querySelector("dialog[open]") || document.body).append(box);
  box.innerHTML = `${icon(bad ? "alert" : "check")}<span>${esc(message)}</span>`;
  box.classList.toggle("bad", bad);
  box.hidden = true;
  void box.offsetWidth;
  box.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (box.hidden = true), bad ? 6000 : 2800);
}

// Run something that talks to the server, with the button showing it.
export async function attempt(button, work) {
  button?.classList.add("busy");
  if (button) button.disabled = true;
  try {
    return await work();
  } catch (error) {
    toast(error?.message || String(error), true);
    return undefined;
  } finally {
    button?.classList.remove("busy");
    if (button) button.disabled = false;
  }
}

export async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // The page runs in a frame that may not reach the clipboard directly.
    const box = document.createElement("textarea");
    box.value = text;
    (document.querySelector("dialog[open]") || document.body).append(box);
    box.select();
    const done = document.execCommand("copy");
    box.remove();
    if (!done) return toast("复制不了，请手动选中", true);
  }
  toast("已复制");
}

// ---- dialog ----

let dialogDone = null;
export function openDialog({ title, body, foot = "", wide = false, onClose = null }) {
  $("dialog-title").textContent = title;
  $("dialog-body").innerHTML = body;
  $("dialog-foot").innerHTML = foot;
  $("dialog-foot").hidden = !foot;
  $("dialog").classList.toggle("wide", wide);
  dialogDone = onClose;
  if (!$("dialog").open) $("dialog").showModal();
}

// The page runs in a sandboxed frame where confirm() is blocked.
export function confirmDialog(title, body, ok, tone = "primary") {
  return new Promise((resolve) => {
    openDialog({
      title,
      body: `<p>${esc(body)}</p>`,
      foot: `<button class="btn subtle" type="button" data-do="close-dialog">取消</button>
        <button class="btn ${tone}" type="button" data-do="confirm">${esc(ok)}</button>`,
      onClose: (value) => resolve(value === "ok"),
    });
  });
}

export const dialogActions = {
  "close-dialog": () => $("dialog").close(),
  confirm: () => $("dialog").close("ok"),
};

$("dialog").addEventListener("close", () => {
  const done = dialogDone;
  const value = $("dialog").returnValue;
  dialogDone = null;
  $("dialog").returnValue = "";
  done?.(value);
});

for (const dialog of document.querySelectorAll("dialog")) {
  // A press on the backdrop lands on the <dialog> element itself.
  dialog.addEventListener("pointerdown", (event) => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    const inside =
      event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
    if (!inside) dialog.close();
  });
}

// ---- tooltip ----

function placeTip(target) {
  const tip = $("tip");
  tip.replaceChildren(
    ...target.dataset.tip.split("\n").map((line, index) => {
      const row = document.createElement(index ? "span" : "strong");
      row.textContent = line;
      return row;
    }),
  );
  // An open dialog covers everything outside of it.
  (target.closest("dialog") || document.body).append(tip);
  tip.hidden = false;
  const box = target.getBoundingClientRect();
  const left = Math.min(Math.max(8, box.left + box.width / 2 - tip.offsetWidth / 2), innerWidth - tip.offsetWidth - 8);
  const above = box.top - tip.offsetHeight - 8;
  tip.style.left = `${left}px`;
  tip.style.top = `${above > 8 ? above : box.bottom + 8}px`;
}

for (const type of ["pointerover", "focusin"]) {
  document.addEventListener(type, (event) => {
    const target = event.target.closest?.("[data-tip]");
    if (target) placeTip(target);
    else $("tip").hidden = true;
  });
}
document.addEventListener("scroll", () => ($("tip").hidden = true), true);
document.documentElement.addEventListener("pointerleave", () => ($("tip").hidden = true));
