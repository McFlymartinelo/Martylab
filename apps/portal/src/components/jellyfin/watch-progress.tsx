/** Barre de lecture posée sur une image. Le pourcentage est écrit à côté. */
export function WatchProgress({ percent }: { percent: number }) {
  return (
    <span className="block h-1.5 overflow-hidden rounded-full bg-white/35" aria-hidden="true">
      <span
        className="block h-full rounded-full bg-white"
        style={{ width: `${Math.min(100, percent)}%` }}
      />
    </span>
  );
}
