/* ============================================================
   4-modul — Kutubxona: katalog, o'quvchilar daftori, navbat,
   jarima hisobi, berish/qaytarish va muddat nazorati.
   ============================================================ */

import { useMemo, useState } from "react";
import { useApp } from "../store/AppProvider.jsx";
import { useToast } from "../components/Toast.jsx";
import Modal from "../components/Modal.jsx";
import {
  FINE_PER_DAY,
  LOAN_DAYS,
  addDays,
  availableOf,
  daysLeft,
  fineOf,
  fmtDate,
  hueOf,
  normName,
  overdueOf,
  todayISO,
  uid,
} from "../lib/helpers.js";

const SORTS = {
  default(a, b) {
    const oa = overdueOf(a) > 0 ? 0 : 1;
    const ob = overdueOf(b) > 0 ? 0 : 1;
    if (oa !== ob) return oa - ob;
    const aa = availableOf(a) > 0 ? 0 : 1;
    const ab = availableOf(b) > 0 ? 0 : 1;
    if (aa !== ab) return aa - ab;
    return a.title.localeCompare(b.title, "uz");
  },
  title: (a, b) => a.title.localeCompare(b.title, "uz"),
  author: (a, b) => a.author.localeCompare(b.author, "uz") || a.title.localeCompare(b.title, "uz"),
  available: (a, b) => availableOf(b) - availableOf(a) || a.title.localeCompare(b.title, "uz"),
  overdue: (a, b) => overdueOf(b) - overdueOf(a) || a.title.localeCompare(b.title, "uz"),
};

function sum(n) {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

export default function LibraryPage() {
  const { db, dispatch } = useApp();
  const toast = useToast();

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [genre, setGenre] = useState("all");
  const [sort, setSort] = useState("default");
  const [issueId, setIssueId] = useState(null);
  const [reserveId, setReserveId] = useState(null);
  const [editId, setEditId] = useState(null);
  const [addOpen, setAddOpen] = useState(false);
  const [borrowerOpen, setBorrowerOpen] = useState(null);

  const allBooks = db.library.books;
  const borrowers = db.library.borrowers || [];

  const genres = useMemo(
    () => [...new Set(allBooks.map((b) => b.genre))].sort((a, b) => a.localeCompare(b, "uz")),
    [allBooks]
  );

  const summary = useMemo(() => {
    const loaned = allBooks.reduce((s, b) => s + b.loans.length, 0);
    return {
      titles: allBooks.length,
      copies: allBooks.reduce((s, b) => s + b.copies, 0),
      loaned,
      overdue: allBooks.reduce((s, b) => s + overdueOf(b), 0),
      fines: allBooks.reduce((s, b) => s + b.loans.reduce((x, l) => x + fineOf(l), 0), 0),
      reservations: allBooks.reduce((s, b) => s + b.reservations.length, 0),
    };
  }, [allBooks]);

  const borrowerRows = useMemo(
    () =>
      borrowers
        .map((br) => {
          const active = [];
          allBooks.forEach((book) =>
            book.loans.forEach((loan) => {
              if (loan.borrowerId === br.id) active.push({ book, loan });
            })
          );
          return {
            ...br,
            active,
            overdue: active.filter((x) => x.loan.due < todayISO()).length,
          };
        })
        .sort((a, b) => a.name.localeCompare(b.name, "uz")),
    [borrowers, allBooks]
  );

  const books = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = allBooks.filter((b) => {
      const hay = (b.title + " " + b.author + " " + b.inv + " " + b.genre).toLowerCase();
      if (q && !hay.includes(q)) return false;
      if (genre !== "all" && b.genre !== genre) return false;
      if (status === "available" && availableOf(b) === 0) return false;
      if (status === "loaned" && b.loans.length === 0) return false;
      if (status === "overdue" && overdueOf(b) === 0) return false;
      if (status === "reserved" && b.reservations.length === 0) return false;
      return true;
    });
    return [...filtered].sort(SORTS[sort] || SORTS.default);
  }, [allBooks, query, status, genre, sort]);

  const issueBook = issueId ? allBooks.find((b) => b.id === issueId) : null;
  const reserveBook = reserveId ? allBooks.find((b) => b.id === reserveId) : null;
  const editBook = editId ? allBooks.find((b) => b.id === editId) : null;
  const borrower = borrowerOpen ? borrowerRows.find((b) => b.id === borrowerOpen) : null;

  /* O'quvchini ismi bo'yicha topish yoki daftorga qo'shish */
  function ensureBorrower(rawName) {
    const name = String(rawName || "").trim().replace(/\s+/g, " ");
    if (!name) return null;
    const key = normName(name);
    const found = borrowers.find((b) => normName(b.name) === key);
    if (found) return found;

    const fresh = { id: uid("br"), name };
    dispatch({ type: "addBorrower", borrower: fresh });
    return fresh;
  }

  function handleIssue(e) {
    e.preventDefault();
    if (!issueBook) return;
    const fd = new FormData(e.currentTarget);
    const person = ensureBorrower(fd.get("borrower"));
    if (!person) return;

    dispatch({
      type: "issueBook",
      bookId: issueBook.id,
      loan: {
        id: uid("l"),
        borrowerId: person.id,
        borrower: person.name,
        due: String(fd.get("due")),
      },
    });
    setIssueId(null);
    toast("«" + issueBook.title + "» " + person.name + "ga berildi");
  }

  function handleReserve(e) {
    e.preventDefault();
    if (!reserveBook) return;
    const fd = new FormData(e.currentTarget);
    const person = ensureBorrower(fd.get("borrower"));
    if (!person) return;

    if (reserveBook.reservations.some((r) => r.borrowerId === person.id)) {
      toast("Bu o'quvchi allaqachon navbatda");
      return;
    }

    dispatch({
      type: "reserveBook",
      bookId: reserveBook.id,
      reservation: {
        id: uid("rv"),
        borrowerId: person.id,
        borrower: person.name,
        when: todayISO(),
      },
    });
    setReserveId(null);
    toast(person.name + " navbatga yozildi (" + (reserveBook.reservations.length + 1) + "-o'rin)");
  }

  function returnBook(book, loan) {
    const late = loan.due < todayISO();
    const fine = fineOf(loan);
    dispatch({ type: "returnBook", bookId: book.id, loanId: loan.id });
    toast(
      "Qaytarildi: " +
        loan.borrower +
        (late ? " · jarima " + sum(fine) + " so'm" : "") +
        (book.reservations.length ? " · navbatda " + book.reservations.length + " kishi" : "")
    );
  }

  function handleAddBook(e) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);

    let maxInv = 0;
    allBooks.forEach((b) => {
      const n = parseInt(String(b.inv).replace(/\D/g, ""), 10);
      if (!isNaN(n) && n > maxInv) maxInv = n;
    });
    const inv = "INV-" + String(maxInv + 1).padStart(3, "0");

    dispatch({
      type: "addBook",
      book: {
        id: uid("b"),
        inv,
        title: String(fd.get("title")).trim(),
        author: String(fd.get("author")).trim(),
        genre: String(fd.get("genre")).trim(),
        copies: Math.max(1, Number(fd.get("copies")) || 1),
        loans: [],
        reservations: [],
      },
    });
    setAddOpen(false);
    toast("Kitob qo'shildi: " + inv);
  }

  function handleEditBook(e) {
    e.preventDefault();
    if (!editBook) return;

    const fd = new FormData(e.currentTarget);
    const copies = Math.max(1, Number(fd.get("copies")) || 1);

    if (copies < editBook.loans.length) {
      toast("Nusxalar soni berilgan kitoblar sonidan kam bo'lishi mumkin emas");
      return;
    }

    dispatch({
      type: "updateBook",
      bookId: editBook.id,
      patch: {
        title: String(fd.get("title")).trim(),
        author: String(fd.get("author")).trim(),
        genre: String(fd.get("genre")).trim(),
        copies,
      },
    });
    setEditId(null);
    toast("Kitob ma'lumotlari yangilandi");
  }

  function renderCard(b) {
    const avail = availableOf(b);
    const over = overdueOf(b);
    const initials = b.title
      .split(" ")
      .slice(0, 2)
      .map((w) => w.charAt(0))
      .join("")
      .toUpperCase();

    let badge;
    if (over > 0) badge = <span className="badge badge-danger">{over} ta muddati o'tgan</span>;
    else if (avail === 0) badge = <span className="badge badge-warn">Hammasi berilgan</span>;
    else badge = <span className="badge badge-ok">{avail} ta mavjud</span>;

    return (
      <article className="card" key={b.id}>
        <div className="card-top">
          <div className="cover" style={{ "--h": hueOf(b.genre) }}>
            {initials}
          </div>
          <div className="card-head">
            <h4>{b.title}</h4>
            <p className="author">{b.author}</p>
          </div>
        </div>

        <div className="meta">
          <span className="tag">{b.genre}</span>
          <span className="inv">{b.inv}</span>
        </div>

        <div className="line">
          {badge}
          <span className="copies">
            {avail}/{b.copies} nusxa
          </span>
        </div>

        <div className="card-actions">
          <button className="btn btn-primary" disabled={avail === 0} onClick={() => setIssueId(b.id)}>
            Berish
          </button>
          {avail === 0 && (
            <button className="btn" onClick={() => setReserveId(b.id)}>
              Navbatga yozish
            </button>
          )}
          <button className="btn" onClick={() => setEditId(b.id)}>
            Tahrirlash
          </button>
        </div>

        {b.loans.length ? (
          <ul className="loans">
            {b.loans.map((l) => {
              const left = daysLeft(l.due);
              const late = left < 0;
              return (
                <li className={"loan" + (late ? " loan-late" : "")} key={l.id}>
                  <div>
                    <b>{l.borrower}</b>
                    <span>
                      {late ? Math.abs(left) + " kun kechikdi" : left + " kun qoldi"} ·{" "}
                      {fmtDate(l.due)}
                    </span>
                    {late && (
                      <span className="fine">jarima {sum(fineOf(l))} so'm</span>
                    )}
                  </div>
                  <button className="btn btn-sm" onClick={() => returnBook(b, l)}>
                    Qaytarish
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="no-loans">Hozircha hech kimda emas</p>
        )}

        {b.reservations.length > 0 && (
          <div className="queue">
            <span className="queue-title">Navbat · {b.reservations.length}</span>
            {b.reservations.map((r) => (
              <div className="queue-row" key={r.id}>
                <span>{r.borrower}</span>
                <button
                  className="btn btn-sm"
                  onClick={() =>
                    dispatch({
                      type: "cancelReservation",
                      bookId: b.id,
                      reservationId: r.id,
                    })
                  }
                >
                  Bekor
                </button>
              </div>
            ))}
          </div>
        )}
      </article>
    );
  }

  return (
    <>
      <div className="pane-head">
        <h2>Kutubxona katalogi</h2>
        <p>
          Kitob qidirish, berish, navbatga yozish va jarima hisobi — qaytarish muddati o'tganlar
          qizil rangda.
        </p>
      </div>

      <div className="lib-summary">
        <div className="stat">
          <span className="stat-value">{summary.titles}</span>
          <span className="stat-label">Katalogdagi nomlar</span>
        </div>
        <div className="stat">
          <span className="stat-value">{summary.copies}</span>
          <span className="stat-label">Jami nusxalar</span>
        </div>
        <div className="stat">
          <span className="stat-value">{summary.loaned}</span>
          <span className="stat-label">Hozir o'quvchilarda</span>
        </div>
        <div className={"stat" + (summary.overdue ? " is-danger" : " is-ok")}>
          <span className="stat-value">{summary.overdue}</span>
          <span className="stat-label">Muddati o'tgan nusxalar</span>
        </div>
        <div className={"stat" + (summary.fines ? " is-danger" : "")}>
          <span className="stat-value">{sum(summary.fines)}</span>
          <span className="stat-label">Jarima (so'm) · {FINE_PER_DAY}/kun</span>
        </div>
      </div>

      {summary.overdue > 0 && (
        <div className="alert">
          <b>{summary.overdue} ta nusxa muddati o'tgan.</b> Qaytarishni eslatib, keyingi
          o'quvchilarga navbatni bo'shatish tavsiya etiladi.
        </div>
      )}

      <div className="panel borrower-panel">
        <div className="borrowers-head">
          <h3>O'quvchilar daftori</h3>
          <span className="hint">
            {borrowers.length} o'quvchi
            {summary.reservations ? " · navbatda " + summary.reservations : ""}
          </span>
        </div>
        {borrowerRows.length === 0 ? (
          <p className="hint">Hali o'quvchi yo'q — kitob berganda avtomatik qo'shiladi.</p>
        ) : (
          <div className="borrower-chips">
            {borrowerRows.map((b) => (
              <button
                className={"borrower-chip" + (b.overdue ? " is-late" : "")}
                key={b.id}
                onClick={() => setBorrowerOpen(b.id)}
              >
                <b>{b.name}</b>
                <span>
                  {b.active.length} kitob
                  {b.overdue ? " · " + b.overdue + " kechikkan" : ""}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="toolbar">
        <input
          type="search"
          placeholder="Kitob nomi, muallif yoki inventar raqami…"
          autoComplete="off"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          aria-label="Holat bo'yicha filtr"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="all">Barcha holatlar</option>
          <option value="available">Mavjud</option>
          <option value="loaned">Berilgan</option>
          <option value="overdue">Muddati o'tgan</option>
          <option value="reserved">Navbatda</option>
        </select>
        <select
          aria-label="Janr bo'yicha filtr"
          value={genre}
          onChange={(e) => setGenre(e.target.value)}
        >
          <option value="all">Barcha janrlar</option>
          {genres.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
        <select
          aria-label="Saralash tartibi"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="default">Kechikkanlar birinchi</option>
          <option value="title">Nom bo'yicha (A–Z)</option>
          <option value="author">Muallif bo'yicha (A–Z)</option>
          <option value="available">Mavjud nusxa ko'p</option>
          <option value="overdue">Kechikish ko'p</option>
        </select>
        <button className="btn btn-primary" onClick={() => setAddOpen(true)}>
          + Kitob qo'shish
        </button>
      </div>

      <p className="result-count">
        {books.length} nom topildi · jamoat katalogida {summary.titles} nom, {summary.copies} nusxa
        {genre !== "all" ? " · janr: " + genre : ""}
      </p>

      {books.length === 0 ? (
        <p className="empty">Hech narsa topilmadi. Filtrlarni o'zgartirib ko'ring.</p>
      ) : (
        <div className="lib-grid">{books.map(renderCard)}</div>
      )}

      <datalist id="genreList">
        <option value="Roman" />
        <option value="Qissa" />
        <option value="Darslik" />
        <option value="Tarixiy" />
        <option value="Doston" />
        <option value="Qo'llanma" />
      </datalist>

      <datalist id="borrowerList">
        {borrowers.map((b) => (
          <option key={b.id} value={b.name} />
        ))}
      </datalist>

      {issueBook && (
        <Modal open onClose={() => setIssueId(null)}>
          <h3>Kitobni berish</h3>
          <p className="modal-sub">
            {issueBook.title} · {issueBook.author} · {issueBook.inv}
          </p>
          <form className="form" onSubmit={handleIssue}>
            <label>
              O'quvchi (ism-familiya)
              <input
                type="text"
                name="borrower"
                required
                maxLength={60}
                list="borrowerList"
                placeholder="Masalan: Ali Valiyev"
                autoComplete="off"
              />
            </label>
            <label>
              Qaytarish sanasi
              <input
                type="date"
                name="due"
                required
                defaultValue={addDays(todayISO(), LOAN_DAYS)}
                min={todayISO()}
              />
            </label>
            <div className="form-actions">
              <button type="button" className="btn" onClick={() => setIssueId(null)}>
                Bekor qilish
              </button>
              <button className="btn btn-primary">Berish</button>
            </div>
          </form>
        </Modal>
      )}

      {reserveBook && (
        <Modal open onClose={() => setReserveId(null)}>
          <h3>Navbatga yozish</h3>
          <p className="modal-sub">
            {reserveBook.title} · barcha {reserveBook.copies} nusxa berilgan
            {reserveBook.reservations.length
              ? " · navbatda " + reserveBook.reservations.length + " kishi"
              : ""}
          </p>
          <form className="form" onSubmit={handleReserve}>
            <label>
              O'quvchi (ism-familiya)
              <input
                type="text"
                name="borrower"
                required
                maxLength={60}
                list="borrowerList"
                placeholder="Masalan: Ali Valiyev"
                autoComplete="off"
              />
            </label>
            <p className="hint">Kitob qaytarilganda navbatdagilarga xabar berish tavsiya etiladi.</p>
            <div className="form-actions">
              <button type="button" className="btn" onClick={() => setReserveId(null)}>
                Bekor qilish
              </button>
              <button className="btn btn-primary">Navbatga yozish</button>
            </div>
          </form>
        </Modal>
      )}

      {borrower && (
        <Modal open onClose={() => setBorrowerOpen(null)}>
          <h3>{borrower.name}</h3>
          <p className="modal-sub">
            {borrower.active.length} kitob qo'lida
            {borrower.overdue ? " · " + borrower.overdue + " kechikkan" : ""}
          </p>
          {borrower.active.length === 0 ? (
            <p className="empty">Hozir qo'lida kitob yo'q.</p>
          ) : (
            <ul className="loans">
              {borrower.active.map(({ book, loan }) => {
                const left = daysLeft(loan.due);
                return (
                  <li className={"loan" + (left < 0 ? " loan-late" : "")} key={loan.id}>
                    <div>
                      <b>{book.title}</b>
                      <span>
                        {fmtDate(loan.due)} gacha ·{" "}
                        {left < 0 ? Math.abs(left) + " kun kechikdi" : left + " kun qoldi"}
                      </span>
                      {left < 0 && <span className="fine">jarima {sum(fineOf(loan))} so'm</span>}
                    </div>
                    <button className="btn btn-sm" onClick={() => returnBook(book, loan)}>
                      Qaytarish
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          <div className="form-actions">
            <button className="btn" onClick={() => setBorrowerOpen(null)}>
              Yopish
            </button>
          </div>
        </Modal>
      )}

      {editBook && (
        <Modal open onClose={() => setEditId(null)}>
          <h3>Kitobni tahrirlash</h3>
          <p className="modal-sub">
            {editBook.inv} · hozir {editBook.loans.length} ta nusxa o'quvchilarda
          </p>
          <form className="form" onSubmit={handleEditBook}>
            <label>
              Kitob nomi
              <input type="text" name="title" required maxLength={90} defaultValue={editBook.title} />
            </label>
            <label>
              Muallif
              <input type="text" name="author" required maxLength={70} defaultValue={editBook.author} />
            </label>
            <div className="form-row">
              <label>
                Janr
                <input
                  type="text"
                  name="genre"
                  required
                  maxLength={30}
                  list="genreList"
                  defaultValue={editBook.genre}
                />
              </label>
              <label>
                Nusxalar soni
                <input
                  type="number"
                  name="copies"
                  min={Math.max(1, editBook.loans.length)}
                  max="99"
                  defaultValue={editBook.copies}
                  required
                />
              </label>
            </div>
            <p className="hint">Nusxalar sonini berilgan kitoblar sonidan kam qilib bo'lmaydi.</p>
            <div className="form-actions">
              <button type="button" className="btn" onClick={() => setEditId(null)}>
                Bekor qilish
              </button>
              <button className="btn btn-primary">Saqlash</button>
            </div>
          </form>
        </Modal>
      )}

      {addOpen && (
        <Modal open onClose={() => setAddOpen(false)}>
          <h3>Yangi kitob</h3>
          <p className="modal-sub">Katalogga yangi nom qo'shish.</p>
          <form className="form" onSubmit={handleAddBook}>
            <label>
              Kitob nomi
              <input type="text" name="title" required maxLength={90} />
            </label>
            <label>
              Muallif
              <input type="text" name="author" required maxLength={70} />
            </label>
            <div className="form-row">
              <label>
                Janr
                <input
                  type="text"
                  name="genre"
                  required
                  maxLength={30}
                  list="genreList"
                  placeholder="Roman, Darslik…"
                />
              </label>
              <label>
                Nusxalar soni
                <input type="number" name="copies" min="1" max="99" defaultValue="1" required />
              </label>
            </div>
            <div className="form-actions">
              <button type="button" className="btn" onClick={() => setAddOpen(false)}>
                Bekor qilish
              </button>
              <button className="btn btn-primary">Qo'shish</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
