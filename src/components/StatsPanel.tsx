import React from 'react';
import { ToDoTask } from '../types';
import { CheckCircle2, Clock, ListTodo, TrendingUp } from 'lucide-react';

interface StatsPanelProps {
  tasks: ToDoTask[];
}

export default function StatsPanel({ tasks }: StatsPanelProps) {
  const totalCount = tasks.length;
  const completedCount = tasks.filter((t) => t.completed).length;
  const pendingCount = totalCount - completedCount;
  
  // Guard division by zero
  const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="glass-panel p-6 rounded-2xl shadow-xl space-y-5 relative overflow-hidden">
      {/* Background shape */}
      <div className="absolute -bottom-16 -left-16 w-32 h-32 bg-blue-500/5 dark:bg-blue-400/10 rounded-full blur-2xl pointer-events-none" />

      <div>
        <h3 className="text-base font-bold text-gray-800 dark:text-gray-100 flex items-center gap-1.5 mb-1">
          <TrendingUp className="w-5 h-5 text-blue-500" /> Analisis Statistik Progres
        </h3>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Statistik pengerjaan tugas dan pengingat aktif Anda saat ini
        </p>
      </div>

      {/* Grid displays in cards */}
      <div className="grid grid-cols-3 gap-3">
        {/* Total Tasks */}
        <div className="p-3 bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100/50 dark:border-blue-900/10 rounded-xl flex flex-col items-center justify-center text-center">
          <ListTodo className="w-5 h-5 text-blue-600 dark:text-blue-400 mb-1" />
          <span className="text-xl font-black text-gray-800 dark:text-gray-100">{totalCount}</span>
          <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wide">Total Task</span>
        </div>

        {/* Completed Tasks */}
        <div className="p-3 bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-110/50 dark:border-emerald-900/10 rounded-xl flex flex-col items-center justify-center text-center">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mb-1" />
          <span className="text-xl font-black text-gray-800 dark:text-gray-100">{completedCount}</span>
          <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wide">Selesai</span>
        </div>

        {/* Pending Tasks */}
        <div className="p-3 bg-amber-50/50 dark:bg-amber-950/20 border border-amber-110/50 dark:border-amber-900/10 rounded-xl flex flex-col items-center justify-center text-center">
          <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400 mb-1" />
          <span className="text-xl font-black text-gray-800 dark:text-gray-100">{pendingCount}</span>
          <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wide">Pending</span>
        </div>
      </div>

      {/* Modern Circular/Horizontal Progress Bar representing Jumlah Tugas Selesai */}
      <div className="space-y-2 pt-1">
        <div className="flex justify-between items-center text-xs">
          <span className="font-semibold text-gray-500 dark:text-gray-400">Rasio Penyelesaian</span>
          <span className="font-extrabold text-blue-600 dark:text-blue-400">{percentage}%</span>
        </div>
        <div className="w-full bg-gray-100 dark:bg-gray-800 h-2.5 rounded-full overflow-hidden flex">
          <div
            className="bg-gradient-to-r from-blue-500 to-indigo-600 h-full rounded-full transition-all duration-1000 ease-out"
            style={{ width: `${percentage}%` }}
          />
        </div>
        <p className="text-[10px] text-gray-400 dark:text-gray-500 text-right italic">
          {percentage === 100
            ? 'Hebat! Semua tugas telah terselesaikan 🎉'
            : percentage >= 50
            ? 'Pertahankan! Anda sudah menyelesaikan setengahnya 💪'
            : 'Mulai kerjakan tugas untuk menaikkan skor Anda.'}
        </p>
      </div>
    </div>
  );
}
