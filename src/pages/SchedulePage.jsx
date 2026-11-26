/* ============================================================
   1-modul — Dars jadvali: sinf bo'yicha haftalik jadval,
   avtomatik tuzish, variantlar, konfliktlar va xonaga havola.
   ============================================================ */

import { useMemo, useState } from "react";
import { useApp } from "../store/AppProvider.jsx";
import { useToast } from "../components/Toast.jsx";
import { DAYS, HOURS, LESSON_SLOTS, classDays, hueOf } from "../lib/helpers.js";
import {
  CONFLICT_LABELS,
  findConflicts,
  generateSchedule,
  swapLessons,
} from "../lib/scheduler.js";

export default function SchedulePage({ onGo, isTeacher = false, profile = null }) {
  const { db, dispatch } = useApp();
  const toast = useToast();

  const [pickedId, setPickedId] = useState("");
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);
  const [teacherId, setTeacherId] = useState("");

  const school = db.school;
  const schedule = school.schedule;
  const list = school.classes;
  /* O'quvchi faqat o'z sinfi jadvalini ko'radi, o'qituvchi istalganini tanlaydi */
  const entityId = !isTeacher
    ? profile?.classId || list[0]?.id || ""
    : list.some((x) => x.id === pickedId)
    ? pickedId
    : list[0]?.id || "";

  const conflicts = useMemo(() => findConflicts(schedule), [schedule]);

  const conflictCells = useMemo(() => {
    const set = new Set();
    conflicts.forEach((c) => {
      c.items.forEach((x) => set.add(x.classId + "|" + x.day + "|" + x.hour));
    });
    return set;
  }, [conflicts]);

  const subjectById = useMemo(
    () => new Map(school.subjects.map((s) => [s.id, s])),
    [school.subjects]
  );
  const teacherById = useMemo(
    () => new Map(school.teachers.map((t) => [t.id, t])),
    [school.teachers]
  );
  const roomById = useMemo(() => new Map(school.rooms.map((r) => [r.id, r])), [school.rooms]);
  const classById = useMemo(() => new Map(school.classes.map((c) => [c.id, c])), [school.classes]);
  /* Tanlangan sinfning dars kunlari: 5–11-sinflar 6 kun, 1–4-sinflar 5 kun */
  const shownDays = classDays(classById.get(entityId));

  /* Yon paneldagi o'qituvchi jadvali (faqat o'qituvchi rejimida) */
  const teachers = school.teachers;
  const activeTeacherId = teachers.some((t) => t.id === teacherId)
    ? teacherId
    : teachers[0]?.id || "";
  const activeTeacher = teachers.find((t) => t.id === activeTeacherId) || null;
  const teacherByDay = useMemo(() => {
    const days = DAYS.map(() => []);
    if (!isTeacher) return days;
    schedule.forEach((x) => {
      if (x.teacherId === activeTeacherId && days[x.day]) days[x.day].push(x);
    });
    days.forEach((d) => d.sort((a, b) => a.hour - b.hour));
    return days;
  }, [schedule, activeTeacherId, isTeacher]);
  const teacherLessons = teacherByDay.reduce((sum, d) => sum + d.length, 0);

  /* Tanlangan sinf darslari: "kun|soat" → dars */
  const rows = useMemo(() => {
    const map = new Map();
    schedule.forEach((x) => {
      if (x.classId === entityId) map.set(x.day + "|" + x.hour, x);
    });
    return map;
  }, [schedule, entityId]);

  function handleGenerate() {
    if (busy) return;
    setBusy(true);
    setSelected(null);
    setVariants(null);

    // Tugma holati ko'rinishi uchun hisoblashni keyingi kadrga qoldiramiz
    setTimeout(() => {
      const res = generateSchedule(db);
      setBusy(false);
      if (!res.ok) {
        toast(res.message);
        return;
      }
      dispatch({ type: "setSchedule", schedule: res.schedule, stats: res.stats });
      toast("Tayyor: " + res.lessons + " dars · " + res.ms + " ms · " + res.attempts + " urinish");
    }, 30);
  }

  /* Xona nomidan maktab rejasiga o'tish */
  function openRoom(roomId) {
    if (!roomId) return;
    const navId = "n-" + roomId.replace(/^room-/, "");
    const exists = db.nav.nodes.some((n) => n.id === navId);
    if (!exists) {
      toast("Bu xona maktab rejasida ko'rsatilmagan");
      return;
    }
    setSelected(null);
    onGo?.("nav", navId);
  }

  function handleCellClick(lesson, day, hour) {
    if (!selected) {
      setSelected({ classId: lesson.classId, day, hour });
      toast("Endi almashtirmoqchi bo'lgan ikkinchi darsni bosing");
      return;
    }

    const a = selected;
    const b = { classId: lesson.classId, day, hour };
    setSelected(null);

    if (a.classId === b.classId && a.day === b.day && a.hour === b.hour) return;

    const res = swapLessons(schedule, a, b);
    if (!res.ok) {
      toast(res.message);
      return;
    }

    const n = findConflicts(res.schedule).length;
    dispatch({ type: "setSchedule", schedule: res.schedule, stats: school.stats });
    toast(n ? "⚠ Diqqat: " + n + " ta konflikt paydo bo'ldi (qizil kataklar)" : "Almashtirildi — konflikt yo'q");
  }

  function renderCell(lesson, day, hour) {
    const sub = subjectById.get(lesson.subjectId);
    const teacher = teacherById.get(lesson.teacherId);
    const room = roomById.get(lesson.roomId);

    const isConflict = conflictCells.has(lesson.classId + "|" + day + "|" + hour);
    const isSelected =
      selected && selected.classId === lesson.classId && selected.day === day && selected.hour === hour;
    const clickable = isTeacher;

    return (
      <div
        className={
          "cell" + (isConflict ? " cell-conflict" : "") + (isSelected ? " is-selected" : "")
        }
        style={{ "--h": hueOf(sub ? sub.name : "?") }}
        onClick={clickable ? () => handleCellClick(lesson, day, hour) : undefined}
        role={clickable ? "button" : undefined}
        tabIndex={clickable ? 0 : undefined}
        onKeyDown={
          clickable
            ? (e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleCellClick(lesson, day, hour);
                }
              }
            : undefined
        }
      >
        <span className="cell-subject">{sub ? sub.name : "?"}</span>
        <span className="cell-teacher">{teacher?.name || "—"}</span>
        {room ? (
          <button
            type="button"
            className="cell-room cell-room-btn"
            title="Xonani maktab rejasida ko'rish"
            onClick={(e) => {
              e.stopPropagation();
              openRoom(room.id);
            }}
          >
            {room.name} ↗
          </button>
        ) : (
          <span className="cell-room" />
        )}
      </div>
    );
  }

  return (
    <>
      <div className="pane-head">
        <h2>{isTeacher ? "Dars jadvali boshqaruvi" : "Dars jadvali"}</h2>
        <p>
          {isTeacher
            ? "Sinfni tanlang yoki jadvalni avtomatik tuzing: o'qituvchi, xona va sinf bandligi tekshiriladi."
            : "Sizning sinfingizning haftalik dars jadvali — " +
              shownDays.length +
              " kun, kuniga " +
              HOURS +
              " soat."}
        </p>
      </div>

      <div className={"schedule-split" + (isTeacher ? " has-side" : "")}>
      <div className="panel">
        <div className="row-controls">
          {isTeacher && (
            <>
              <button className="btn btn-primary" onClick={handleGenerate} disabled={busy}>
                {busy ? "⏳ Hisoblanmoqda…" : "⚙ Jadvalni tuzish"}
              </button>

              <label className="field">
                <span>Sinf</span>
                <select value={entityId} onChange={(e) => setPickedId(e.target.value)}>
                  {list.map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.name}
                    </option>
                  ))}
                </select>
              </label>
            </>
          )}

          {!isTeacher && (
            <span className="chip chip-strong" style={{ alignSelf: "center" }}>
              🎒 {classById.get(entityId)?.name || "Sinf"} jadvali
            </span>
          )}

          {schedule.length > 0 && (
            <button className="btn" onClick={() => window.print()}>
              🖨 Chop etish
            </button>
          )}

        </div>

        {schedule.length > 0 && isTeacher && (
          <div className={"alert" + (conflicts.length ? "" : " is-ok")}>
            {conflicts.length ? (
              <>
                <b>{conflicts.length} ta konflikt topildi:</b>{" "}
                {conflicts
                  .slice(0, 4)
                  .map((c) => {
                    const it = c.items[0];
                    return (
                      CONFLICT_LABELS[c.type] +
                      " (" + DAYS[it.day] + ", " + (it.hour + 1) + "-soat)"
                    );
                  })
                  .join("; ")}
                {conflicts.length > 4 ? " …" : ""}
              </>
            ) : (
              <>✔ Konflikt yo'q — o'qituvchi, xona va sinflar bandligi to'g'ri taqsimlangan.</>
            )}
          </div>
        )}

        {schedule.length === 0 ? (
          <p className="empty">
            {isTeacher ? (
              <>
                Jadval hali tuzilmagan.
                <br />
                «⚙ Jadvalni tuzish» tugmasini bosing — dastur o'zi optimal jadval tuzadi.
              </>
            ) : (
              <>
                Jadval hali tuzilmagan.
                <br />
                O'qituvchingiz jadvalni tuzgach, bu yerda avtomatik ko'rinadi.
              </>
            )}
          </p>
        ) : (
          <>
            <h3 className="print-title">
              {classById.get(entityId)?.name} — haftalik dars jadvali
            </h3>
            <div className="table-scroll">
              <table className="grid-table">
                <thead>
                  <tr>
                    <th className="hour-col">Soat</th>
                    {shownDays.map((d) => (
                      <th key={d}>{d}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: HOURS }, (_, h) => (
                    <tr key={h}>
                      <td>
                        <div className="time-cell">
                          <span className="time-num">{h + 1}-soat</span>
                          <b className="time-range">
                            {(LESSON_SLOTS[h] || LESSON_SLOTS[LESSON_SLOTS.length - 1]).start}–
                            {(LESSON_SLOTS[h] || LESSON_SLOTS[LESSON_SLOTS.length - 1]).end}
                          </b>
                        </div>
                      </td>
                      {shownDays.map((dayName, d) => {
                        const lesson = rows.get(d + "|" + h);
                        return (
                          <td key={dayName}>
                            {lesson ? renderCell(lesson, d, h) : <div className="cell cell-empty" />}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="hint no-print" style={{ marginTop: 10 }}>
              {isTeacher
                ? "Katakni bosing, keyin boshqa katakni bosing — ikki dars o'rin almashadi va konfliktlar darhol qayta tekshiriladi. Xona nomi bosilsa, reja ochiladi."
                : "Xona nomi bosilsa, maktab rejasida shu xonaga yo'l ochiladi. Jadvalni chop etish ham mumkin."}
            </p>
          </>
        )}
      </div>

        {isTeacher && (
          <aside className="panel teacher-side no-print">
            <div className="teacher-side-head">
              <h3>O'qituvchi jadvali</h3>
              <span className="hint">haftada {teacherLessons} dars</span>
            </div>

            <label className="field">
              <span>O'qituvchi</span>
              <select value={activeTeacherId} onChange={(e) => setTeacherId(e.target.value)}>
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </label>

            {teacherLessons === 0 ? (
              <p className="empty">Bu o'qituvchiga dars biriktirilmagan.</p>
            ) : (
              <div className="teacher-days">
                {DAYS.map((dayName, d) => (
                  <div className="teacher-day" key={dayName}>
                    <span className="date-label">{dayName}</span>
                    {teacherByDay[d].length === 0 ? (
                      <p className="hint">Dars yo'q</p>
                    ) : (
                      <ul className="teacher-slots">
                        {teacherByDay[d].map((l) => {
                          const slot =
                            LESSON_SLOTS[l.hour] || LESSON_SLOTS[LESSON_SLOTS.length - 1];
                          return (
                            <li key={l.hour}>
                              <span className="slot-time">
                                {slot.start}–{slot.end}
                              </span>
                              <b>{subjectById.get(l.subjectId)?.name || "?"}</b>
                              <em>
                                {classById.get(l.classId)?.name || "—"} ·{" "}
                                {roomById.get(l.roomId)?.name || "—"}
                              </em>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            )}

            <p className="hint">
              {activeTeacher ? activeTeacher.name : "O'qituvchi"} · kuniga {HOURS} soat
            </p>
          </aside>
        )}
      </div>
    </>
  );
}
