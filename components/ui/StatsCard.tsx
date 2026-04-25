import { clsx } from "clsx";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  icon: React.ReactNode;
  iconBg?: string;
  className?: string;
}

export default function StatsCard({
  title,
  value,
  change,
  changeLabel,
  icon,
  iconBg = "bg-blue-100",
  className,
}: StatsCardProps) {
  const isPositive = change !== undefined && change > 0;
  const isNegative = change !== undefined && change < 0;

  return (
    <div className={clsx("bg-white rounded-2xl p-6 border border-gray-100 shadow-sm card-hover", className)}>
      <div className="flex items-start justify-between mb-4">
        <div className={clsx("w-12 h-12 rounded-xl flex items-center justify-center", iconBg)}>
          {icon}
        </div>
        {change !== undefined && (
          <div
            className={clsx(
              "flex items-center gap-1 text-sm font-medium px-2.5 py-1 rounded-full",
              isPositive && "bg-green-50 text-green-600",
              isNegative && "bg-red-50 text-red-600",
              !isPositive && !isNegative && "bg-gray-50 text-gray-500"
            )}
          >
            {isPositive ? <TrendingUp className="w-3.5 h-3.5" /> : isNegative ? <TrendingDown className="w-3.5 h-3.5" /> : <Minus className="w-3.5 h-3.5" />}
            {Math.abs(change)}%
          </div>
        )}
      </div>
      <p className="text-sm text-gray-500 font-medium mb-1">{title}</p>
      <p className="text-3xl font-bold text-gray-900">{value}</p>
      {changeLabel && <p className="text-xs text-gray-400 mt-1">{changeLabel}</p>}
    </div>
  );
}
