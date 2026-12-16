type CardColor = "blue" | "teal" | "amber" | "violet";

interface DashboardCardProps {
  title: string;
  value: number | string;
  description?: string;
  icon?: React.ReactNode;
  color?: CardColor;
}

const iconColorMap: Record<CardColor, string> = {
  blue:   "bg-blue-50 text-blue-400 dark:bg-blue-950/40 dark:text-blue-500",
  teal:   "bg-teal-50 text-teal-500 dark:bg-teal-950/40 dark:text-teal-500",
  amber:  "bg-amber-50 text-amber-500 dark:bg-amber-950/40 dark:text-amber-500",
  violet: "bg-violet-50 text-violet-400 dark:bg-violet-950/40 dark:text-violet-500",
};

function DashboardCard({ title, value, description, icon, color }: DashboardCardProps) {
  return (
    <div className="bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 rounded-lg p-5">

      <div className="flex items-start justify-between mb-2">
        <p className="text-xs uppercase tracking-widest font-semibold text-stone-400 dark:text-zinc-600">
          {title}
        </p>
        {icon && color && (
          <div className={`w-7 h-7 rounded flex items-center justify-center text-sm shrink-0 ${iconColorMap[color]}`}>
            {icon}
          </div>
        )}
      </div>

      <p className="text-4xl font-bold text-stone-900 dark:text-zinc-100 leading-none tabular-nums">
        {value}
      </p>

      {description && (
        <p className="text-xs text-stone-400 dark:text-zinc-600 mt-2">{description}</p>
      )}

    </div>
  );
}

export default DashboardCard;
