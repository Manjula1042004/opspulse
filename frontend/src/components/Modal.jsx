import { useEffect, useRef } from 'react';

// Uses the browser's own dialog, which handles Escape and keyboard focus
export default function Modal({ title, onClose, children }) {
  const dialog = useRef(null);

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal();
  }, []);

  return (
    <dialog ref={dialog} className="modal" onClose={onClose} onClick={(e) => e.target === dialog.current && onClose()}>
      <div className="modal-body">
        <div className="row between">
          <h3>{title}</h3>
          <button type="button" className="btn ghost icon" onClick={onClose} aria-label="Close">✕</button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
