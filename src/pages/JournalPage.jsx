/* ============================================================
   5-modul — Elektron jurnal: davomat, baholar, uy vazifasi
   va o'quvchilar bo'yicha statistika.
   ============================================================ */

import { useEffect, useMemo, useState } from "react";
import { useApp } from "../store/AppProvider.jsx";
import { useToast } from "../components/Toast.jsx";
import { DAYS, fmtDate, todayISO, uid } from "../lib/helpers.js";

const ATT = [
  { value: "present", label: "Keldi", short: "K" },
  { value: "absent", label: "Yo'q", short: "Y" },
  { value: "late", label: "Kechikdi", short: "Kch" },
];

const GRADES = [5, 4, 3, 2];

function attLabel(value) {
  return ATT.find((a) => a.value === value)?.label || "—";
}

export default function JournalPage() {
  const { db, dispatch } = useApp();
  const toast = useToast();

  const school = db.school;
  const classes = school.classes;
  const studentsAll = school.students || [];
  const journal = db.journal || [];

  const [date, setDate] = useState(todayISO());
  const [classId, setClassId] = useState(classes[0]?.id || "");
  const [hour, setHour] = useState("");
  const [marks, setMarks] = useState({});
  const [homework, setHomework] = useState("");

  const weekday = useMemo(() => new Date(date + "T00:00:00").getDay() - 1, [date]);

  const lessons = useMemo(
    () =>
      school.schedule
        .filter((x) => x.classId === classId && x.day === weekday)
        .sort((a, b) => a.hour - b.hour),
    [school.schedule, classId, weekday]
  );

  const currentHour = lessons.some((l) => l.hour === Number(hour))
    ? Number(hour)
    : lessons[0]?.hour ?? "";

  const lesson = lessons.find((l) => l.hour === currentHour) || null;

  const students = useMemo(
    () => studentsAll.filter((s) => s.classId === classId),
    [studentsAll, classId]
  );

  const subjectById = useMemo(
    () => new Map(school.subjects.map((s) => [s.id, s])),
    [school.subjects]
  );
  const teacherById = useMemo(
    () => new Map(school.teachers.map((t) => [t.id, t])),
    [school.teachers]
  );
  const roomById = useMemo(
    () => new Map(school.rooms.map((r) => [r.id, r])),
    [school.rooms]
  );
  const classById = useMemo(
    () => new Map(classes.map((c) => [c.id, c])),
    [classes]
  );

  const existing = useMemo(
    () =>
      journal.find(
        (e) => e.date === date && e.classId === classId && e.hour === currentHour
      ),
    [journal, date, classId, currentHour]
  );

  /* Dars yoki sana o'zgarganda mavjud yozuvni yuklaymiz */
  useEffect(() => {
    const next = {};
    students.forEach((st) => {
      next[st.id] = existing?.marks?.[st.id] || { attendance: "present", grade: "" };
    });
    setMarks(next);
    setHomework(existing?.homework || "");
  }, [existing, students, date, classId, currentHour]);

  const values = Object.values(marks);
  const present = values.filter((m) => m.attendance === "present").length;
  const late = values.filter((m) => m.attendance === "late").length;
  const absent = values.filter((m) => m.attendance === "absent").length;
  const gradeValues = values.map((m) => Number(m.grade)).filter((n) => n >= 2);
  const avgGrade = gradeValues.length
    ? (gradeValues.reduce((s, n) => s + n, 0) / gradeValues.length).toFixed(1)
    : "—";

  /* Sinf bo'yicha o'quvchilar statistikasi */
  const studentStats = useMemo(() => {
    const entries = journal.filter((e) => e.classId === classId);
    return students.map((st) => {
      let total = 0;
      let came = 0;
      let sum = 0;
      let graded = 0;
      entries.forEach((e) => {
        const m = e.marks?.[st.id];
        if (!m) return;
        total += 1;
        if (m.attendance !== "absent") came += 1;
        const g = Number(m.grade);
        if (g >= 2) {
          sum += g;
          graded += 1;
        }
      });
      return {
        ...st,
        total,
        pct: total ? Math.round((came / total) * 100) : null,
        avg: graded ? (sum / graded).toFixed(1) : "—",
      };
    });
  }, [journal, students, classId]);

  const history = useMemo(
    () =>
      [...journal]
        .sort((a, b) => b.date.localeCompare(a.date) || b.hour - a.hour)
        .slice(0, 20),
    [journal]
  );

  function setMark(studentId, patch) {
    setMarks((prev) => ({
      ...prev,
      [studentId]: { ...(prev[studentId] || { attendance: "present", grade: "" }), ...patch },
    }));
  }

  function save() {
    if (!lesson) return;
    dispatch({
      type: "saveJournal",
      entry: {
        id: existing?.id || uid("jr"),
        date,
        classId,
        hour: lesson.hour,
        subjectId: lesson.subjectId,
        teacherId: lesson.teacherId,
        homework: homework.trim(),
        marks,
        savedAt: new Date().toISOString(),
      },
    });
    toast(existing ? "Jurnal yangilandi" : "Jurnal saqlandi");
  }

  function openEntry(entry) {
    setDate(entry.date);
    setClassId(entry.classId);
    setHour(String(entry.hour));
  }

  return (
    <>
      <div className="pane-head">
        <h2>Elektron jurnal</h2>
        <p>
          Davomat, baholar va uy vazifasi — bitta dars uchun. Ma'lumot brauzerda saqlanadi va
          statistika avtomatik hisoblanadi.
        </p>
      </div>

      <div className="panel">
        <div className="toolbar no-print">
          <label className="field">
            <span>Sana</span>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </label>

          <label className="field">
            <span>Sinf</span>
            <select value={classId} onChange={(e) => setClassId(e.target.value)}>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Dars</span>
            <select
              value={currentHour === "" ? "" : String(currentHour)}
              onChange={(e) => setHour(e.target.value)}
              disabled={!lessons.length}
            >
              {lessons.length === 0 ? (
                <option value="">Dars yo'q</option>
              ) : (
                lessons.map((l) => (
                  <option key={l.hour} value={l.hour}>
                    {l.hour + 1}-soat · {subjectById.get(l.subjectId)?.name || "?"}
                  </option>
                ))
              )}
            </select>
          </label>

          {journal.length > 0 && (
            <button className="btn" onClick={() => window.print()}>
              🖨 Chop etish
            </button>
          )}
        </div>

        {weekday < 0 ? (
          <p className="empty">
            {fmtDate(date)} — dam olish kuni. Boshqa sana tanlang yoki jadvalni tekshiring.
          </p>
        ) : !school.schedule.length ? (
          <p className="empty">
            Jadval hali tuzilmagan. «Dars jadvali» bo'limida jadval tuzsangiz, jurnal darslarga
            bog'lanadi.
          </p>
        ) : !lesson ? (
          <p className="empty">Bu kunda tanlangan sinf uchun dars yo'q.</p>
        ) : (
          <>
            <div className="journal-head">
              <div>
                <h3>
                  {classById.get(classId)?.name} ·{" "}
                  {subjectById.get(lesson.subjectId)?.name || "?"}
                </h3>
                <p className="hint">
                  {DAYS[weekday]}, {fmtDate(date)} · {lesson.hour + 1}-soat ·{" "}
                  {teacherById.get(lesson.teacherId)?.name || "—"} ·{" "}
                  {roomById.get(lesson.roomId)?.name || "—"}
                  {existing ? " · yozuv mavjud" : " · yangi yozuv"}
                </p>
              </div>
              <div className="journal-summary">
                <span>
                  <b>{students.length}</b> o'quvchi
                </span>
                <span className="is-ok">
                  <b>{present}</b> keldi
                </span>
                <span className="is-late">
                  <b>{late}</b> kechikdi
                </span>
                <span className="is-bad">
                  <b>{absent}</b> yo'q
                </span>
                <span>
                  o'rtacha baho <b>{avgGrade}</b>
                </span>
              </div>
            </div>

            <h3 className="print-title">
              {classById.get(classId)?.name} · {subjectById.get(lesson.subjectId)?.name} ·{" "}
              {fmtDate(date)}
            </h3>

            <div className="table-scroll">
              <table className="attempt-table journal-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>O'quvchi</th>
                    <th>Davomat</th>
                    <th>Baho</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((st, i) => {
                    const mark = marks[st.id] || { attendance: "present", grade: "" };
                    return (
                      <tr key={st.id}>
                        <td className="hint">{i + 1}</td>
                        <td>
                          <b>{st.name}</b>
                        </td>
                        <td>
                          <div className="att-group">
                            {ATT.map((a) => (
                              <button
                                key={a.value}
                                type="button"
                                className={
                                  "att-btn is-" +
                                  a.value +
                                  (mark.attendance === a.value ? " is-active" : "")
                                }
                                onClick={() => setMark(st.id, { attendance: a.value })}
                                title={a.label}
                              >
                                {a.label}
                              </button>
                            ))}
                          </div>
                        </td>
                        <td>
                          <div className="mark-group">
                            {GRADES.map((g) => (
                              <button
                                key={g}
                                type="button"
                                className={
                                  "mark-btn" + (Number(mark.grade) === g ? " is-active" : "")
                                }
                                onClick={() => setMark(st.id, { grade: String(g) })}
                              >
                                {g}
                              </button>
                            ))}
                            <button
                              type="button"
                              className={"mark-btn mark-clear" + (mark.grade ? "" : " is-active")}
                              onClick={() => setMark(st.id, { grade: "" })}
                              title="Baho qo'yilmagan"
                            >
                              —
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <label className="hw-field">
              <span>Uy vazifasi</span>
              <textarea
                rows={2}
                maxLength={300}
                placeholder="Masalan: 45-bet, 3–5-mashqlar"
                value={homework}
                onChange={(e) => setHomework(e.target.value)}
              />
            </label>

            <div className="savebar no-print">
              <span className="hint">
                {existing
                  ? "Bu dars uchun yozuv bor — saqlashda yangilanadi."
                  : "Yangi yozuv sifatida saqlanadi."}
              </span>
              <button className="btn btn-primary" onClick={save}>
                💾 Jurnalni saqlash
              </button>
            </div>
          </>
        )}
      </div>

      {studentStats.some((s) => s.total > 0) && (
        <div className="panel">
          <h3>O'quvchilar bo'yicha davomat</h3>
          <p className="hint">Tanlangan sinf bo'yicha barcha jurnal yozuvlari asosida.</p>
          <div className="table-scroll">
            <table className="attempt-table">
              <thead>
                <tr>
                  <th>O'quvchi</th>
                  <th>Darslar</th>
                  <th>Davomat</th>
                  <th>O'rtacha baho</th>
                </tr>
              </thead>
              <tbody>
                {studentStats.map((st) => (
                  <tr key={st.id}>
                    <td>{st.name}</td>
                    <td>{st.total}</td>
                    <td>
                      {st.pct === null ? (
                        <span className="hint">—</span>
                      ) : (
                        <span className={"att-pill" + (st.pct < 80 ? " is-bad" : "")}>
                          {st.pct}%
                        </span>
                      )}
                    </td>
                    <td>
                      <b>{st.avg}</b>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="panel">
        <h3>So'nggi yozuvlar</h3>
        {history.length === 0 ? (
          <p className="empty">Hali jurnal yozuvi yo'q — yuqoridagi darsni belgilab saqlang.</p>
        ) : (
          <div className="table-scroll">
            <table className="attempt-table">
              <thead>
                <tr>
                  <th>Sana</th>
                  <th>Sinf</th>
                  <th>Dars</th>
                  <th>Davomat</th>
                  <th>O'rtacha</th>
                  <th>Uy vazifasi</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {history.map((e) => {
                  const vals = Object.values(e.marks || {});
                  const came = vals.filter((m) => m.attendance !== "absent").length;
                  const gs = vals.map((m) => Number(m.grade)).filter((n) => n >= 2);
                  return (
                    <tr key={e.id}>
                      <td>{fmtDate(e.date)}</td>
                      <td>{classById.get(e.classId)?.name || "—"}</td>
                      <td>
                        {subjectById.get(e.subjectId)?.name || "?"} · {e.hour + 1}-soat
                      </td>
                      <td>
                        {came}/{vals.length}
                      </td>
                      <td>
                        <b>
                          {gs.length
                            ? (gs.reduce((s, n) => s + n, 0) / gs.length).toFixed(1)
                            : "—"}
                        </b>
                      </td>
                      <td className="journal-hw">{e.homework || "—"}</td>
                      <td>
                        <button
                          className="btn btn-sm no-print"
                          onClick={() => openEntry(e)}
                        >
                          Ochish
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
