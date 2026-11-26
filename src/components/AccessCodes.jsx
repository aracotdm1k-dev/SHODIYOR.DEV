/* ============================================================
   Kirish kodlari — o'qituvchi uchun o'quvchilar kodlari ro'yxati.
   ============================================================ */

import { useMemo, useState } from "react";
import Modal from "./Modal.jsx";
import { useApp } from "../store/AppProvider.jsx";
import { DEFAULT_TEACHER_CODE, studentCode } from "../lib/auth.js";

export default function AccessCodes({ open, onClose }) {
  const { db } = useApp();
  const [query, setQuery] = useState("");

  const classNameOf = useMemo(() => {
    const map = new Map(db.school.classes.map((c) => [c.id, c.name]));
    return (id) => map.get(id) || "—";
  }, [db.school.classes]);

  const teacherCode = db.meta?.teacherCode || DEFAULT_TEACHER_CODE;

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (db.school.students || [])
      .map((s) => ({ ...s, code: studentCode(s), className: classNameOf(s.classId) }))
      .filter(
        (s) => !q || s.name.toLowerCase().includes(q) || s.className.toLowerCase().includes(q)
      )
      .sort(
        (a, b) =>
          a.classId.localeCompare(b.classId, "uz", { numeric: true }) ||
          a.name.localeCompare(b.name, "uz")
      );
  }, [db.school.students, classNameOf, query]);

  return (
    <Modal open={open} onClose={onClose}>
      <h3>O'quvchilar kirish kodlari</h3>
      <p className="modal-sub">
        Har bir o'quvchining 4 xonali kodi. Kodni o'quvchiga bering — u shu kod bilan kiradi.
      </p>

      <div className="toolbar">
        <input
          type="search"
          placeholder="Ism yoki sinf bo'yicha qidirish"
          aria-label="O'quvchini qidirish"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <span className="chip is-ok">
          O'qituvchi paroli: <b>{teacherCode}</b>
        </span>
      </div>

      <div className="codes-wrap">
        <table className="attempt-table">
          <thead>
            <tr>
              <th>Sinf</th>
              <th>O'quvchi</th>
              <th>Kod</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((s) => (
              <tr key={s.id}>
                <td className="hint">{s.className}</td>
                <td>
                  <b>{s.name}</b>
                </td>
                <td className="code-cell">{s.code}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="empty">Bunday o'quvchi topilmadi.</p>}
      </div>

      <p className="hint" style={{ marginTop: 10 }}>
        Kodlar o'quvchi ismi va sinfiga bog'langan holda avtomatik hisoblanadi.
      </p>
    </Modal>
  );
}
