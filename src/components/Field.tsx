import type { ReactNode } from 'react';

/** A wrapping label keeps the visible label and native control associated. */
export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}
