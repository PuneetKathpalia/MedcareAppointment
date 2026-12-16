type Props = {
  available: boolean;
};

function ScheduleBadge({ available }: Props) {
  if (available) {
    return (
      <span className="inline-flex px-2.5 py-0.5 rounded text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-100 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800/50">
        Available
      </span>
    );
  }
  return (
    <span className="inline-flex px-2.5 py-0.5 rounded text-xs font-medium bg-stone-100 text-stone-600 border border-stone-200 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700">
      Unavailable
    </span>
  );
}

export default ScheduleBadge;
