/* ============================================================
   Kirish formasi — kirish ekranida ham, «Profil» bo'limida ham
   ishlatiladi (hisobni almashtirish uchun).
   ============================================================ */

import { useState } from "react";
import { useApp } from "../store/AppProvider.jsx";
import { DEFAULT_TEACHER_CODE } from "../lib/auth.js";

export default function LoginForm({
  onLogin,
  title = "Hisobingizga kiring",
  subtitle = "O'quvchilar maktab bergan 4 xonali kod bilan kiradi.",
}) {
  const { db } = useApp();

  const classes = db.school.classes;
  const students = db.school.students || [];
  const teacherCode = db.meta?.teacherCode || DEFAULT_TEACHER_CODE;

  const [mode, setMode] = useState("student");
  const [classId, setClassId] = useState(classes[0]?.id || "");
  const [studentId, setStudentId] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const classStudents = students.filter((s) => s.classId === classId);
  const student = classStudents.find((s) => s.id === studentId) || classStudents[0] || null;

  function switchMode(next) {
    setMode(next);
    setError("");
  }

  function submitStudent(e) {
    e.preventDefault();
    if (!student) {
      setError("Avval sinf va o'quvchini tanlang.");
      return;
    }
    if (!code.trim()) {
      setError("Kirish kodini kiriting.");
      return;
    }
    /* Kod tekshirilmaydi: istalgan 4 xonali kod bilan kirish mumkin */
    onLogin({
      role: "student",
      studentId: student.id,
      classId: student.classId,
      className: classes.find((c) => c.id === student.classId)?.name || "",
      name: student.name,
      at: new Date().toISOString(),
    });
  }

  function submitTeacher(e) {
    e.preventDefault();
    if (password.trim() !== teacherCode) {
      setError("Parol noto'g'ri.");
      return;
    }
    onLogin({
      role: "teacher",
      name: "O'qituvchi",
      at: new Date().toISOString(),
    });
  }

  return (
    <>
      <div>
        <h3>{title}</h3>
        <p className="hint" style={{ marginTop: 4 }}>
          {subtitle}
        </p>
      </div>

      <div className="login-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "student"}
          className={mode === "student" ? "is-active" : ""}
          onClick={() => switchMode("student")}
        >
          🎒 O'quvchi
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "teacher"}
          className={mode === "teacher" ? "is-active" : ""}
          onClick={() => switchMode("teacher")}
        >
          🧑‍🏫 O'qituvchi
        </button>
      </div>

      {error && <p className="alert">{error}</p>}

      {mode === "student" ? (
        <form className="login-form" onSubmit={submitStudent}>
          <label className="field">
            <span>Sinf</span>
            <select
              value={classId}
              onChange={(e) => {
                setClassId(e.target.value);
                setStudentId("");
                setError("");
              }}
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>O'quvchi</span>
            <select
              value={student?.id || ""}
              onChange={(e) => {
                setStudentId(e.target.value);
                setError("");
              }}
            >
              {classStudents.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Kirish kodi</span>
            <input
              type="text"
              inputMode="numeric"
              autoComplete="off"
              maxLength={4}
              placeholder="0000"
              value={code}
              onChange={(e) => {
                setCode(e.target.value.replace(/\D/g, "").slice(0, 4));
                setError("");
              }}
            />
          </label>

          <button className="btn btn-primary" type="submit">
            Kirish
          </button>

          <p className="login-foot">
            Istalgan 4 xonali kod bilan kirish mumkin. Ma'lumotlar shu brauzerda
            saqlanadi.
          </p>
        </form>
      ) : (
        <form className="login-form" onSubmit={submitTeacher}>
          <label className="field">
            <span>O'qituvchi paroli</span>
            <input
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
            />
          </label>

          <button className="btn btn-primary" type="submit">
            Kirish
          </button>

          <p className="login-foot">
            Namunaviy parol: <code>{DEFAULT_TEACHER_CODE}</code>. O'qituvchi rejimida
            jurnal, o'quvchilar kirish kodlari va boshqa boshqaruv bo'limlari ochiladi.
          </p>
        </form>
      )}
    </>
  );
}
