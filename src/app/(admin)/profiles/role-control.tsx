"use client";

import { useRef, useState, useTransition } from "react";
import { changeProfileRole } from "./actions";

export function RoleControl({ id, email, admin }: {
  id: string;
  email: string;
  admin: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const current = admin ? "Superadmin" : "Reader";
  const next = admin ? "Reader" : "Superadmin";

  function confirmChange() {
    startTransition(async () => {
      const result = await changeProfileRole(id, email, admin, !admin);
      dialog.current?.close();
      setMessage(result.error ?? "Role saved");
    });
  }

  return (
    <>
      <select
        className={admin ? "role-badge role-select admin" : "role-badge role-select"}
        aria-label={`Role for ${email}`}
        value={current}
        disabled={pending}
        onChange={() => {
          setMessage("");
          dialog.current?.showModal();
        }}
      >
        <option>Reader</option>
        <option>Superadmin</option>
      </select>
      <small className="role-message" role="status">{message}</small>
      <dialog
        className="role-dialog"
        ref={dialog}
        aria-labelledby={`role-title-${id}`}
        aria-describedby={`role-detail-${id}`}
        onCancel={(event) => { if (pending) event.preventDefault(); }}
      >
        <p className="eyebrow">{current} → {next}</p>
        <h2 id={`role-title-${id}`}>Change role to {next}?</h2>
        <p id={`role-detail-${id}`}>
          <strong>{email}</strong>{" "}
          {admin
            ? "will lose admin access to Cover Match and Prompt Chain Studio. Their reader profile and covers will stay intact."
            : "will gain full admin access to Cover Match and Prompt Chain Studio, including permission to change other users’ roles."}
        </p>
        <div>
          <button type="button" className="button button-secondary" disabled={pending}
            onClick={() => dialog.current?.close()}>Cancel</button>
          <button type="button" className="button button-primary" disabled={pending}
            onClick={confirmChange}>{pending ? "Saving…" : `Make ${next}`}</button>
        </div>
      </dialog>
    </>
  );
}
