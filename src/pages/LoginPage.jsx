/* ============================================================
   Kirish ekrani — sayt faqat maktab o'quvchilari va
   o'qituvchilari uchun ochiladi.
   ============================================================ */

import LoginForm from "../components/LoginForm.jsx";

export default function LoginPage({ onLogin }) {
  return (
    <div className="login">
      <div className="login-shell">
        <section className="login-hero">
          <div className="brand-mark">SM</div>
          <h2>SmartMaktab</h2>
          <p>
            Maktabingizning barcha xizmatlari bitta joyda: dars jadvali, baholar, testlar,
            kutubxona va binodagi yo'nalish.
          </p>
          <ul>
            <li>Haftalik dars jadvali va o'zgarishlar</li>
            <li>Baholar, davomat va sinf reytingi</li>
            <li>Har bir fandan 15 savolli testlar</li>
            <li>Kutubxona va navigatsiya xizmati</li>
          </ul>
          <span className="login-badge">🔒 Kirish faqat maktab a'zolari uchun</span>
        </section>

        <section className="login-card">
          <LoginForm onLogin={onLogin} />
        </section>
      </div>
    </div>
  );
}
