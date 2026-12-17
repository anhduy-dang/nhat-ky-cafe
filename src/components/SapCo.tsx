import type { ReactNode } from "react";

export function SapCo({ moTa, children }: { moTa: string; children?: ReactNode }) {
  return (
    <div className="vung trong">
      <h2 className="tieu-de-2">Sắp có</h2>
      <p className="mo-ta">{moTa}</p>
      {children}
    </div>
  );
}
