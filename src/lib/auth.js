/* ============================================================
   Kirish yordamchilari: o'quvchi kodi, sessiya va o'qituvchi paroli.
   Diqqat: hamma narsa brauzerda saqlanadi — bu mahalliy nazorat,
   server tomonidagi haqiqiy himoya emas.
   ============================================================ */

export const SESSION_KEY = "smartmaktab.session";
export const DEFAULT_TEACHER_CODE = "maktab2026";

const CODE_SALT = "smartmaktab-2026";

/* O'quvchi uchun barqaror 4 xonali kod: id va ism asosida hisoblanadi */
export function studentCode(student) {
  if (!student || !student.id) return "";
  const src = CODE_SALT + "|" + student.id + "|" + student.name;
  let hash = 5381;
  for (let i = 0; i < src.length; i += 1) {
    hash = ((hash << 5) + hash + src.charCodeAt(i)) >>> 0;
  }
  return String(1000 + (hash % 9000));
}

export function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);
    if (!session || (session.role !== "student" && session.role !== "teacher")) return null;
    if (session.role === "student" && (!session.studentId || !session.classId)) return null;
    return session;
  } catch (e) {
    return null;
  }
}

export function saveSession(session) {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch (e) {
    console.warn("Sessiyani saqlab bo'lmadi:", e);
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch (e) {
    /* e'tiborsiz */
  }
}
