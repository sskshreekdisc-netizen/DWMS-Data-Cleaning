
import React from 'react';
import { DashboardStats } from '../types';

interface SummaryCardsProps {
  stats: DashboardStats;
}

const SummaryCards: React.FC<SummaryCardsProps> = ({ stats }) => {
  const cards = [
    { label: 'Total Processed', value: stats.totalProcessed.toLocaleString(), color: 'text-emerald-600', bg: 'bg-emerald-50', icon: '✅' },
    { label: 'Total Follow ups', value: stats.totalFollowUps.toLocaleString(), color: 'text-violet-600', bg: 'bg-violet-50', icon: '📞', sub: 'Column P' },
    { label: 'Total Pending', value: stats.totalPending.toLocaleString(), color: 'text-amber-600', bg: 'bg-amber-50', icon: '⏳' },
    { label: 'Avg. Completion', value: `${stats.avgCompletionRate.toFixed(1)}%`, color: 'text-indigo-600', bg: 'bg-indigo-50', icon: '📈' },
    { label: 'Overall Error Rate', value: `${stats.errorRate.toFixed(1)}%`, color: 'text-rose-600', bg: 'bg-rose-50', icon: '⚠️' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
      {cards.map((card, idx) => (
        <div key={idx} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm transition-transform hover:scale-[1.02]">
          <div className="flex items-center justify-between mb-3">
            <span className={`text-xl p-2 rounded-lg ${card.bg}`}>{card.icon}</span>
            <div className="text-right">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">{card.label}</span>
              {card.sub && <span className="text-[8px] text-slate-300 font-mono">{card.sub}</span>}
            </div>
          </div>
          <div className={`text-2xl font-bold ${card.color}`}>
            {card.value}
          </div>
        </div>
      ))}
    </div>
  );
};

export default SummaryCards;
