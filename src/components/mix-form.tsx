"use client";

import { useState } from "react";

type Mix = {
  system_weight: number;
  context_weight: number;
  user_weight: number;
  notes: string | null;
};

export function MixForm({ mix, name, action }: {
  mix: Mix;
  name: string;
  action: (data: FormData) => Promise<void>;
}) {
  const [weights, setWeights] = useState([mix.system_weight, mix.context_weight, mix.user_weight].map(String));
  const total = weights.reduce((sum, value) => sum + Number(value), 0);
  const valid = total === 100 && weights.every(value => value !== "" && Number.isInteger(Number(value)) && Number(value) >= 0);
  return (
    <form action={action} className="panel settings-form">
      <div><span className="mini-label">{name}</span><h3>Input balance</h3></div>
      <div className="form-grid three">
        {["System", "Context", "User"].map((label, index) => (
          <label key={label}>{label}
            <input name={label.toLowerCase() + "Weight"} type="number" min="0" max="100" required
              value={weights[index]} onChange={event => setWeights(weights.map((v, i) => i === index ? event.target.value : v))} />
          </label>
        ))}
      </div>
      <label>Notes<textarea name="notes" rows={3} maxLength={600} defaultValue={mix.notes ?? ""} /></label>
      <div className="form-actions mix-actions">
        <output aria-live="polite" className={valid ? "status-badge success" : "status-badge failed"}>Total {total} / 100</output>
        <button disabled={!valid} className="button button-primary" type="submit">Update mix</button>
      </div>
    </form>
  );
}
