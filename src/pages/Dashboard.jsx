/* ============================================================
   Bosh sahifa — maktab pasporti, «Bugun» rejimi, jonli
   ko'rsatkichlar, modul kartalari va boshlash yo'riqnomasi.
   ============================================================ */

import { useEffect, useMemo, useState } from "react";
import { useApp } from "../store/AppProvider.jsx";
import { findConflicts } from "../lib/scheduler.js";
import {
  DAYS,
  LESSON_SLOTS,
  fmtDate,
  minutesOfDay,
  overdueOf,
  todayISO,
} from "../lib/helpers.js";

const STEPS = [
  {
    title: "Jadvalni tuzing",
    text: "«Dars jadvali» bo'limida tugmani bosing — dastur 11 sinf uchun haftalik jadvalni o'zi tuzadi.",
  },
  {
    title: "Test o'tkazing",
    text: "Har bir fandan 15 savolli test bor. O'quvchi ismini yozib, 5 daqiqada yechish mumkin.",
    studentsOnly: true,
  },
  {
    title: "Yo'lni toping",
    text: "«Navigatsiya»da qayerdan va qayerga ketishni tanlang — eng qisqa yo'l chiziladi.",
  },
  {
    title: "Jurnalni yuriting",
    text: "«Jurnal»da sinf va darsni tanlab, davomat va baholarni belgilang — statistika o'zi hisoblanadi.",
  },
  {
    title: "Kitob bering",
    text: "«Kutubxona»da o'quvchiga kitob bering; qaytarish muddati va kechikishlar kuzatiladi.",
  },
];

export default function Dashboard({ onGo, isTeacher = false }) {
  const { db } = useApp();

  const [now, setNow] = useState(() => new Date());
  const [todayClass, setTodayClass] = useState("");

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);

  const todayClassId = db.school.classes.some((c) => c.id === todayClass)
    ? todayClass
    : db.school.classes[0]?.id || "";

  /* «Bugun» rejimi: hozirgi va keyingi dars */
  const today = useMemo(() => {
    const subjects = new Map(db.school.subjects.map((s) => [s.id, s]));
    const teachers = new Map(db.school.teachers.map((t) => [t.id, t]));
    const rooms = new Map(db.school.rooms.map((r) => [r.id, r]));

    const weekday = now.getDay() - 1; // 0 — dushanba, -1 — dam olish
    const minutes = now.getHours() * 60 + now.getMinutes();
    const slotOf = (h) => LESSON_SLOTS[h] || LESSON_SLOTS[LESSON_SLOTS.length - 1];

    const lessons = db.school.schedule
      .filter((x) => x.classId === todayClassId && x.day === weekday)
      .sort((a, b) => a.hour - b.hour)
      .map((x) => {
        const slot = slotOf(x.hour);
        return {
          ...x,
          subject: subjects.get(x.subjectId)?.name || "?",
          teacher: teachers.get(x.teacherId)?.name || "—",
          room: rooms.get(x.roomId)?.name || "—",
          slot,
          start: minutesOfDay(slot.start),
          end: minutesOfDay(slot.end),
        };
      });

    const current = lessons.find((l) => minutes >= l.start && minutes < l.end) || null;
    const next = lessons.find((l) => l.start > minutes) || null;

    return { weekday, minutes, lessons, current, next };
  }, [db.school, todayClassId, now]);

  const data = useMemo(() => {
    const lessons = db.school.schedule.length;
    const conflicts = lessons ? findConflicts(db.school.schedule).length : 0;
    const attempts = db.attempts.length;
    const avg = attempts
      ? Math.round(
          (db.attempts.reduce((s, a) => s + a.correct / a.total, 0) / attempts) * 100
        )
      : null;

    const loaned = db.library.books.reduce((s, b) => s + b.loans.length, 0);
    const overdue = db.library.books.reduce((s, b) => s + overdueOf(b), 0);
    const copies = db.library.books.reduce((s, b) => s + b.copies, 0);
    const navPoints = db.nav.nodes.filter((n) => n.kind !== "corridor").length;
    const tests = db.tests.length;
    const questions = db.tests.reduce((s, t) => s + t.questions.length, 0);

    const journal = db.journal || [];
    const todayMarks = journal
      .filter((e) => e.date === todayISO())
      .flatMap((e) => Object.values(e.marks || {}));
    const came = todayMarks.filter((m) => m.attendance !== "absent").length;
    const attendance = todayMarks.length ? Math.round((came / todayMarks.length) * 100) : null;

    return {
      lessons,
      conflicts,
      attempts,
      avg,
      loaned,
      overdue,
      copies,
      navPoints,
      navLinks: db.nav.edges.length,
      tests,
      questions,
      classes: db.school.classes.length,
      teachers: db.school.teachers.length,
      rooms: db.school.rooms.length,
      subjects: db.school.subjects.length,
      books: db.library.books.length,
      journal: journal.length,
      attendance,
    };
  }, [db]);

  const stats = [
    {
      label: "Dars jadvali",
      value: data.lessons ? data.lessons + " dars" : "—",
      note: data.lessons
        ? data.conflicts
          ? data.conflicts + " konflikt bor"
          : "konfliktsiz · tayyor"
        : "hali tuzilmagan",
      tone: data.lessons ? (data.conflicts ? " is-danger" : " is-ok") : "",
    },
    {
      label: "Elektron jurnal",
      value: data.journal ? data.journal + " yozuv" : "—",
      note:
        data.attendance !== null
          ? "bugun davomat " + data.attendance + "%"
          : "bugun hali belgilanmagan",
      tone:
        data.attendance !== null && data.attendance < 80
          ? " is-danger"
          : data.attendance !== null
          ? " is-ok"
          : "",
    },
    {
      label: "Test natijalari",
      value: data.avg !== null ? data.avg + "%" : "—",
      note: data.tests + " test · " + data.questions + " savol · " + data.attempts + " urinish",
      tone: data.avg !== null && data.avg < 60 ? " is-danger" : data.avg !== null ? " is-ok" : "",
    },
    {
      label: "Kutubxona",
      value: data.books + " nom",
      note: data.copies + " nusxa · " + data.loaned + " berilgan",
      tone: "",
    },
    {
      label: "Muddati o'tgan",
      value: data.overdue + " ta",
      note: data.overdue ? "qaytarishni eslatish kerak" : "kechikish yo'q",
      tone: data.overdue ? " is-danger" : " is-ok",
    },
    {
      label: "O'qituvchilar",
      value: data.teachers + " ta",
      note: data.classes + " sinf · " + data.rooms + " xona · " + data.subjects + " fan",
      tone: "",
    },
    {
      label: "Navigatsiya",
      value: data.navPoints + " nuqta",
      note: data.navLinks + " bog'lanish · eng qisqa yo'l",
      tone: "",
    },
  ];

  const modules = [
    {
      tab: "schedule",
      icon: "📅",
      title: "Dars jadvali",
      text: "Haftalik jadvalni avtomatik tuzadi va o'qituvchi, xona, sinf konfliktlarini tekshiradi.",
      status: data.lessons
        ? data.lessons + " dars · " + (data.conflicts ? data.conflicts + " konflikt" : "konfliktsiz")
        : "Hali tuzilmagan — boshlash uchun bosing",
      danger: Boolean(data.lessons && data.conflicts),
    },
    {
      tab: "journal",
      icon: "🗒",
      title: "Elektron jurnal",
      text: "Davomat, baholar va uy vazifasi — dars bo'yicha belgilanadi, statistika avtomatik chiqadi.",
      status:
        data.journal +
        " yozuv · " +
        (data.attendance !== null ? "bugun " + data.attendance + "%" : "bugun bo'sh"),
      danger: false,
    },
    {
      tab: "grades",
      icon: "🏅",
      title: "Baholar va reyting",
      text: "Haftalik baholar eMaktab uslubidagi kartalarda va sinf reytingi — eng yaxshi o'quvchilar bilan.",
      status: data.journal
        ? data.journal + " jurnal yozuvi · 1 haftalik reyting"
        : "Jurnal to'lgach avtomatik hisoblanadi",
      danger: false,
    },
    {
      tab: "tests",
      icon: "📝",
      title: "TestLab",
      studentsOnly: true,
      text: "Test yechish, avtomatik baholash va mavzular bo'yicha zaif joylarni aniqlash.",
      status: data.tests + " test · " + data.questions + " savol · 5 daqiqalik taymer",
      danger: false,
    },
    {
      tab: "nav",
      icon: "🧭",
      title: "Navigatsiya",
      text: "Maktab rejasida ikki nuqta orasidagi eng qisqa yo'lni Dijkstra bilan topadi.",
      status: data.navPoints + " nuqta · " + data.navLinks + " bog'lanish",
      danger: false,
    },
    {
      tab: "library",
      icon: "📚",
      title: "Kutubxona",
      text: "Kitob berish, qaytarish va muddatni kuzatish — kechikkanlar qizil rangda.",
      status:
        data.books +
        " nom · " +
        data.loaned +
        " berilgan" +
        (data.overdue ? " · " + data.overdue + " kechikkan" : ""),
      danger: Boolean(data.overdue),
    },
  ];

  const ctaLabel = data.lessons ? "📅 Jadvalni ko'rish" : "⚙ Jadvalni tuzish";

  return (
    <>
      <div className="pane-head">
        <h2>Umumiy holat</h2>
        <p>Oltita modul bitta platformada. Ma'lumot brauzerda saqlanadi — internet shart emas.</p>
      </div>

      <section className="hero">
        <div className="hero-copy">
          <span className="hero-badge">● Oflayn · internet shart emas</span>
          <h2>Maktab hayotini bitta oynada boshqaring</h2>
          <p>
            Dars jadvali, elektron jurnal, baholar va reyting, testlar, ichki navigatsiya va
            kutubxona — bitta ilovada. Har bir modul mustaqil ishlaydi, ma'lumot esa shu
            brauzerda saqlanadi.
          </p>
          <div className="hero-actions">
            <button className="btn btn-primary" onClick={() => onGo("schedule")}>
              {ctaLabel}
            </button>
            {!isTeacher && (
              <button className="btn" onClick={() => onGo("tests")}>
                Testni yechish
              </button>
            )}
          </div>
        </div>

        <div className="hero-facts">
          <div className="fact">
            <b>{data.classes}</b>
            <span>sinf</span>
          </div>
          <div className="fact">
            <b>{data.teachers}</b>
            <span>o'qituvchi</span>
          </div>
          <div className="fact">
            <b>{data.rooms}</b>
            <span>xona</span>
          </div>
          <div className="fact">
            <b>{data.subjects}</b>
            <span>fan</span>
          </div>
        </div>
      </section>

      <section className="panel today">
        <div className="today-head">
          <div>
            <span className="today-kicker">Bugun</span>
            <h3>
              {today.weekday >= 0 ? DAYS[today.weekday] : "Dam olish kuni"} ·{" "}
              {fmtDate(todayISO())}
            </h3>
          </div>

          {db.school.classes.length > 0 && (
            <label className="field">
              <span>Sinf</span>
              <select value={todayClassId} onChange={(e) => setTodayClass(e.target.value)}>
                {db.school.classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        {db.school.schedule.length === 0 ? (
          <p className="today-empty">
            Jadval hali tuzilmagan — «Dars jadvali»da tuzsangiz, bu yerda bugungi darslar ko'rinadi.{" "}
            <button className="btn btn-sm" onClick={() => onGo("schedule")}>
              Jadvalni tuzish →
            </button>
          </p>
        ) : today.weekday < 0 ? (
          <p className="today-empty">Bugun dars yo'q — dam olish kuni.</p>
        ) : (
          <div className="today-body">
            <div className={"today-now" + (today.current ? " is-live" : "")}>
              {today.current ? (
                <>
                  <span className="today-label">● Hozir ketmoqda</span>
                  <b>{today.current.subject}</b>
                  <span>
                    {today.current.slot.start}–{today.current.slot.end} · {today.current.room}
                  </span>
                  <span className="hint">
                    {today.current.teacher} · tugashiga {today.current.end - today.minutes} daqiqa
                  </span>
                </>
              ) : today.next ? (
                <>
                  <span className="today-label">Keyingi dars</span>
                  <b>{today.next.subject}</b>
                  <span>
                    {today.next.slot.start}–{today.next.slot.end} · {today.next.room}
                  </span>
                  <span className="hint">
                    {today.next.teacher} · boshlanishiga {today.next.start - today.minutes} daqiqa
                  </span>
                </>
              ) : (
                <>
                  <span className="today-label">Bugun</span>
                  <b>Darslar tugadi</b>
                  <span className="hint">{today.lessons.length} dars o'tildi</span>
                </>
              )}
            </div>

            <div className="today-list">
              {today.lessons.map((l) => (
                <span
                  className={"today-chip" + (today.current?.hour === l.hour ? " is-live" : "")}
                  key={l.hour}
                >
                  <i>{l.hour + 1}</i>
                  {l.subject}
                  <em>{l.slot.start}</em>
                </span>
              ))}
            </div>
          </div>
        )}
      </section>

      <div className="stat-grid">
        {stats.map((s) => (
          <div className={"stat" + s.tone} key={s.label}>
            <span className="stat-value">{s.value}</span>
            <span className="stat-label">
              {s.label} · {s.note}
            </span>
          </div>
        ))}
      </div>

      <h3 className="section-title">Modullar</h3>
      <div className="module-grid">
        {modules
          .filter((m) => !(isTeacher && m.studentsOnly))
          .map((m) => (
          <button className="module-card" key={m.tab} onClick={() => onGo(m.tab)}>
            <span className="mc-icon">{m.icon}</span>
            <h4>{m.title}</h4>
            <p>{m.text}</p>
            <span className={"mc-status" + (m.danger ? " is-danger" : "")}>
              {m.status}
              <b>→</b>
            </span>
          </button>
        ))}
      </div>

      <h3 className="section-title">Qanday boshlash kerak</h3>
      <div className="steps">
        {STEPS.filter((s) => !(isTeacher && s.studentsOnly)).map((s, i) => (
          <div className="step" key={s.title}>
            <span className="step-num">{i + 1}</span>
            <div>
              <b>{s.title}</b>
              <span>{s.text}</span>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
