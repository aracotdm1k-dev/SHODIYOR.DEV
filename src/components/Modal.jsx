/* ============================================================
   Modal — native <dialog> asosida. ESC va fon bosilganda yopiladi.
   ============================================================ */

import { useEffect, useRef } from "react";

export default function Modal({ open, onClose, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const handleClick = (e) => {
      if (e.target === el) onClose?.();
    };
    const handleCancel = (e) => {
      e.preventDefault();
      onClose?.();
    };

    el.addEventListener("click", handleClick);
    el.addEventListener("cancel", handleCancel);
    return () => {
      el.removeEventListener("click", handleClick);
      el.removeEventListener("cancel", handleCancel);
    };
  }, [onClose]);

  return (
    <dialog ref={ref} className="modal">
      <div className="modal-inner">{children}</div>
    </dialog>
  );
}
