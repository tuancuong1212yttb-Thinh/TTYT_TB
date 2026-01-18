
import React from 'react';
import clsx from 'clsx';
import { LucideIcon } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  color?: 'blue' | 'green' | 'red' | 'purple' | 'orange' | 'medical' | 'cyan';
  subtext?: string | React.ReactNode;
}

const KPICard: React.FC<KPICardProps> = ({ title, value, icon: Icon, color = 'blue', subtext }) => {
  const styles = {
    red: {
      border: 'border-red-100',
      bg: 'bg-red-50/20',
      title: 'text-red-400',
      value: 'text-red-600',
      badge: 'bg-red-50 text-red-500 border-red-100'
    },
    green: {
      border: 'border-green-100',
      bg: 'bg-emerald-50/20',
      title: 'text-emerald-600',
      value: 'text-emerald-700',
      badge: 'bg-emerald-50 text-emerald-500 border-emerald-100'
    },
    blue: {
      border: 'border-blue-100',
      bg: 'bg-blue-50/20',
      title: 'text-blue-500',
      value: 'text-blue-700',
      badge: 'bg-blue-50 text-blue-500 border-blue-100'
    },
    medical: {
      border: 'border-medical-100',
      bg: 'bg-medical-50/30',
      title: 'text-medical-600',
      value: 'text-medical-800',
      badge: 'bg-white text-medical-600 border-medical-100'
    },
    purple: {
        border: 'border-purple-100',
        bg: 'bg-purple-50/20',
        title: 'text-purple-500',
        value: 'text-purple-700',
        badge: 'bg-purple-50 text-purple-600 border-purple-100'
    },
    orange: {
        border: 'border-orange-100',
        bg: 'bg-orange-50/20',
        title: 'text-orange-500',
        value: 'text-orange-700',
        badge: 'bg-orange-50 text-orange-600 border-orange-100'
    },
    cyan: {
        border: 'border-cyan-100',
        bg: 'bg-cyan-50/20',
        title: 'text-cyan-600',
        value: 'text-cyan-700',
        badge: 'bg-cyan-50 text-cyan-500 border-cyan-100'
    }
  };

  const style = styles[color as keyof typeof styles] || styles.blue;

  return (
    <div className={clsx(
      "relative rounded-2xl border p-5 shadow-sm transition-all hover:shadow-lg hover:-translate-y-1 bg-white",
      style.border,
      style.bg
    )}>
      <div className="flex flex-col gap-1 pr-12">
        <p className={clsx("text-[10px] font-black uppercase tracking-[0.15em] mb-1 opacity-80", style.title)}>
          {title}
        </p>
        <h3 className={clsx("text-2xl font-black tabular-nums tracking-tighter", style.value)}>
          {value || 0}
        </h3>
        {subtext && <div className="mt-1 text-[10px] text-slate-400 font-bold uppercase truncate">{subtext}</div>}
      </div>
      
      <div className={clsx(
        "absolute top-5 right-5 p-2.5 rounded-xl border shadow-sm transition-transform group-hover:rotate-12",
        style.badge
      )}>
        <Icon size={20} strokeWidth={2.5} />
      </div>
    </div>
  );
};

export default KPICard;
