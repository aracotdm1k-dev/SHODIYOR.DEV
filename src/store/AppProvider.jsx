/* ============================================================
   Yagona holat ombori: Context + useReducer + localStorage.
   Har o'zgarishdan keyin ma'lumot brauzerda saqlanadi.
   ============================================================ */

import { createContext, useContext, useEffect, useReducer } from "react";
import { defaultDB } from "../data/seed.js";
import { DAYS, HOURS, classDays, normName, uid } from "../lib/helpers.js";
import { generateSchedule } from "../lib/scheduler.js";
import { DEFAULT_TEACHER_CODE } from "../lib/auth.js";

export const STORAGE_KEY = "smartmaktab.v2";

const AppContext = createContext(null);

/* Eski saqlangan ma'lumotni yangi seed bilan uyg'unlashtirish:
   sinflar ro'yxati o'zgargan bo'lsa jadval eskirgan hisoblanadi va
   tozalanadi, yetishmayotgan namunaviy testlar esa qo'shiladi. */
function normalize(saved) {
  const seed = defaultDB();
  let next = saved;

  const sameClasses =
    Array.isArray(saved.school.classes) &&
    saved.school.classes.length === seed.school.classes.length &&
    saved.school.classes.every((c, i) => c.id === seed.school.classes[i].id);

  if (!sameClasses) {
    next = {
      ...next,
      school: { ...next.school, classes: seed.school.classes, schedule: [], stats: null },
      journal: [],
    };
  }

  const list = Array.isArray(next.tests) ? next.tests : [];
  const seedById = new Map(seed.tests.map((t) => [t.id, t]));
  const known = new Set(list.map((t) => t.id));
  let testsChanged = false;

  // Namunaviy testlarni seed bilan sinxronlash: nom, fan va yangi savollar
  const merged = list.map((t) => {
    const fresh = seedById.get(t.id);
    if (!fresh) return t;

    const current = Array.isArray(t.questions) ? t.questions : [];
    const questionIds = new Set(current.map((q) => q.id));
    const extraQuestions = fresh.questions.filter((q) => !questionIds.has(q.id));
    const metaChanged = fresh.title !== t.title || fresh.subject !== t.subject;

    if (!metaChanged && !extraQuestions.length) return t;

    testsChanged = true;
    return {
      ...t,
      title: fresh.title,
      subject: fresh.subject,
      questions: extraQuestions.length ? [...current, ...extraQuestions] : current,
    };
  });

  // Yetishmayotgan namunaviy testlarni qo'shish
  const missing = seed.tests.filter((t) => !known.has(t.id));
  if (missing.length) {
    testsChanged = true;
    merged.push(...missing);
  }

  if (testsChanged) next = { ...next, tests: merged };

  /* Jadval eskirgan bo'lsa avtomatik qayta tuzamiz:
     • kuniga 6 soatga o'tilganda (eski 7 soatlik jadval);
     • 5–11-sinflar 6 kunga o'tganda (eski jadvalda shanba yo'q). */
  const schedule = Array.isArray(next.school.schedule) ? next.school.schedule : [];
  const lastDay = DAYS.length - 1;
  const missingSixthDay =
    schedule.length > 0 &&
    next.school.classes.some(
      (c) =>
        classDays(c).length === DAYS.length &&
        !schedule.some((x) => x.classId === c.id && x.day === lastDay)
    );
  if (schedule.some((x) => x.hour >= HOURS) || missingSixthDay) {
    const res = generateSchedule(next);
    next = {
      ...next,
      school: {
        ...next.school,
        schedule: res.ok ? res.schedule : [],
        stats: res.ok ? res.stats : null,
      },
    };
  }

  const students =
    Array.isArray(next.school.students) && next.school.students.length
      ? next.school.students
      : seed.school.students;

  /* Jurnal bir marta namunaviy yozuvlar bilan to'ldiriladi;
     foydalanuvchi ularni o'chirsa, qayta tiklanmaydi. */
  const meta = next.meta && typeof next.meta === "object" ? next.meta : {};
  let journal = Array.isArray(next.journal) ? next.journal : [];
  if (!meta.journalSeeded && journal.length === 0) journal = seed.journal;

  next = {
    ...next,
    school: { ...next.school, students },
    journal,
    meta: {
      ...meta,
      journalSeeded: true,
      teacherCode: meta.teacherCode || DEFAULT_TEACHER_CODE,
    },
    library: normalizeLibrary(next.library),
  };
  return next;
}

/* Kutubxona: o'quvchilar daftori va navbatlarni yangi formatga keltirish */
function normalizeLibrary(lib) {
  const source = lib && typeof lib === "object" ? lib : { books: [] };
  const borrowers = Array.isArray(source.borrowers) ? [...source.borrowers] : [];
  const byKey = new Map(borrowers.map((b) => [normName(b.name), b]));

  function ensure(name) {
    const key = normName(name);
    if (!key) return null;
    if (byKey.has(key)) return byKey.get(key);
    const fresh = { id: uid("br"), name: String(name).trim().replace(/\s+/g, " ") };
    borrowers.push(fresh);
    byKey.set(key, fresh);
    return fresh;
  }

  const books = (Array.isArray(source.books) ? source.books : []).map((b) => ({
    ...b,
    reservations: Array.isArray(b.reservations) ? b.reservations : [],
    loans: (Array.isArray(b.loans) ? b.loans : []).map((l) => {
      if (l.borrowerId) return l;
      const br = ensure(l.borrower);
      return { ...l, borrowerId: br ? br.id : "" };
    }),
  }));

  return { ...source, books, borrowers };
}

function loadDB() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.school && parsed.library && parsed.nav) return normalize(parsed);
    }
  } catch (e) {
    console.warn("Saqlangan ma'lumotni o'qib bo'lmadi:", e);
  }
  return defaultDB();
}

function reducer(state, action) {
  switch (action.type) {
    case "replace":
      return action.db;

    case "setSchedule":
      return {
        ...state,
        school: { ...state.school, schedule: action.schedule, stats: action.stats },
      };

    case "addTest":
      return { ...state, tests: [...state.tests, action.test] };

    case "addQuestion":
      return {
        ...state,
        tests: state.tests.map((t) =>
          t.id === action.testId ? { ...t, questions: [...t.questions, action.question] } : t
        ),
      };

    case "addQuestions":
      return {
        ...state,
        tests: state.tests.map((t) =>
          t.id === action.testId
            ? { ...t, questions: [...t.questions, ...action.questions] }
            : t
        ),
      };

    case "updateTest":
      return {
        ...state,
        tests: state.tests.map((t) => (t.id === action.testId ? { ...t, ...action.patch } : t)),
      };

    case "deleteTest":
      return {
        ...state,
        tests: state.tests.filter((t) => t.id !== action.testId),
        attempts: state.attempts.filter((a) => a.testId !== action.testId),
      };

    case "updateQuestion":
      return {
        ...state,
        tests: state.tests.map((t) =>
          t.id === action.testId
            ? {
                ...t,
                questions: t.questions.map((q) =>
                  q.id === action.questionId ? { ...q, ...action.patch } : q
                ),
              }
            : t
        ),
      };

    case "deleteQuestion":
      return {
        ...state,
        tests: state.tests.map((t) =>
          t.id === action.testId
            ? { ...t, questions: t.questions.filter((q) => q.id !== action.questionId) }
            : t
        ),
      };

    case "addAttempt":
      return { ...state, attempts: [action.attempt, ...state.attempts] };

    case "saveJournal": {
      const entry = action.entry;
      const same = (e) =>
        e.date === entry.date && e.classId === entry.classId && e.hour === entry.hour;
      const exists = state.journal.some(same);
      return {
        ...state,
        journal: exists
          ? state.journal.map((e) => (same(e) ? { ...entry, id: e.id } : e))
          : [entry, ...state.journal],
      };
    }

    case "deleteJournal":
      return { ...state, journal: state.journal.filter((e) => e.id !== action.id) };

    case "issueBook":
      return {
        ...state,
        library: {
          ...state.library,
          books: state.library.books.map((b) =>
            b.id === action.bookId
              ? {
                  ...b,
                  loans: [...b.loans, action.loan],
                  reservations: b.reservations.filter(
                    (r) => r.borrowerId !== action.loan.borrowerId
                  ),
                }
              : b
          ),
        },
      };

    case "addBorrower":
      if (
        state.library.borrowers.some(
          (b) => normName(b.name) === normName(action.borrower.name)
        )
      ) {
        return state;
      }
      return {
        ...state,
        library: {
          ...state.library,
          borrowers: [...state.library.borrowers, action.borrower],
        },
      };

    case "reserveBook":
      return {
        ...state,
        library: {
          ...state.library,
          books: state.library.books.map((b) =>
            b.id === action.bookId
              ? { ...b, reservations: [...b.reservations, action.reservation] }
              : b
          ),
        },
      };

    case "cancelReservation":
      return {
        ...state,
        library: {
          ...state.library,
          books: state.library.books.map((b) =>
            b.id === action.bookId
              ? {
                  ...b,
                  reservations: b.reservations.filter((r) => r.id !== action.reservationId),
                }
              : b
          ),
        },
      };

    case "returnBook":
      return {
        ...state,
        library: {
          ...state.library,
          books: state.library.books.map((b) =>
            b.id === action.bookId
              ? { ...b, loans: b.loans.filter((l) => l.id !== action.loanId) }
              : b
          ),
        },
      };

    case "addBook":
      return {
        ...state,
        library: { ...state.library, books: [...state.library.books, action.book] },
      };

    case "updateBook":
      return {
        ...state,
        library: {
          ...state.library,
          books: state.library.books.map((b) =>
            b.id === action.bookId ? { ...b, ...action.patch } : b
          ),
        },
      };

    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [db, dispatch] = useReducer(reducer, undefined, loadDB);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch (e) {
      console.warn("Saqlashda xatolik yuz berdi:", e);
    }
  }, [db]);

  return <AppContext.Provider value={{ db, dispatch }}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp faqat AppProvider ichida ishlatiladi");
  return ctx;
}
