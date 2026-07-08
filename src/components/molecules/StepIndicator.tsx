/**
 * StepIndicator (molecule) — 4 bar pil. Terisi memakai warna langkah
 * (Daun→Kunyit→Kunyit-tua→Daun), transisi 300ms.
 */
const STEP_COLORS = ["bg-daun", "bg-kunyit", "bg-kunyit-tua", "bg-daun"];

export function StepIndicator({ current, total = 4 }: { current: number; total?: number }) {
  return (
    <div className="flex gap-1.5" role="progressbar" aria-valuenow={current} aria-valuemax={total}>
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={`h-1.5 flex-1 rounded-pil transition-colors duration-300 ${
            i < current ? STEP_COLORS[i] ?? "bg-daun" : "bg-garis"
          }`}
        />
      ))}
    </div>
  );
}
