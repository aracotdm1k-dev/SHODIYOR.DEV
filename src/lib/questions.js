/* ============================================================
   Savollarni ommaviy kiritish (yopishtirilgan matndan).
   Formatlar (har bir savol — bitta qatorda):
     mavzu | savol | A | B | C | D | to'g'ri
     savol | A | B | C | D | to'g'ri        (mavzu — «Umumiy»)
   To'g'ri javob: A/B/C/D yoki 1/2/3/4.
   '#' bilan boshlangan qatorlar va bo'sh qatorlar tashlab yuboriladi.
   ============================================================ */

import { uid } from "./helpers.js";

const KEYS = ["A", "B", "C", "D"];

function parseCorrect(raw) {
  const s = String(raw || "").trim().toUpperCase();
  const letter = KEYS.indexOf(s);
  if (letter !== -1) return letter;
  const n = Number(s);
  return n >= 1 && n <= 4 ? n - 1 : -1;
}

function pickTopic(parts) {
  if (parts.length >= 7) {
    return { topic: parts[0], body: parts.slice(1) };
  }
  return { topic: "Umumiy", body: parts };
}

export function parseBulkQuestions(text) {
  const questions = [];
  const errors = [];

  String(text)
    .split(/\r?\n/)
    .forEach((raw, index) => {
      const line = raw.trim();
      if (!line || line.startsWith("#")) return;

      const parts = line.split("|").map((s) => s.trim());
      if (parts.length < 6) {
        errors.push({ line: index + 1, text: raw });
        return;
      }

      const { topic, body } = pickTopic(parts);
      const [text0, o0, o1, o2, o3, correctRaw] = body;
      const correct = parseCorrect(correctRaw);

      if (!text0 || !o0 || !o1 || !o2 || !o3 || correct === -1) {
        errors.push({ line: index + 1, text: raw });
        return;
      }

      questions.push({
        id: uid("q"),
        topic: topic || "Umumiy",
        text: text0,
        options: [o0, o1, o2, o3],
        correct,
      });
    });

  return { questions, errors };
}

export const BULK_EXAMPLE = [
  "# mavzu | savol | A | B | C | D | to'g'ri",
  "Algebra | 2x + 7 = 19 tenglamaning ildizi nechaga teng? | 4 | 6 | 7 | 12 | B",
  "Geometriya | Uchburchak ichki burchaklari yig'indisi? | 90 | 180 | 270 | 360 | 2",
].join("\n");
