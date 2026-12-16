type Props = {
  status: string;
};

function StatusBadge({ status }: Props) {
  const base = "inline-flex px-2.5 py-0.5 rounded text-xs font-medium ";

  switch (status?.toUpperCase()) {
    case "BOOKED":
      return (
        <span className={base + "bg-sky-50 text-sky-700 border border-sky-100 dark:bg-sky-900/20 dark:text-sky-400 dark:border-sky-800/50"}>
          {status}
        </span>
      );
    case "COMPLETED":
      return (
        <span className={base + "bg-emerald-50 text-emerald-700 border border-emerald-100 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800/50"}>
          {status}
        </span>
      );
    case "CANCELLED":
      return (
        <span className={base + "bg-red-50 text-red-600 border border-red-100 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800/50"}>
          {status}
        </span>
      );
    default:
      return (
        <span className={base + "bg-stone-100 text-stone-600 border border-stone-200 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700"}>
          {status}
        </span>
      );
  }
}

export default StatusBadge;
