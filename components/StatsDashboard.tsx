
import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, ResponsiveContainer, Cell, Tooltip } from 'recharts';
import { FocusSession } from '../types';

interface StatsDashboardProps {
  history: FocusSession[];
}

/**
 * StatsDashboard visualizes the user's focus activity over the last week.
 */
const StatsDashboard: React.FC<StatsDashboardProps> = ({ history }) => {
  /**
   * Aggregates history data into a simple array for the weekly bar chart.
   */
  const weeklyData = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const data = days.map(day => ({ name: day, minutes: 0 }));
    
    const now = new Date();
    // Find the start of the current week (Sunday)
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
    startOfWeek.setHours(0, 0, 0, 0);

    history.forEach(session => {
      const sessionDate = new Date(session.date);
      if (sessionDate >= startOfWeek) {
        const dayIndex = sessionDate.getDay();
        data[dayIndex].minutes += session.minutes;
      }
    });

    return data;
  }, [history]);

  /**
   * Returns focused minutes for today.
   */
  const todayMinutes = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    return history.find(h => h.date === today)?.minutes || 0;
  }, [history]);

  /**
   * Sums all-time focused minutes.
   */
  const totalMinutes = useMemo(() => {
    return history.reduce((acc, curr) => acc + curr.minutes, 0);
  }, [history]);

  return (
    <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
      <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-6">Focus Stats</h2>
      
      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-2xl">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Today</p>
          <p className="text-2xl font-bold text-slate-800 dark:text-white">{todayMinutes}<span className="text-sm font-normal text-slate-400 ml-1">m</span></p>
        </div>
        <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-2xl">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Total</p>
          <p className="text-2xl font-bold text-slate-800 dark:text-white">{totalMinutes}<span className="text-sm font-normal text-slate-400 ml-1">m</span></p>
        </div>
      </div>

      {/* Activity Chart */}
      <div className="h-48 w-full">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">Weekly Activity</p>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={weeklyData}>
            <XAxis 
              dataKey="name" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fontSize: 10, fill: '#94a3b8' }} 
              dy={10}
            />
            <Tooltip 
              cursor={{ fill: 'rgba(59, 130, 246, 0.1)' }}
              contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '12px' }}
            />
            <Bar dataKey="minutes" radius={[6, 6, 6, 6]}>
              {weeklyData.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={entry.minutes > 0 ? '#3b82f6' : '#e2e8f0'} 
                  className="transition-all duration-300"
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      
      {/* Streak Information (Placeholder UX) */}
      <div className="mt-8 border-t border-slate-100 dark:border-slate-700 pt-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800 dark:text-white">Consistency is key</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Keep up the streak for 3 more days!</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatsDashboard;
