/* ============================================================
   Ilova qobig'i: kirish nazorati, yuqori panel, tablar va sahifa.
   ============================================================ */

import { useState } from "react";
import Dashboard from "./pages/Dashboard.jsx";
import SchedulePage from "./pages/SchedulePage.jsx";
import JournalPage from "./pages/JournalPage.jsx";
import GradesPage from "./pages/GradesPage.jsx";
import TestsPage from "./pages/TestsPage.jsx";
import NavPage from "./pages/NavPage.jsx";
import LibraryPage from "./pages/LibraryPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import AccessCodes from "./components/AccessCodes.jsx";
import { clearSession, loadSession, saveSession } from "./lib/auth.js";

const TABS = [
  { id: "home", label: "Bosh sahifa" },
  { id: "schedule", label: "📅 Dars jadvali" },
  { id: "journal", label: "🗒 Jurnal" },
  { id: "grades", label: "🏅 Baholar" },
  { id: "tests", label: "📝 Testlar" },
  { id: "nav", label: "🧭 Navigatsiya" },
  { id: "library", label: "📚 Kutubxona" },
  { id: "profile", label: "👤 Profil" },
];

/* O'quvchi rejimida ko'rinadigan bo'limlar (jurnal — o'qituvchi uchun) */
const STUDENT_TABS = new Set(["home", "schedule", "grades", "tests", "nav", "library", "profile"]);

/* O'qituvchi rejimida ko'rinmaydigan bo'limlar (testlar — o'quvchilar uchun) */
const TEACHER_HIDDEN_TABS = new Set(["tests"]);

export default function App() {
  const [session, setSession] = useState(() => loadSession());
  const [tab, setTab] = useState("home");
  const [navTarget, setNavTarget] = useState(null);
  const [codesOpen, setCodesOpen] = useState(false);

  function go(next, target) {
    if (next === "nav" && target) {
      // Har bosishda yangi obyekt — NavPage qayta ishlashi uchun
      setNavTarget({ id: target, seq: Date.now() });
    }
    setTab(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleLogin(next) {
    saveSession(next);
    setSession(next);
    setTab("home");
    setNavTarget(null);
    window.scrollTo({ top: 0 });
  }

  function logout() {
    clearSession();
    setSession(null);
    setTab("home");
    setNavTarget(null);
    setCodesOpen(false);
  }

  if (!session) return <LoginPage onLogin={handleLogin} />;

  const isTeacher = session.role === "teacher";
  const tabs = isTeacher
    ? TABS.filter((t) => !TEACHER_HIDDEN_TABS.has(t.id))
    : TABS.filter((t) => STUDENT_TABS.has(t.id));
  const activeTab = tabs.some((t) => t.id === tab) ? tab : "home";
  const roleLabel = isTeacher ? "O'qituvchi" : session.className || "O'quvchi";
  const initial = (session.name || "?").trim().charAt(0).toUpperCase();

  return (
    <>
      <header className="appbar">
        <div className="appbar-inner">
          <div className="brand">
            <div className="brand-mark">SM</div>
            <div>
              <h1>SmartMaktab</h1>
              <p>{isTeacher ? "O'qituvchi paneli" : "O'quvchi paneli"}</p>
            </div>
          </div>

          <div className="appbar-actions">
            {isTeacher && (
              <button className="btn btn-sm btn-ghost" onClick={() => setCodesOpen(true)}>
                🔑 Kodlar
              </button>
            )}
            <button className="btn btn-sm btn-ghost" onClick={logout}>
              Chiqish
            </button>
            <button
              className="user-chip"
              title={session.name}
              aria-label="Profilga o'tish"
              onClick={() => go("profile")}
            >
              <span className="user-avatar">{initial}</span>
              <span className="user-meta">
                <b>{session.name}</b>
                <em>{roleLabel}</em>
              </span>
            </button>
          </div>
        </div>
      </header>

      <nav className="tabs">
        {tabs.map((t) => (
          <button
            key={t.id}
            className={"tab" + (activeTab === t.id ? " is-active" : "")}
            onClick={() => go(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <main className="wrap">
        {activeTab === "home" && <Dashboard onGo={go} isTeacher={isTeacher} />}
        {activeTab === "schedule" && (
          <SchedulePage
            onGo={go}
            isTeacher={isTeacher}
            profile={
              isTeacher
                ? null
                : { classId: session.classId, className: session.className }
            }
          />
        )}
        {activeTab === "journal" && <JournalPage />}
        {activeTab === "grades" && (
          <GradesPage
            profile={isTeacher ? null : { classId: session.classId, studentId: session.studentId }}
          />
        )}
        {activeTab === "tests" && <TestsPage profile={isTeacher ? null : session} />}
        {activeTab === "nav" && <NavPage navTarget={navTarget} />}
        {activeTab === "library" && <LibraryPage />}
        {activeTab === "profile" && (
          <ProfilePage session={session} onLogin={handleLogin} onLogout={logout} />
        )}
      </main>

      {isTeacher && <AccessCodes open={codesOpen} onClose={() => setCodesOpen(false)} />}
    </>
  );
}
