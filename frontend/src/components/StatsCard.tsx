import { LucideIcon } from 'lucide-react';
import GlassCard from './GlassCard';

interface StatsCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon?: LucideIcon;
  trend?: 'up' | 'down' | 'neutral';
}

const StatsCard = ({ title, value, subtitle, icon: Icon, trend }: StatsCardProps) => {
  return (
    <GlassCard>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-xs uppercase tracking-wide text-text-muted mb-1">{title}</p>
          <p className="text-xl font-semibold text-text-primary">{value}</p>
          {subtitle && (
            <p className={`text-xs mt-1.5 ${
              trend === 'up' ? 'text-[#7CECC3]' : trend === 'down' ? 'text-[#FFBFA3]' : 'text-text-secondary'
            }`}>
              {subtitle}
            </p>
          )}
        </div>
        {Icon && (
          <div className="w-10 h-10 rounded-xl icon-container flex items-center justify-center">
            <Icon className="w-5 h-5 text-[#7B6CFF]" />
          </div>
        )}
      </div>
    </GlassCard>
  );
};

export default StatsCard;