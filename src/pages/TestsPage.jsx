/* ============================================================
   2-modul — TestLab: test yaratish va boshqarish, savollarni
   ommaviy kiritish, tasodifiy tanlov, baholash va tahlil.
   ============================================================ */

import { useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "../store/AppProvider.jsx";
import { useToast } from "../components/Toast.jsx";
import Modal from "../components/Modal.jsx";
import { fmtDate, gradeOf, normName, todayISO, uid } from "../lib/helpers.js";
import { BULK_EXAMPLE, parseBulkQuestions } from "../lib/questions.js";

const TEST_SECONDS = 300;
const TEST_QUESTIONS = 15;

function clock(total) {
  return Math.floor(total / 60) + ":" + String(total % 60).padStart(2, "0");
}

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function Bars({ rows }) {
  return (
    <div className="bars">
      {rows.map((r) => (
        <div className="bar-row" key={r.label}>
          <span>
            {r.label}
            {r.weak && <span className="weak-tag">zaif</span>}
          </span>
          <div className="bar-track">
            <div className={"bar-fill" + (r.weak ? " is-weak" : "")} style={{ width: r.pct + "%" }} />
          </div>
          <span className="bar-value">
            {r.pct}%{r.note ? " (" + r.note + ")" : ""}
          </span>
        </div>
      ))}
    </div>
  );
}

/* Bitta savol formasi — qo'shish va tahrirlash uchun umumiy */
function QuestionForm({ initial, onSubmit, onCancel, submitLabel }) {
  return (
    <form className="form" onSubmit={onSubmit}>
      <label>
        Savol matni
        <textarea name="text" required maxLength={300} defaultValue={initial?.text || ""} />
      </label>
      <label>
        Mavzu (tahlil uchun)
        <input
          type="text"
          name="topic"
          required
          maxLength={40}
          placeholder="Masalan: Algebra"
          defaultValue={initial?.topic || ""}
        />
      </label>
      <div className="form-row">
        {[0, 1, 2, 3].map((i) => (
          <label key={i}>
            {i + 1}-variant
            <input
              type="text"
              name={"o" + i}
              required
              maxLength={120}
              defaultValue={initial?.options?.[i] || ""}
            />
          </label>
        ))}
      </div>
      <label>
        To'g'ri javob
        <select name="correct" defaultValue={String(initial?.correct ?? 0)}>
          <option value="0">1-variant</option>
          <option value="1">2-variant</option>
          <option value="2">3-variant</option>
          <option value="3">4-variant</option>
        </select>
      </label>
      <div className="form-actions">
        <button type="button" className="btn" onClick={onCancel}>
          Bekor qilish
        </button>
        <button className="btn btn-primary">{submitLabel}</button>
      </div>
    </form>
  );
}

export default function TestsPage({ profile = null }) {
  const { db, dispatch } = useApp();
  const toast = useToast();

  const [view, setView] = useState("list");
  const [takingId, setTakingId] = useState(null);
  const [questionIds, setQuestionIds] = useState(null);
  const [orders, setOrders] = useState({});
  const [answers, setAnswers] = useState({});
  const [student, setStudent] = useState(() =>
    profile?.role === "student" ? profile.name : ""
  );
  const [newTestOpen, setNewTestOpen] = useState(false);
  const [editTestId, setEditTestId] = useState(null);
  const [questionFor, setQuestionFor] = useState(null);
  const [editQuestion, setEditQuestion] = useState(null);
  const [bulkFor, setBulkFor] = useState(null);
  const [bulkErrors, setBulkErrors] = useState([]);
  const [result, setResult] = useState(null);
  const [remaining, setRemaining] = useState(TEST_SECONDS);
  const [resultQuery, setResultQuery] = useState("");
  const [resultTest, setResultTest] = useState("all");
  const finishedRef = useRef(false);

  const taking = takingId ? db.tests.find((t) => t.id === takingId) : null;
  const editingTest = editTestId ? db.tests.find((t) => t.id === editTestId) : null;

  const takingQuestions = useMemo(() => {
    if (!taking) return [];
    if (!questionIds) return taking.questions;
    return questionIds.map((id) => taking.questions.find((q) => q.id === id)).filter(Boolean);
  }, [taking, questionIds]);

  const filteredAttempts = useMemo(() => {
    const q = resultQuery.trim().toLowerCase();
    return db.attempts.filter((a) => {
      if (resultTest !== "all" && a.testId !== resultTest) return false;
      if (q && !String(a.student).toLowerCase().includes(q)) return false;
      return true;
    });
  }, [db.attempts, resultQuery, resultTest]);

  /* Mavzular bo'yicha tahlil (tanlangan filtr bo'yicha) */
  const topicStats = useMemo(() => {
    const map = {};
    filteredAttempts.forEach((a) => {
      Object.entries(a.perTopic).forEach(([name, v]) => {
        if (!map[name]) map[name] = { c: 0, t: 0 };
        map[name].c += v.c;
        map[name].t += v.t;
      });
    });
    return Object.entries(map)
      .map(([label, v]) => ({ label, pct: Math.round((v.c / v.t) * 100), note: v.c + "/" + v.t }))
      .sort((a, b) => a.pct - b.pct);
  }, [filteredAttempts]);

  const overall = useMemo(() => {
    if (!filteredAttempts.length) return 0;
    const c = filteredAttempts.reduce((s, a) => s + a.correct, 0);
    const t = filteredAttempts.reduce((s, a) => s + a.total, 0);
    return Math.round((c / t) * 100);
  }, [filteredAttempts]);

  /* O'quvchi bo'yicha yakuniy kesim */
  const studentRows = useMemo(() => {
    const map = new Map();
    filteredAttempts.forEach((a) => {
      const key = normName(a.student) || a.student;
      if (!map.has(key)) {
        map.set(key, { name: a.student, count: 0, sum: 0, points: 0, questions: 0, last: a.when });
      }
      const row = map.get(key);
      const pct = Math.round((a.correct / a.total) * 100);
      row.count += 1;
      row.sum += pct;
      row.points += a.correct;
      row.questions += a.total;
      if (a.when > row.last) row.last = a.when;
    });
    return [...map.values()]
      .map((r) => {
        const avg = Math.round(r.sum / r.count);
        return { ...r, avg, grade: gradeOf(avg) };
      })
      .sort((a, b) => b.avg - a.avg);
  }, [filteredAttempts]);

  function handleNewTest(e) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    dispatch({
      type: "addTest",
      test: {
        id: uid("test"),
        title: String(fd.get("title")).trim(),
        subject: String(fd.get("subject")).trim(),
        questions: [],
      },
    });
    setNewTestOpen(false);
    toast("Test yaratildi — endi «+ Savol» bilan savol qo'shing");
  }

  function handleTestMeta(e) {
    e.preventDefault();
    if (!editingTest) return;
    const fd = new FormData(e.currentTarget);
    dispatch({
      type: "updateTest",
      testId: editingTest.id,
      patch: {
        title: String(fd.get("title")).trim(),
        subject: String(fd.get("subject")).trim(),
      },
    });
    toast("Test ma'lumotlari saqlandi");
  }

  function handleDeleteTest(test) {
    const attempts = db.attempts.filter((a) => a.testId === test.id).length;
    const ok = window.confirm(
      "«" +
        test.title +
        "» testi va unga tegishli " +
        attempts +
        " ta urinish o'chirilsinmi? Bu amalni qaytarib bo'lmaydi."
    );
    if (!ok) return;
    dispatch({ type: "deleteTest", testId: test.id });
    if (editTestId === test.id) setEditTestId(null);
    toast("Test o'chirildi");
  }

  function handleAddQuestion(e) {
    e.preventDefault();
    const test = db.tests.find((t) => t.id === questionFor);
    if (!test) return;
    const fd = new FormData(e.currentTarget);

    dispatch({
      type: "addQuestion",
      testId: test.id,
      question: {
        id: uid("q"),
        topic: String(fd.get("topic")).trim(),
        text: String(fd.get("text")).trim(),
        options: [0, 1, 2, 3].map((i) => String(fd.get("o" + i)).trim()),
        correct: Number(fd.get("correct")),
      },
    });
    setQuestionFor(null);
    toast("Savol qo'shildi (jami " + (test.questions.length + 1) + " ta)");
  }

  function handleEditQuestion(e) {
    e.preventDefault();
    if (!editQuestion) return;
    const fd = new FormData(e.currentTarget);
    dispatch({
      type: "updateQuestion",
      testId: editQuestion.testId,
      questionId: editQuestion.question.id,
      patch: {
        topic: String(fd.get("topic")).trim(),
        text: String(fd.get("text")).trim(),
        options: [0, 1, 2, 3].map((i) => String(fd.get("o" + i)).trim()),
        correct: Number(fd.get("correct")),
      },
    });
    setEditQuestion(null);
    toast("Savol yangilandi");
  }

  function handleDeleteQuestion(testId, question) {
    if (!window.confirm("Bu savol o'chirilsinmi?")) return;
    dispatch({ type: "deleteQuestion", testId, questionId: question.id });
    toast("Savol o'chirildi");
  }

  function handleBulk(e) {
    e.preventDefault();
    if (!bulkFor) return;
    const fd = new FormData(e.currentTarget);
    const { questions, errors } = parseBulkQuestions(fd.get("text"));

    setBulkErrors(errors);
    if (!questions.length) {
      toast("Savol topilmadi — formatni tekshiring");
      return;
    }

    dispatch({ type: "addQuestions", testId: bulkFor, questions });
    toast(
      questions.length +
        " savol qo'shildi" +
        (errors.length ? " · " + errors.length + " qator o'qilmadi" : "")
    );
    if (!errors.length) setBulkFor(null);
  }

  function startTest(id, subset) {
    const test = db.tests.find((t) => t.id === id);
    if (!test || !test.questions.length) return;

    const bank = test.questions;
    let picked;
    if (subset && subset.length) {
      picked = subset.map((qid) => bank.find((q) => q.id === qid)).filter(Boolean);
    } else {
      picked = shuffle(bank).slice(0, Math.min(TEST_QUESTIONS, bank.length));
    }
    if (!picked.length) return;

    const orderMap = {};
    picked.forEach((q) => {
      orderMap[q.id] = shuffle(q.options.map((_, i) => i));
    });

    setOrders(orderMap);
    setQuestionIds(picked.map((q) => q.id));
    finishedRef.current = false;
    setTakingId(id);
    setAnswers({});
    setStudent("");
    setRemaining(TEST_SECONDS);
    setView("list");
    setResult(null);
  }

  function backToList() {
    setTakingId(null);
    setQuestionIds(null);
    setOrders({});
    setAnswers({});
    setRemaining(TEST_SECONDS);
  }

  function finishTest(auto = false) {
    if (!taking || !takingQuestions.length || finishedRef.current) return;
    finishedRef.current = true;

    const answered = Object.keys(answers).length;
    if (
      !auto &&
      answered < takingQuestions.length &&
      !window.confirm(
        "Hali " + (takingQuestions.length - answered) + " savol belgilanmagan. Yakunlaymizmi?"
      )
    ) {
      finishedRef.current = false;
      return;
    }

    let correct = 0;
    const perTopic = {};
    const wrongIds = [];
    takingQuestions.forEach((q) => {
      if (!perTopic[q.topic]) perTopic[q.topic] = { c: 0, t: 0 };
      perTopic[q.topic].t += 1;
      if (answers[q.id] === q.correct) {
        correct += 1;
        perTopic[q.topic].c += 1;
      } else {
        wrongIds.push(q.id);
      }
    });

    const attempt = {
      id: uid("at"),
      testId: taking.id,
      student: student.trim() || "Noma'lum o'quvchi",
      when: todayISO(),
      correct,
      total: takingQuestions.length,
      perTopic,
    };

    dispatch({ type: "addAttempt", attempt });
    setResult({ attempt, test: taking, auto, wrongIds });
    backToList();

    if (auto) toast("Vaqt tugadi — test avtomatik yakunlandi");
  }

  /* 5 daqiqalik taymer: vaqt tugasa test avtomatik yakunlanadi */
  useEffect(() => {
    if (!takingId) return;
    const id = setInterval(() => setRemaining((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [takingId]);

  useEffect(() => {
    if (takingId && remaining === 0) finishTest(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining, takingId]);

  /* ---------- 1. Test yechish formasi ---------- */
  if (taking) {
    return (
      <>
        <div className="pane-head">
          <h2>TestLab</h2>
          <p>Har bir test uchun 5 daqiqa vaqt beriladi — vaqt tugasa test avtomatik yakunlanadi.</p>
        </div>

        <div className="panel">
          <div className="row-controls">
            <button className="btn" onClick={backToList}>
              ← Orqaga
            </button>
            <label className="field">
              <span>O'quvchi ismi</span>
              <input
                type="text"
                maxLength={40}
                placeholder="Ism-familiya"
                value={student}
                readOnly={Boolean(profile)}
                title={profile ? "Ism hisobingizdan olinadi" : undefined}
                onChange={(e) => setStudent(e.target.value)}
              />
            </label>
            <span className={"timer" + (remaining <= 30 ? " is-low" : "")}>⏳ {clock(remaining)}</span>
          </div>

          {takingQuestions.length === 0 ? (
            <p className="empty">Bu testda hali savol yo'q.</p>
          ) : (
            <>
              {takingQuestions.map((q, i) => (
                <div className="q-block" key={q.id}>
                  <p className="q-text">
                    {i + 1}. {q.text}
                    <span className="q-topic">{q.topic}</span>
                  </p>
                  <div className="opt-list">
                    {(orders[q.id] || [0, 1, 2, 3]).map((oi) => (
                      <label className="opt" key={q.id + "-" + oi}>
                        <input
                          type="radio"
                          name={"q-" + q.id}
                          checked={answers[q.id] === oi}
                          onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                        />
                        {q.options[oi]}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
              <button className="btn btn-primary" onClick={() => finishTest(false)}>
                Yakunlash va natijani ko'rish
              </button>
            </>
          )}
        </div>
      </>
    );
  }

  /* ---------- 2. Umumiy sahifa ---------- */
  return (
    <>
      <div className="pane-head">
        <h2>TestLab</h2>
        <p>Test yarating, savollarni ommaviy kiriting — natija, baho va zaif mavzular avtomatik chiqadi.</p>
      </div>

      <div className="seg">
        <button
          className={"seg-btn" + (view === "list" ? " is-active" : "")}
          onClick={() => setView("list")}
        >
          Testlar
        </button>
        <button
          className={"seg-btn" + (view === "results" ? " is-active" : "")}
          onClick={() => setView("results")}
        >
          Natijalar va tahlil
        </button>
      </div>

      {view === "list" ? (
        <>
          <div className="toolbar">
            <button className="btn btn-primary" onClick={() => setNewTestOpen(true)}>
              + Yangi test
            </button>
            <span className="hint" style={{ alignSelf: "center" }}>
              Savollar 15 tadan ko'p bo'lsa, har urinishda tasodifiy 15 tasi beriladi.
            </span>
          </div>

          {db.tests.length === 0 ? (
            <p className="empty">Hozircha test yo'q. «Yangi test» tugmasini bosing.</p>
          ) : (
            <div className="test-list">
              {db.tests.map((t) => {
                const attempts = db.attempts.filter((a) => a.testId === t.id);
                const avg = attempts.length
                  ? Math.round(
                      (attempts.reduce((s, a) => s + a.correct / a.total, 0) / attempts.length) * 100
                    )
                  : null;

                return (
                  <article className="test-card" key={t.id}>
                    <span className="tag">{t.subject}</span>
                    <h4>{t.title}</h4>
                    <p className="muted">
                      {attempts.length} urinish
                      {avg !== null ? " · o'rtacha " + avg + "%" : ""}
                    </p>
                    <div className="actions">
                      <button
                        className="btn btn-primary btn-sm"
                        disabled={!t.questions.length}
                        onClick={() => startTest(t.id)}
                      >
                        Yechish
                      </button>
                      <button className="btn btn-sm" onClick={() => setQuestionFor(t.id)}>
                        + Savol
                      </button>
                      <button className="btn btn-sm" onClick={() => setEditTestId(t.id)}>
                        Tahrirlash
                      </button>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDeleteTest(t)}
                      >
                        O'chirish
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      ) : db.attempts.length === 0 ? (
        <p className="empty">Hozircha natija yo'q. «Testlar» bo'limidan testni yechib ko'ring.</p>
      ) : (
        <div className="panel">
          <div className="toolbar no-print">
            <input
              type="search"
              placeholder="O'quvchi ismi bo'yicha qidirish…"
              value={resultQuery}
              onChange={(e) => setResultQuery(e.target.value)}
            />
            <select
              aria-label="Test bo'yicha filtr"
              value={resultTest}
              onChange={(e) => setResultTest(e.target.value)}
            >
              <option value="all">Barcha testlar</option>
              {db.tests.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>
            <button className="btn" onClick={() => window.print()}>
              🖨 Chop etish
            </button>
          </div>

          <h3 className="print-title">Test natijalari va tahlil</h3>

          <div className="stat-value">{overall}%</div>
          <div className="stat-label">
            O'zlashtirish · {filteredAttempts.length} urinish · {studentRows.length} o'quvchi
          </div>

          <h3 className="section-title">Mavzular bo'yicha tahlil</h3>
          {topicStats.length ? (
            <Bars rows={topicStats.map((t) => ({ ...t, weak: t.pct < 60 }))} />
          ) : (
            <p className="empty">Bu filtr bo'yicha mavzu ma'lumoti yo'q.</p>
          )}
          <p className="hint" style={{ marginTop: 14 }}>
            {topicStats.some((t) => t.pct < 60)
              ? "Zaif mavzular: " +
                topicStats
                  .filter((t) => t.pct < 60)
                  .map((t) => t.label)
                  .join(", ") +
                " — shu mavzularga qo'shimcha dars ajratish tavsiya etiladi."
              : "Zaif mavzu aniqlanmadi."}
          </p>

          <h3 className="section-title">🏆 Reyting — eng ko'p ball to'plagan o'quvchilar</h3>
          {studentRows.length ? (
            <>
              <div className="podium">
                {studentRows.slice(0, 3).map((r, i) => (
                  <div className={"podium-card place-" + (i + 1)} key={r.name}>
                    <span className="place">
                      {["🥇", "🥈", "🥉"][i]} {i + 1}-o'rin
                    </span>
                    <b>{r.name}</b>
                    <em>
                      {r.avg}% o'rtacha · {r.count} urinish · {r.points}/{r.questions}{" "}
                      to'g'ri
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
                    <th>Urinishlar</th>
                    <th>To'g'ri javob</th>
                    <th>O'rtacha</th>
                    <th>Baho</th>
                    <th>Oxirgi sana</th>
                  </tr>
                </thead>
                <tbody>
                  {studentRows.map((s, i) => (
                    <tr key={s.name}>
                      <td>
                        <span className={"rank" + (i < 3 ? " rank-top" : "")}>
                          {i + 1}
                        </span>
                      </td>
                      <td>{s.name}</td>
                      <td>{s.count}</td>
                      <td>
                        <b>{s.points}</b> <span className="hint">/ {s.questions}</span>
                      </td>
                      <td>
                        <b>{s.avg}%</b>
                      </td>
                      <td>
                        <span className={"grade grade-" + s.grade}>{s.grade}</span>
                      </td>
                      <td>{fmtDate(s.last)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            </>
          ) : (
            <p className="empty">Filtrga mos o'quvchi topilmadi.</p>
          )}

          <h3 className="section-title">So'nggi urinishlar</h3>
          <div className="table-scroll">
            <table className="attempt-table">
              <thead>
                <tr>
                  <th>O'quvchi</th>
                  <th>Test</th>
                  <th>Sana</th>
                  <th>Natija</th>
                  <th>Baho</th>
                </tr>
              </thead>
              <tbody>
                {filteredAttempts.map((a) => {
                  const t = db.tests.find((x) => x.id === a.testId);
                  const pct = Math.round((a.correct / a.total) * 100);
                  const grade = gradeOf(pct);
                  return (
                    <tr key={a.id}>
                      <td>{a.student}</td>
                      <td>{t ? t.title : "—"}</td>
                      <td>{fmtDate(a.when)}</td>
                      <td>
                        <b>{pct}%</b> <span className="hint">({a.correct}/{a.total})</span>
                      </td>
                      <td>
                        <span className={"grade grade-" + grade}>{grade}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ---------- modallar ---------- */}
      {newTestOpen && (
        <Modal open onClose={() => setNewTestOpen(false)}>
          <h3>Yangi test</h3>
          <p className="modal-sub">Nom va fanni kiriting, keyin savollarni qo'shasiz.</p>
          <form className="form" onSubmit={handleNewTest}>
            <label>
              Test nomi
              <input type="text" name="title" required maxLength={80} placeholder="Masalan: Fizika testlari" />
            </label>
            <label>
              Fan
              <input type="text" name="subject" required maxLength={40} placeholder="Masalan: Fizika" />
            </label>
            <div className="form-actions">
              <button type="button" className="btn" onClick={() => setNewTestOpen(false)}>
                Bekor qilish
              </button>
              <button className="btn btn-primary">Yaratish</button>
            </div>
          </form>
        </Modal>
      )}

      {questionFor && (
        <Modal open onClose={() => setQuestionFor(null)}>
          <h3>Savol qo'shish</h3>
          <p className="modal-sub">{db.tests.find((t) => t.id === questionFor)?.title}</p>
          <QuestionForm
            onSubmit={handleAddQuestion}
            onCancel={() => setQuestionFor(null)}
            submitLabel="Qo'shish"
          />
        </Modal>
      )}

      {editQuestion && (
        <Modal open onClose={() => setEditQuestion(null)}>
          <h3>Savolni tahrirlash</h3>
          <p className="modal-sub">{db.tests.find((t) => t.id === editQuestion.testId)?.title}</p>
          <QuestionForm
            initial={editQuestion.question}
            onSubmit={handleEditQuestion}
            onCancel={() => setEditQuestion(null)}
            submitLabel="Saqlash"
          />
        </Modal>
      )}

      {editingTest && !editQuestion && !bulkFor && (
        <Modal open onClose={() => setEditTestId(null)}>
          <h3>Testni tahrirlash</h3>
          <p className="modal-sub">{editingTest.questions.length} savol</p>

          <form className="form" onSubmit={handleTestMeta}>
            <label>
              Test nomi
              <input type="text" name="title" required maxLength={80} defaultValue={editingTest.title} />
            </label>
            <label>
              Fan
              <input type="text" name="subject" required maxLength={40} defaultValue={editingTest.subject} />
            </label>
            <div className="form-actions">
              <button type="button" className="btn" onClick={() => setEditTestId(null)}>
                Yopish
              </button>
              <button className="btn btn-primary">Saqlash</button>
            </div>
          </form>

          <div className="q-manage">
            {editingTest.questions.length === 0 ? (
              <p className="empty">Hali savol yo'q.</p>
            ) : (
              editingTest.questions.map((q, i) => (
                <div className="q-manage-row" key={q.id}>
                  <span>
                    {i + 1}. {q.text}
                  </span>
                  <div>
                    <button
                      className="btn btn-sm"
                      onClick={() => setEditQuestion({ testId: editingTest.id, question: q })}
                    >
                      Tahrirlash
                    </button>
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => handleDeleteQuestion(editingTest.id, q)}
                    >
                      O'chirish
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn"
              onClick={() => {
                setBulkErrors([]);
                setBulkFor(editingTest.id);
              }}
            >
              📋 Savollarni ommaviy kiritish
            </button>
            <button type="button" className="btn" onClick={() => setQuestionFor(editingTest.id)}>
              + Bitta savol
            </button>
          </div>
        </Modal>
      )}

      {bulkFor && (
        <Modal open onClose={() => setBulkFor(null)}>
          <h3>Savollarni ommaviy kiritish</h3>
          <p className="modal-sub">
            Har bir savol — bitta qatorda. Format:{" "}
            <code>mavzu | savol | A | B | C | D | to'g'ri</code>
          </p>
          <form className="form" onSubmit={handleBulk}>
            <label>
              Savollar matni
              <textarea
                name="text"
                required
                rows={8}
                defaultValue={BULK_EXAMPLE}
                style={{ fontFamily: "ui-monospace, Menlo, Consolas, monospace", fontSize: 12.5 }}
              />
            </label>
            <p className="hint">
              To'g'ri javobni A/B/C/D yoki 1/2/3/4 bilan yozish mumkin. Mavzu yozilmasa —
              «Umumiy».
            </p>

            {bulkErrors.length > 0 && (
              <div className="alert">
                <b>{bulkErrors.length} qator o'qilmadi:</b>
                <ul className="err-list">
                  {bulkErrors.slice(0, 5).map((e) => (
                    <li key={e.line}>
                      {e.line}-qator: <code>{e.text.slice(0, 60)}</code>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="form-actions">
              <button type="button" className="btn" onClick={() => setBulkFor(null)}>
                Bekor qilish
              </button>
              <button className="btn btn-primary">Qo'shish</button>
            </div>
          </form>
        </Modal>
      )}

      {result && (
        <Modal open onClose={() => setResult(null)}>
          <h3>Natija: {Math.round((result.attempt.correct / result.attempt.total) * 100)}%</h3>
          <p className="modal-sub">
            {result.attempt.student} · {result.test.title} · {result.attempt.correct}/
            {result.attempt.total} to'g'ri javob · baho{" "}
            <span className={"grade grade-" + gradeOf(Math.round((result.attempt.correct / result.attempt.total) * 100))}>
              {gradeOf(Math.round((result.attempt.correct / result.attempt.total) * 100))}
            </span>
          </p>
          {result.auto && (
            <p className="hint" style={{ marginBottom: 12 }}>
              Vaqt tugadi — test avtomatik yakunlandi.
            </p>
          )}
          <Bars
            rows={Object.entries(result.attempt.perTopic).map(([label, v]) => {
              const pct = Math.round((v.c / v.t) * 100);
              return { label, pct, weak: pct < 60 };
            })}
          />
          <p className="hint" style={{ marginTop: 14 }}>
            {Object.entries(result.attempt.perTopic).some(([, v]) => (v.c / v.t) * 100 < 60) ? (
              <>
                Takrorlash kerak:{" "}
                <b>
                  {Object.entries(result.attempt.perTopic)
                    .filter(([, v]) => (v.c / v.t) * 100 < 60)
                    .map(([label]) => label)
                    .join(", ")}
                </b>
              </>
            ) : (
              "Barcha mavzular yaxshi o'zlashtirilgan."
            )}
          </p>
          <div className="form-actions">
            {result.wrongIds.length > 0 && (
              <button
                className="btn"
                onClick={() => {
                  const test = result.test;
                  setResult(null);
                  startTest(test.id, result.wrongIds);
                }}
              >
                Xato qilganlarimni takrorlash ({result.wrongIds.length})
              </button>
            )}
            <button className="btn btn-primary" onClick={() => setResult(null)}>
              Yopish
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
