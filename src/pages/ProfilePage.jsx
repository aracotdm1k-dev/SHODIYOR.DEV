/* ============================================================
   Profil — hisob ma'lumotlari, o'quvchi kirish kodi, shu yerdan
   boshqa hisob bilan kirish va o'qituvchining shaxsiy dars jadvali.
   ============================================================ */

import { useMemo, useState } from "react";
import { useApp } from "../store/AppProvider.jsx";
import { studentCode } from "../lib/auth.js";
import { DAYS, HOURS, LESSON_SLOTS, hueOf } from "../lib/helpers.js";
import LoginForm from "../components/LoginForm.jsx";

function fmtMoment(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("uz-UZ", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ProfilePage({ session, onLogin, onLogout }) {
  const { db } = useApp();

  const isTeacher = session.role === "teacher";
  const student = isTeacher
    ? null
    : (db.school.students || []).find((s) => s.id === session.studentId) || null;

  const code = student ? studentCode(student) : "";
  const initial = (session.name || "?").trim().charAt(0).toUpperCase();

  /* --- O'qituvchining shaxsiy dars jadvali --- */
  const [teacherId, setTeacherId] = useState("");
  const teachers = db.school.teachers;
  const activeTeacherId = teachers.some((t) => t.id === teacherId)
    ? teacherId
    : teachers[0]?.id || "";

  const subjectById = useMemo(
    () => new Map(db.school.subjects.map((s) => [s.id, s])),
    [db.school.subjects]
  );
  const classById = useMemo(
    () => new Map(db.school.classes.map((c) => [c.id, c])),
    [db.school.classes]
  );
  const roomById = useMemo(
    () => new Map(db.school.rooms.map((r) => [r.id, r])),
    [db.school.rooms]
  );

  /* «kun|soat» → dars */
  const teacherRows = useMemo(() => {
    const map = new Map();
    if (!isTeacher) return map;
    db.school.schedule.forEach((x) => {
      if (x.teacherId === activeTeacherId) map.set(x.day + "|" + x.hour, x);
    });
    return map;
  }, [db.school.schedule, activeTeacherId, isTeacher]);

  const activeTeacher = teachers.find((t) => t.id === activeTeacherId) || null;

  return (
    <>
      <div className="pane-head">
        <h2>Profil</h2>
        <p>
          Hisobingiz ma'lumotlari, kirish kodi va hisobni almashtirish — hammasi shu
          bo'limda.
        </p>
      </div>

      <div className="profile-grid">
        <section className="panel profile-card">
          <div className="profile-id">
            <span className="profile-avatar">{initial}</span>
            <div>
              <h3>{session.name}</h3>
              <div className="profile-tags">
                <span className={isTeacher ? "chip chip-strong" : "chip is-ok"}>
                  {isTeacher ? "🧑‍🏫 O'qituvchi" : "🎒 O'quvchi"}
                </span>
                {!isTeacher && session.className && (
                  <span className="chip">{session.className}</span>
                )}
              </div>
            </div>
          </div>

          <dl className="profile-facts">
            <div className="profile-fact">
              <span>Rol</span>
              <b>{isTeacher ? "O'qituvchi" : "O'quvchi"}</b>
            </div>
            <div className="profile-fact">
              <span>{isTeacher ? "Rejim" : "Sinf"}</span>
              <b>{isTeacher ? "To'liq boshqaruv" : session.className || "—"}</b>
            </div>
            {!isTeacher && (
              <div className="profile-fact">
                <span>Kirish kodi</span>
                <b className="profile-code">{code || "—"}</b>
              </div>
            )}
            <div className="profile-fact">
              <span>Kirgan vaqt</span>
              <b>{fmtMoment(session.at)}</b>
            </div>
          </dl>

          <p className="hint">
            {isTeacher
              ? "O'qituvchi rejimida jurnal, o'quvchi kodlari va boshqa boshqaruv bo'limlari ochiladi."
              : "Namoyish rejimida kirish uchun istalgan 4 xonali kod yetarli — kod tekshirilmaydi."}
          </p>

          <div className="profile-actions">
            <button className="btn" onClick={onLogout}>
              Chiqish
            </button>
          </div>
        </section>

        <section className="panel profile-login">
          <LoginForm
            onLogin={onLogin}
            title="Boshqa hisob bilan kirish"
            subtitle="Hisobni almashtirish uchun sinf va o'quvchini tanlab, istalgan 4 xonali kodni kiriting — yoki o'qituvchi parolini yozing."
          />
        </section>
      </div>

      {isTeacher && (
        <section className="panel profile-schedule">
          <div className="profile-schedule-head">
            <div>
              <h3>Mening dars jadvalim</h3>
              <p className="hint" style={{ marginTop: 3 }}>
                O'qituvchi bo'yicha haftalik jadval — 6 kun, kuniga {HOURS} soat.
              </p>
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
          </div>

          {teacherRows.size === 0 ? (
            <p className="empty">Bu o'qituvchi uchun dars jadvali hali tuzilmagan.</p>
          ) : (
            <>
              <div className="table-scroll">
                <table className="grid-table">
                  <thead>
                    <tr>
                      <th className="hour-col">Soat</th>
                      {DAYS.map((d) => (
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
                              {(LESSON_SLOTS[h] || LESSON_SLOTS[LESSON_SLOTS.length - 1]).start}
                              –
                              {(LESSON_SLOTS[h] || LESSON_SLOTS[LESSON_SLOTS.length - 1]).end}
                            </b>
                          </div>
                        </td>
                        {DAYS.map((dayName, d) => {
                          const lesson = teacherRows.get(d + "|" + h);
                          if (!lesson) {
                            return (
                              <td key={dayName}>
                                <div className="cell cell-empty" />
                              </td>
                            );
                          }
                          const sub = subjectById.get(lesson.subjectId);
                          const cls = classById.get(lesson.classId);
                          const room = roomById.get(lesson.roomId);
                          return (
                            <td key={dayName}>
                              <div
                                className="cell"
                                style={{ "--h": hueOf(sub ? sub.name : "?") }}
                              >
                                <span className="cell-subject">{sub ? sub.name : "?"}</span>
                                <span className="cell-teacher">{cls ? cls.name : "—"}</span>
                                <span className="cell-room">{room ? room.name : ""}</span>
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="hint" style={{ marginTop: 10 }}>
                {activeTeacher ? activeTeacher.name : "O'qituvchi"} · {teacherRows.size} dars
                haftada. Kataklarni «Dars jadvali» bo'limida almashtirish mumkin.
              </p>
            </>
          )}
        </section>
      )}
    </>
  );
}
