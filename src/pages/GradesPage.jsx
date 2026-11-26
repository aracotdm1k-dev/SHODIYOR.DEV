/* ============================================================
   6-modul — Baholar va reyting: o'quvchining oxirgi haftadagi
   baholari (eMaktab uslubidagi kartalar) va sinf reytingi.
   ============================================================ */

import { useMemo, useState } from "react";
import { useApp } from "../store/AppProvider.jsx";
import { addDays, fmtDate, todayISO } from "../lib/helpers.js";

const WEEK = 7;

export default function GradesPage({ profile = null }) {
  const { db } = useApp();

  const school = db.school;
  const classes = school.classes;
  const studentsAll = school.students || [];
  const journal = db.journal || [];

  const [classId, setClassId] = useState(() => profile?.classId || classes[0]?.id || "");
  const [studentId, setStudentId] = useState(() => profile?.studentId || "");
  const [subjectFilter, setSubjectFilter] = useState("");

  const activeClassId = classes.some((c) => c.id === classId) ? classId : classes[0]?.id || "";

  const students = useMemo(
    () => studentsAll.filter((s) => s.classId === activeClassId),
    [studentsAll, activeClassId]
  );

  const activeStudentId = students.some((s) => s.id === studentId)
    ? studentId
    : students[0]?.id || "";
  const student = students.find((s) => s.id === activeStudentId) || null;

  const subjectById = useMemo(
    () => new Map(school.subjects.map((s) => [s.id, s])),
    [school.subjects]
  );

  const today = todayISO();
  const cutoff = addDays(today, -(WEEK - 1));
  const yesterday = addDays(today, -1);

  const dayLabel = (iso) => (iso === today ? "Bugun" : iso === yesterday ? "Kecha" : fmtDate(iso));

  const weekEntries = useMemo(
    () =>
      journal.filter(
        (e) => e.classId === activeClassId && e.date >= cutoff && e.date <= today
      ),
    [journal, activeClassId, cutoff, today]
  );

  /* Tanlangan o'quvchining haftalik baholari */
  const gradeItems = useMemo(
    () =>
      weekEntries
        .map((e) => ({ entry: e, mark: e.marks?.[activeStudentId] }))
        .filter((x) => x.mark && x.mark.grade)
        .sort(
          (a, b) => b.entry.date.localeCompare(a.entry.date) || a.entry.hour - b.entry.hour
        )
        .map(({ entry, mark }) => ({
          id: entry.id,
          date: entry.date,
          subjectId: entry.subjectId,
          subject: subjectById.get(entry.subjectId)?.name || "?",
          grade: Number(mark.grade),
          late: mark.attendance === "late",
        })),
    [weekEntries, activeStudentId, subjectById]
  );

  const studentWeek = useMemo(() => {
    let total = 0;
    let came = 0;
    let sum = 0;
    let graded = 0;
    weekEntries.forEach((e) => {
      const m = e.marks?.[activeStudentId];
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
      avg: graded ? (sum / graded).toFixed(2) : "—",
      grades: graded,
      attendance: total ? Math.round((came / total) * 100) : null,
    };
  }, [weekEntries, activeStudentId]);

  /* Reyting: xoh barcha fanlar, xoh tanlangan fan bo'yicha */
  const ratingEntries = useMemo(
    () => (subjectFilter ? weekEntries.filter((e) => e.subjectId === subjectFilter) : weekEntries),
    [weekEntries, subjectFilter]
  );

  const rating = useMemo(() => {
    const rows = students.map((st) => {
      let count = 0;
      let sum = 0;
      let total = 0;
      let came = 0;
      ratingEntries.forEach((e) => {
        const m = e.marks?.[st.id];
        if (!m) return;
        total += 1;
        if (m.attendance !== "absent") came += 1;
        const g = Number(m.grade);
        if (g >= 2) {
          sum += g;
          count += 1;
        }
      });
      return {
        ...st,
        count,
        avg: count ? sum / count : 0,
        attendance: total ? Math.round((came / total) * 100) : null,
      };
    });
    return rows.sort(
      (a, b) => b.avg - a.avg || b.count - a.count || a.name.localeCompare(b.name, "uz")
    );
  }, [ratingEntries, students]);

  const rated = rating.filter((r) => r.count > 0);
  const podium = rated.slice(0, 3);
  const filterSubject = subjectFilter ? subjectById.get(subjectFilter)?.name : "";

  const gradedDates = [...new Set(gradeItems.map((g) => g.date))];

  function pickSubject(subjectId) {
    setSubjectFilter(subjectId);
    const el = document.getElementById("rating");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <>
      <div className="pane-head">
        <h2>Baholar va sinf reytingi</h2>
        <p>
          O'quvchining oxirgi 1 haftadagi baholari va sinfdagi o'rni — jurnal yozuvlari asosida
          avtomatik hisoblanadi.
        </p>
      </div>

      <div className="panel">
        <div className="toolbar no-print">
          {profile ? (
            <>
              <span className="chip chip-strong">
                {classes.find((c) => c.id === activeClassId)?.name || "Sinf"}
              </span>
              <span className="chip chip-strong">{student?.name || "O'quvchi"}</span>
            </>
          ) : (
            <>
              <label className="field">
                <span>Sinf</span>
                <select value={activeClassId} onChange={(e) => setClassId(e.target.value)}>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field">
                <span>O'quvchi</span>
                <select value={activeStudentId} onChange={(e) => setStudentId(e.target.value)}>
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </label>
            </>
          )}

          <span className="hint" style={{ alignSelf: "center" }}>
            {fmtDate(cutoff)} — {fmtDate(today)}
          </span>

          <button className="btn" onClick={() => window.print()}>
            🖨 Chop etish
          </button>
        </div>

        <h3 className="print-title">
          {student?.name || "O'quvchi"} — baholar va sinf reytingi
        </h3>

        <div className="grades-head">
          <div>
            <h3>{student?.name || "O'quvchi"}</h3>
            <p className="hint">Bahoni bosing — shu fan bo'yicha sinf reytingi ochiladi.</p>
          </div>
          <div className="journal-summary">
            <span>
              o'rtacha <b>{studentWeek.avg}</b>
            </span>
            <span>
              <b>{studentWeek.grades}</b> baho
            </span>
            <span className={studentWeek.attendance !== null && studentWeek.attendance < 80 ? "is-bad" : "is-ok"}>
              davomat <b>{studentWeek.attendance === null ? "—" : studentWeek.attendance + "%"}</b>
            </span>
          </div>
        </div>

        {gradeItems.length === 0 ? (
          <p className="empty">
            Bu o'quvchi uchun oxirgi haftada baho yo'q. «Jurnal» bo'limida baho qo'ysangiz, shu
            yerda paydo bo'ladi.
          </p>
        ) : (
          gradedDates.map((date) => (
            <div className="grade-day" key={date}>
              <span className="date-label">{dayLabel(date)}</span>
              <div className="grade-grid">
                {gradeItems
                  .filter((g) => g.date === date)
                  .map((g) => (
                    <button
                      key={g.id}
                      className={"grade-card is-" + g.grade}
                      onClick={() => pickSubject(g.subjectId)}
                      title={g.subject + " bo'yicha reytingni ko'rish"}
                    >
                      <b>{g.grade}</b>
                      <span>{g.subject}</span>
                      <em>
                        {fmtDate(g.date)}
                        {g.late ? " · kechikdi" : ""}
                      </em>
                    </button>
                  ))}
              </div>
            </div>
          ))
        )}
      </div>

      <div className="panel" id="rating">
        <div className="grades-head">
          <div>
            <h3>Sinf reytingi · 1 hafta</h3>
            <p className="hint">
              {filterSubject ? filterSubject + " bo'yicha" : "Barcha fanlar bo'yicha"} ·{" "}
              {fmtDate(cutoff)} — {fmtDate(today)}
            </p>
          </div>
          {subjectFilter && (
            <button className="btn btn-sm no-print" onClick={() => setSubjectFilter("")}>
              Barcha fanlar
            </button>
          )}
        </div>

        {podium.length === 0 ? (
          <p className="empty">Bu davrda reyting uchun baholar yo'q.</p>
        ) : (
          <>
            <div className="podium">
              {podium.map((r, i) => (
                <div className={"podium-card place-" + (i + 1)} key={r.id}>
                  <span className="place">{i + 1}-o'rin</span>
                  <b>{r.name}</b>
                  <em>
                    {r.avg.toFixed(2)} o'rtacha · {r.count} baho
                  </em>
                </div>
              ))}
            </div>

            <div className="table-scroll">
              <table className="attempt-table rating-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>O'quvchi</th>
                    <th>O'rtacha baho</th>
                    <th>Baholar</th>
                    <th>Davomat</th>
                  </tr>
                </thead>
                <tbody>
                  {rating.map((r, i) => (
                    <tr key={r.id} className={r.id === activeStudentId ? "is-me" : ""}>
                      <td>
                        <span className={"rank" + (r.count && i < 3 ? " rank-top" : "")}>
                          {r.count ? i + 1 : "—"}
                        </span>
                      </td>
                      <td>
                        <b>{r.name}</b>
                        {r.id === activeStudentId && <span className="me-tag">tanlangan</span>}
                      </td>
                      <td>
                        <b>{r.count ? r.avg.toFixed(2) : "—"}</b>
                      </td>
                      <td>{r.count}</td>
                      <td>
                        {r.attendance === null ? (
                          <span className="hint">—</span>
                        ) : (
                          <span className={"att-pill" + (r.attendance < 80 ? " is-bad" : "")}>
                            {r.attendance}%
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </>
  );
}
