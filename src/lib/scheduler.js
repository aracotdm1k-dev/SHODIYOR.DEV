/* ============================================================
   MODUL 1 — Dars jadvali optimizatori (sof funksiyalar)
   Yondashuv: darslarni "graf bo'yash" kabi joylashtirish +
   tasodifiy qayta urinish (restart).
   Qattiq cheklovlar:
     • bitta sinfda bir vaqtda bitta dars
     • bitta o'qituvchi bir vaqtda bitta joyda
     • bitta xona bir vaqtda bitta dars uchun
     • bir famdan kuniga ko'pi bilan 2 dars
   ============================================================ */

import { DAYS, HOURS, classDays, mulberry32 } from "./helpers.js";

export const MAX_ATTEMPTS = 80;

/* Sinf × fan soatlaridan dars ro'yxatini tuzish */
export function buildLessonList(db) {
  const s = db.school;
  const lessons = [];
  s.classes.forEach((cls, ci) => {
    s.subjects.forEach((sub) => {
      const pool = s.teachers.filter((t) => t.subjectId === sub.id);
      if (!pool.length) return;
      const teacher = pool[ci % pool.length]; // sinflarni o'qituvchilarga teng taqsimlash
      for (let k = 0; k < sub.hours; k++) {
        lessons.push({ classId: cls.id, subjectId: sub.id, teacherId: teacher.id });
      }
    });
  });
  return lessons;
}

function pickRoom(db, subjectId, day, hour, roomBusy, rand) {
  const sub = db.school.subjects.find((x) => x.id === subjectId);
  const rooms = db.school.rooms;
  if (!rooms.length) return { id: "", name: "—" };

  // 1) Fan uchun maxsus xona (fizika, kimyo, kompyuter, sport)
  if (sub && sub.room) {
    const pref = rooms.find((r) => r.id === sub.room);
    if (pref && !roomBusy.has(pref.id + "|" + day + "|" + hour)) return pref;
  }
  // 2) Bo'sh xonalardan biri
  const free = rooms.filter((r) => !roomBusy.has(r.id + "|" + day + "|" + hour));
  if (!free.length) return null;
  return free[Math.floor(rand() * free.length)];
}

function tryBuild(db, lessons, seed) {
  const rand = mulberry32(seed * 7919);
  const classBusy = new Set();
  const teacherBusy = new Set();
  const roomBusy = new Set();
  const subjPerDay = {};
  const classDayLoad = {};
  const schedule = [];
  /* 5–11-sinflar 6 kun, 1–4-sinflar 5 kun o'qiydi */
  const dayCount = new Map(db.school.classes.map((c) => [c.id, classDays(c).length]));

  for (const lesson of lessons) {
    // 1. Bo'sh kataklarni yig'ish
    const candidates = [];
    for (let d = 0; d < (dayCount.get(lesson.classId) || DAYS.length); d++) {
      for (let h = 0; h < HOURS; h++) {
        if (classBusy.has(lesson.classId + "|" + d + "|" + h)) continue;
        if (teacherBusy.has(lesson.teacherId + "|" + d + "|" + h)) continue;
        if ((subjPerDay[lesson.classId + "|" + lesson.subjectId + "|" + d] || 0) >= 2) continue;
        candidates.push({ d, h });
      }
    }
    if (!candidates.length) return null;

    // 2. Kunlar bo'yicha yukni tenglashtirish
    let bestLoad = Infinity;
    for (const c of candidates) {
      const l = classDayLoad[lesson.classId + "|" + c.d] || 0;
      if (l < bestLoad) bestLoad = l;
    }
    const top = candidates.filter(
      (c) => (classDayLoad[lesson.classId + "|" + c.d] || 0) === bestLoad
    );

    // 3. Teng nomzodlar orasida tasodifiy tartib (seed'li)
    for (let i2 = top.length - 1; i2 > 0; i2--) {
      const j = Math.floor(rand() * (i2 + 1));
      [top[i2], top[j]] = [top[j], top[i2]];
    }

    // 4. Xonasi bo'sh birinchi variantni tanlash
    let placed = false;
    for (const cand of top) {
      const room = pickRoom(db, lesson.subjectId, cand.d, cand.h, roomBusy, rand);
      if (!room) continue;

      classBusy.add(lesson.classId + "|" + cand.d + "|" + cand.h);
      teacherBusy.add(lesson.teacherId + "|" + cand.d + "|" + cand.h);
      if (room.id) roomBusy.add(room.id + "|" + cand.d + "|" + cand.h);

      const sk = lesson.classId + "|" + lesson.subjectId + "|" + cand.d;
      subjPerDay[sk] = (subjPerDay[sk] || 0) + 1;
      const dk = lesson.classId + "|" + cand.d;
      classDayLoad[dk] = (classDayLoad[dk] || 0) + 1;

      schedule.push({
        classId: lesson.classId,
        subjectId: lesson.subjectId,
        teacherId: lesson.teacherId,
        roomId: room.id,
        day: cand.d,
        hour: cand.h,
      });
      placed = true;
      break;
    }
    if (!placed) return null; // bu urinish muvaffaqiyatsiz → qaytadan
  }
  return schedule;
}

export function generateSchedule(db, seedOffset = 0) {
  const t0 = performance.now();
  const lessons = buildLessonList(db);
  if (!lessons.length) return { ok: false, message: "Dars ro'yxati bo'sh" };

  // Eng band o'qituvchilarning darslarini birinchi joylashtiramiz
  const load = {};
  lessons.forEach((l) => {
    load[l.teacherId] = (load[l.teacherId] || 0) + 1;
  });
  lessons.sort(
    (a, b) =>
      load[b.teacherId] - load[a.teacherId] || a.classId.localeCompare(b.classId)
  );

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const schedule = tryBuild(db, lessons, attempt + seedOffset * 97);
    if (schedule) {
      const ms = Math.round(performance.now() - t0);
      return {
        ok: true,
        schedule,
        ms,
        attempts: attempt,
        lessons: schedule.length,
        stats: { ms, attempts: attempt, lessons: schedule.length },
      };
    }
  }
  return {
    ok: false,
    message: "Mos jadval topilmadi — fan soatlarini kamaytirib ko'ring",
  };
}

/* ---------- konfliktlarni tekshirish ---------- */
export function findConflicts(schedule) {
  if (!schedule || !schedule.length) return [];
  const groups = { teacher: {}, room: {}, class: {} };
  const conflicts = [];

  schedule.forEach((x) => [
    ["teacher", x.teacherId],
    ["room", x.roomId],
    ["class", x.classId],
  ].forEach(([type, id]) => {
    if (!id) return;
    const key = id + "|" + x.day + "|" + x.hour;
    groups[type][key] = groups[type][key] || [];
    groups[type][key].push(x);
  }));

  Object.keys(groups).forEach((type) => {
    Object.keys(groups[type]).forEach((key) => {
      if (groups[type][key].length > 1)
        conflicts.push({ type, key, items: groups[type][key] });
    });
  });
  return conflicts;
}

export const CONFLICT_LABELS = {
  teacher: "o'qituvchi bir vaqtda ikki darsda",
  room: "xona ikki darsga berilgan",
  class: "sinfda bir vaqtda ikki dars",
};

/* ---------- sifat ko'rsatkichlari ---------- */
export const TEACHER_NORM = 20; // haftalik me'yoriy soat

export function scheduleMetrics(schedule) {
  const conflicts = findConflicts(schedule).length;

  // O'qituvchilardagi «deraza» (ikki dars orasidagi bo'sh soatlar)
  const teacherSlots = {};
  schedule.forEach((x) => {
    const key = x.teacherId + "|" + x.day;
    (teacherSlots[key] = teacherSlots[key] || []).push(x.hour);
  });
  let gaps = 0;
  Object.values(teacherSlots).forEach((hours) => {
    const uniq = [...new Set(hours)].sort((a, b) => a - b);
    for (let i = 1; i < uniq.length; i++) gaps += Math.max(0, uniq[i] - uniq[i - 1] - 1);
  });

  // Bir kunda bir fanning takrorlanishi (2 dan ko'p)
  const subjectDays = {};
  schedule.forEach((x) => {
    const key = x.classId + "|" + x.subjectId + "|" + x.day;
    subjectDays[key] = (subjectDays[key] || 0) + 1;
  });
  const doubles = Object.values(subjectDays).filter((n) => n > 1).length;

  // Sinf kunlik yukining notekisligi (eng band va eng bo'sh kun farqi)
  const classDays = {};
  schedule.forEach((x) => {
    const key = x.classId + "|" + x.day;
    classDays[key] = (classDays[key] || 0) + 1;
  });
  const perClass = {};
  Object.entries(classDays).forEach(([key, n]) => {
    const [classId, day] = key.split("|");
    if (!perClass[classId]) perClass[classId] = { min: Infinity, max: 0 };
    perClass[classId].min = Math.min(perClass[classId].min, n);
    perClass[classId].max = Math.max(perClass[classId].max, n);
  });
  const spread = Object.values(perClass).reduce(
    (s, v) => s + (v.max - (v.min === Infinity ? 0 : v.min)),
    0
  );

  const score = conflicts * 1000 + gaps * 2 + doubles * 5 + spread * 3;
  return { conflicts, gaps, doubles, spread, score };
}

/* Bir nechta mustaqil variant tuzib, ball bo'yicha saralash */
export function generateVariants(db, count = 4) {
  const variants = [];
  for (let i = 0; i < count; i++) {
    const res = generateSchedule(db, i * 131);
    if (!res.ok) continue;
    variants.push({
      id: "v" + (i + 1),
      schedule: res.schedule,
      ms: res.ms,
      attempts: res.attempts,
      metrics: scheduleMetrics(res.schedule),
    });
  }
  variants.sort((a, b) => a.metrics.score - b.metrics.score);
  return variants;
}

/* Bitta sinf ichidagi ikki darsni almashtirish (yangi massiv qaytaradi) */
export function swapLessons(schedule, a, b) {
  const A = schedule.find(
    (x) => x.classId === a.classId && x.day === a.day && x.hour === a.hour
  );
  const B = schedule.find(
    (x) => x.classId === b.classId && x.day === b.day && x.hour === b.hour
  );
  if (!A || !B || A.classId !== B.classId) {
    return { ok: false, message: "Faqat bitta sinf ichidagi ikki darsni almashtirish mumkin" };
  }
  const next = schedule.map((x) => {
    if (x === A) return { ...x, day: B.day, hour: B.hour };
    if (x === B) return { ...x, day: A.day, hour: A.hour };
    return x;
  });
  return { ok: true, schedule: next };
}
