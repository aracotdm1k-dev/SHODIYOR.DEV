/* ============================================================
   Umumiy yordamchilar: sana, id, rang, kitob hisoblari
   ============================================================ */

export const DAYS = ["Dushanba", "Seshanba", "Chorshanba", "Payshanba", "Juma", "Shanba"];
export const HOURS = 6; // kuniga 6 soat dars
export const SIX_DAY_FROM = 5; // 5-sinfdan 11-sinfgacha haftada 6 kun

/* Sinf raqami: "c-5" → 5 */
export function classGrade(cls) {
  const explicit = Number(cls?.grade);
  if (explicit) return explicit;
  const m = String(cls?.id || "").match(/\d+/);
  return m ? Number(m[0]) : 0;
}

/* Sinfning dars kunlari: 5–11-sinflar shanba bilan, 1–4-sinflar 5 kun */
export function classDays(cls) {
  return classGrade(cls) >= SIX_DAY_FROM ? DAYS : DAYS.slice(0, DAYS.length - 1);
}
export const LOAN_DAYS = 14;

export function uid(prefix) {
  return prefix + "-" + Math.random().toString(36).slice(2, 9);
}

/* Takrorlanadigan (seed'li) tasodifiy sonlar generatori */
export function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function isoDate(d) {
  return (
    d.getFullYear() +
    "-" +
    String(d.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(d.getDate()).padStart(2, "0")
  );
}

export function todayISO() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return isoDate(d);
}

export function addDays(iso, n) {
  const d = new Date(iso + "T00:00:00");
  d.setDate(d.getDate() + n);
  return isoDate(d);
}

export function fmtDate(iso) {
  const p = iso.split("-");
  return p[2] + "." + p[1] + "." + p[0];
}

export function daysLeft(iso) {
  const a = new Date(iso + "T00:00:00").getTime();
  const b = new Date(todayISO() + "T00:00:00").getTime();
  return Math.round((a - b) / 86400000);
}

/* Matndan barqaror rang ohangi (0-360) */
export function hueOf(text) {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) % 360;
  return h;
}

export const availableOf = (book) => book.copies - book.loans.length;
export const overdueOf = (book) =>
  book.loans.filter((l) => l.due < todayISO()).length;

/* ---------- Dars vaqtlari (jonli kun tartibi uchun) ---------- */
export const LESSON_SLOTS = [
  { start: "08:30", end: "09:15" },
  { start: "09:25", end: "10:10" },
  { start: "10:20", end: "11:05" },
  { start: "11:15", end: "12:00" },
  { start: "12:10", end: "12:55" },
  { start: "13:05", end: "13:50" },
];

export function minutesOfDay(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export function todayWeekday() {
  const d = new Date().getDay(); // 0 — yakshanba
  return d >= 1 && d <= 6 ? d - 1 : -1;
}

/* ---------- Baho va jarima ---------- */
export const FINE_PER_DAY = 1000; // so'm / kechikkan kun

export function gradeOf(pct) {
  if (pct >= 86) return 5;
  if (pct >= 71) return 4;
  if (pct >= 56) return 3;
  return 2;
}

export function fineOf(loan) {
  const late = -daysLeft(loan.due);
  return late > 0 ? late * FINE_PER_DAY : 0;
}

export function normName(name) {
  return String(name || "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}
