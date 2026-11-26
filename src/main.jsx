import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { AppProvider } from "./store/AppProvider.jsx";
import { ToastProvider } from "./components/Toast.jsx";
import "./styles.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AppProvider>
      <ToastProvider>
        <App />
      </ToastProvider>
    </AppProvider>
  </React.StrictMode>
);

/* PWA: ishlab chiqarish yig'ilmasida service worker'ni ro'yxatdan o'tkazamiz.
   Dev rejimida keshlash HMR bilan to'qnashmasligi uchun o'chirilgan. */
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => undefined);
  });
}
