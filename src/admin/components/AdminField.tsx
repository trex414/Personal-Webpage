import type { ReactNode } from 'react';

const AdminField = ({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: ReactNode }) => (
  <label className="block">
    <span className="text-sm font-semibold text-slate-800">{label}</span>
    {hint && <span className="ml-2 text-xs text-slate-500">{hint}</span>}
    <div className="mt-1.5">{children}</div>
    {error && <span className="mt-1 block text-xs font-medium text-red-600">{error}</span>}
  </label>
);

export default AdminField;
