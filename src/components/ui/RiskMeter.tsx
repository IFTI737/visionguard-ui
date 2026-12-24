/** 50 or more sends an alert; 80 or more starts phone calls (riskAction in the backend engine). */
export const riskColour = (score: number) => (score >= 80 ? "bg-danger" : score >= 50 ? "bg-warn-fill" : "bg-brand");

/** The risk score with a short bar, for lists. */
export function RiskMeter({ score }: { score: number }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="w-6 text-right text-sm font-medium text-ink tabular-nums">{score}</span>
      <span aria-hidden className="h-1.5 w-14 overflow-hidden rounded-full bg-pale"><span className={`block h-full rounded-full ${riskColour(score)}`} style={{ width: `${score}%` }} /></span>
    </span>
  );
}
