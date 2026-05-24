import React from 'react';
import { ToDoTask } from '../types';
import { BellRing, VolumeX, Timer, AlertTriangle } from 'lucide-react';

interface AlarmModalProps {
  task: ToDoTask | null;
  onDismiss: () => void;
  onSnooze: () => void;
}

export default function AlarmModal({ task, onDismiss, onSnooze }: AlarmModalProps) {
  if (!task) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in">
      <div className="glass-panel w-full max-w-md rounded-2xl border-2 border-red-500/80 shadow-[0_0_50px_rgba(239,68,68,0.3)] p-6 text-center relative overflow-hidden animate-scale-up">
        
        {/* Pulsing alarm lights */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-red-500 via-orange-500 to-red-500 animate-pulse" />
        <div className="absolute -top-12 -left-12 w-24 h-24 bg-red-500/15 rounded-full blur-xl animate-pulse pointer-events-none" />
        <div className="absolute -bottom-12 -right-12 w-24 h-24 bg-red-500/15 rounded-full blur-xl animate-pulse pointer-events-none" />

        {/* Ringing Bell Icon */}
        <div className="mx-auto w-16 h-16 bg-red-100 dark:bg-red-950/40 rounded-full flex items-center justify-center text-red-600 dark:text-red-400 mb-4 animate-bounce">
          <BellRing className="w-8 h-8 animate-pulse" />
        </div>

        {/* Alert titles */}
        <div className="space-y-1.5 mb-5">
          <span className="text-[10px] font-extrabold tracking-widest text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-950/60 px-2.5 py-1 rounded-full uppercase">
            🚨 Alarm Pengingat Aktif 🚨
          </span>
          <h3 className="text-lg font-black text-gray-800 dark:text-gray-100 uppercase tracking-tight line-clamp-2">
            {task.title}
          </h3>
          {task.description && (
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed line-clamp-4 italic py-1 border-t border-b border-gray-150 dark:border-gray-800/80 my-2">
              "{task.description}"
            </p>
          )}
        </div>

        {/* Priority and Time Details */}
        <div className="flex justify-center items-center gap-4 text-xs font-semibold text-gray-500 dark:text-gray-400 mb-6 bg-gray-50 dark:bg-gray-900/40 py-2.5 rounded-xl">
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-red-500 inline-block animate-ping" />
            <span>Prioritas: {task.priority === 'High' ? 'Tinggi' : task.priority === 'Medium' ? 'Sedang' : 'Rendah'}</span>
          </div>
          <div className="text-gray-300 dark:text-gray-700">|</div>
          <div>
            <span>Waktu: {task.time} WIB</span>
          </div>
        </div>

        {/* Buttons Action Group */}
        <div className="grid grid-cols-2 gap-3 h-11">
          {/* Snooze (Tunda 5 Menit) */}
          <button
            onClick={onSnooze}
            id="btn-alarm-snooze"
            className="border border-red-300 dark:border-red-900/55 hover:bg-red-50 dark:hover:bg-red-950/20 text-red-600 dark:text-red-400 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm hover:shadow"
          >
            <Timer className="w-4 h-4" /> Tunda 5 Mnt
          </button>

          {/* Dismiss (Matikan Alarm) */}
          <button
            onClick={onDismiss}
            id="btn-alarm-dismiss"
            className="bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md hover:shadow-lg"
          >
            <VolumeX className="w-4 h-4" /> Matikan Alarm
          </button>
        </div>
      </div>
    </div>
  );
}
