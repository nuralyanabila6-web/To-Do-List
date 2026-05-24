import React, { useState } from 'react';
import { ToDoTask, Priority, FilterType } from '../types';
import {
  Search,
  CheckCircle,
  Circle,
  Trash2,
  Edit2,
  Calendar,
  Clock,
  AlertTriangle,
  Tag,
  Frown,
  BellRing,
  Check,
  ChevronUp,
  SlidersHorizontal
} from 'lucide-react';

interface TaskListProps {
  tasks: ToDoTask[];
  onToggleComplete: (id: string) => void;
  onEditTask: (task: ToDoTask) => void;
  onDeleteTask: (id: string) => void;
  activeAlarmTaskId: string | null;
  onStopAlarm: () => void;
}

export default function TaskList({
  tasks,
  onToggleComplete,
  onEditTask,
  onDeleteTask,
  activeAlarmTaskId,
  onStopAlarm
}: TaskListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<FilterType>('All');
  const [sortBy, setSortBy] = useState<'datetime' | 'priority'>('datetime');

  // Priority numerical mapping for sorting
  const priorityWeight = {
    High: 3,
    Medium: 2,
    Low: 1
  };

  // 1. FILTER TASKS
  const filteredTasks = tasks.filter((task) => {
    // Search match
    const matchesSearch =
      task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.description.toLowerCase().includes(searchTerm.toLowerCase());

    // Filter type match
    if (filter === 'Completed') {
      return matchesSearch && task.completed;
    }
    if (filter === 'Pending') {
      return matchesSearch && !task.completed;
    }
    return matchesSearch;
  });

  // 2. SORT TASKS
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (sortBy === 'priority') {
      return priorityWeight[b.priority] - priorityWeight[a.priority];
    }
    // Default sorting: datetime combined
    const dateTimeA = new Date(`${a.date}T${a.time}`).getTime();
    const dateTimeB = new Date(`${b.date}T${b.time}`).getTime();
    return dateTimeA - dateTimeB;
  });

  // Utility to map priority badge style
  const getPriorityBadgeStyles = (priority: Priority, completed: boolean) => {
    if (completed) {
      return 'bg-gray-100 text-gray-500 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700';
    }
    switch (priority) {
      case 'High':
        return 'bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border-red-200 dark:border-red-900/50 animate-pulse';
      case 'Medium':
        return 'bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-900/50';
      case 'Low':
        return 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/50';
    }
  };

  const getPriorityLabel = (priority: Priority) => {
    switch (priority) {
      case 'High': return 'Tinggi';
      case 'Medium': return 'Sedang';
      case 'Low': return 'Rendah';
    }
  };

  return (
    <div className="space-y-4">
      {/* Search and Filters Header */}
      <div className="glass-panel p-4 rounded-2xl shadow-lg space-y-3">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            id="search-input"
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari berdasarkan judul atau deskripsi..."
            className="w-full pl-10 pr-4 py-2 bg-white/40 dark:bg-gray-800/40 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-800 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
            >
              Hapus
            </button>
          )}
        </div>

        {/* Sort and Filters */}
        <div className="flex flex-col sm:flex-row gap-3 justify-between items-center pt-1 border-t border-gray-150 dark:border-gray-800">
          {/* Quick Filters */}
          <div className="flex gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
            {(['All', 'Pending', 'Completed'] as FilterType[]).map((f) => (
              <button
                key={f}
                id={`filter-${f.toLowerCase()}`}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all whitespace-nowrap ${
                  filter === f
                    ? 'bg-blue-600 text-white shadow-sm dark:bg-blue-500'
                    : 'bg-white/50 dark:bg-gray-800/50 text-gray-500 dark:text-gray-400 hover:bg-white dark:hover:bg-gray-800 border border-gray-200/50 dark:border-gray-700/50'
                }`}
              >
                {f === 'All' && 'Semua'}
                {f === 'Pending' && 'Pending'}
                {f === 'Completed' && 'Selesai'}
              </button>
            ))}
          </div>

          {/* Sorter Selector */}
          <div className="flex items-center gap-1 text-xs self-end sm:self-auto">
            <SlidersHorizontal className="w-3.5 h-3.5 text-gray-400" />
            <span className="text-gray-500 dark:text-gray-400 font-medium select-none">Urutkan:</span>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-white/50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg px-2 py-1 font-semibold focus:outline-none text-[11px] cursor-pointer"
            >
              <option value="datetime">⏳ Waktu Terdekat</option>
              <option value="priority">🔥 Prioritas Tertinggi</option>
            </select>
          </div>
        </div>
      </div>

      {/* Task List Grid Container */}
      {sortedTasks.length === 0 ? (
        <div className="glass-panel p-10 rounded-2xl shadow-md text-center flex flex-col items-center justify-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-blue-50 dark:bg-gray-800 flex items-center justify-center text-blue-500 dark:text-blue-400">
            <Frown className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-gray-700 dark:text-gray-200">Tugas Tidak Ditemukan</h4>
            <p className="text-xs text-gray-400 dark:text-gray-500 max-w-xs mx-auto">
              {searchTerm 
                ? 'Tidak ada tugas yang cocok dengan pencarian Anda. Coba istilah lain!'
                : 'Belum ada tugas dalam kategori ini. Silakan buat tugas baru!'}
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sortedTasks.map((task) => {
            const isAlarming = activeAlarmTaskId === task.id;
            const cardUrgentClass = isAlarming ? 'alarm-active' : '';

            // Formatting Date for beautiful Indonesian readable format
            const formattedDate = () => {
              try {
                const dateObj = new Date(task.date);
                return dateObj.toLocaleDateString('id-ID', {
                  weekday: 'short',
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric'
                });
              } catch {
                return task.date;
              }
            };

            return (
              <div
                key={task.id}
                id={`task-card-${task.id}`}
                className={`glass-card p-5 rounded-2xl border transition-all duration-300 flex flex-col justify-between relative overflow-hidden group hover:shadow-lg ${cardUrgentClass} ${
                  task.completed 
                    ? 'opacity-65 scale-[0.98] border-gray-150 dark:border-gray-800' 
                    : 'border-white dark:border-gray-800'
                }`}
              >
                {/* Status-Line Accent Indicator */}
                {!task.completed && (
                  <div className={`absolute top-0 left-0 right-0 h-1.5 ${
                    task.priority === 'High' ? 'bg-red-500' : task.priority === 'Medium' ? 'bg-amber-500' : 'bg-emerald-500'
                  }`} />
                )}

                {/* Alarm Warning Badge inside Card */}
                {isAlarming && (
                  <div className="absolute top-0 left-0 right-0 bg-red-600 text-white text-[10px] font-black tracking-widest text-center py-1 uppercase animate-pulse flex items-center justify-center gap-1.5 z-10 scale-100">
                    <BellRing className="w-3.5 h-3.5 animate-bounce" /> ALARM AKTIF! Waktu Pengingat Tiba!
                  </div>
                )}

                {/* Main Card Content */}
                <div id={`task-content-${task.id}`} className={isAlarming ? 'pt-4' : ''}>
                  {/* Priority & Complete Badge Row */}
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <span className={`px-2 py-0.5 rounded-md border text-[10px] uppercase font-bold tracking-wide ${getPriorityBadgeStyles(task.priority, task.completed)}`}>
                      {getPriorityLabel(task.priority)}
                    </span>

                    {/* Completion Icon Indicator */}
                    <button
                      onClick={() => onToggleComplete(task.id)}
                      id={`btn-toggle-complete-${task.id}`}
                      className="text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
                      title={task.completed ? 'Tandai Belum Selesai' : 'Tandai Selesai'}
                    >
                      {task.completed ? (
                        <CheckCircle className="w-5.5 h-5.5 text-emerald-500 dark:text-emerald-400 fill-emerald-500/10" />
                      ) : (
                        <Circle className="w-5.5 h-5.5 text-gray-400 hover:scale-105 transition-transform" />
                      )}
                    </button>
                  </div>

                  {/* Title & Description */}
                  <div className="space-y-1 mb-4">
                    <h4 className={`text-sm font-bold leading-tight break-words text-gray-800 dark:text-gray-100 ${task.completed ? 'line-through text-gray-400 dark:text-gray-500' : ''}`}>
                      {task.title}
                    </h4>
                    {task.description && (
                      <p className={`text-xs text-gray-500 dark:text-gray-400 leading-relaxed break-words line-clamp-3 ${task.completed ? 'line-through opacity-60' : ''}`}>
                        {task.description}
                      </p>
                    )}
                  </div>
                </div>

                {/* Card Footer (Scheduling & Context Controls) */}
                <div className="flex justify-between items-center border-t border-gray-100 dark:border-gray-800/80 pt-3 mt-auto">
                  {/* Timing Badges */}
                  <div className="flex flex-col gap-1 text-[10px] font-semibold text-gray-400 dark:text-gray-500">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-gray-400 dark:text-gray-500" />
                      <span>{formattedDate()}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-gray-400 dark:text-gray-500" />
                      <span>{task.time} WIB</span>
                    </div>
                  </div>

                  {/* Custom alarm active stop button inside card */}
                  {isAlarming ? (
                    <button
                      onClick={onStopAlarm}
                      id={`btn-stop-card-alarm-${task.id}`}
                      className="bg-red-600 hover:bg-red-700 text-white font-extrabold text-[10px] px-3 py-1.5 rounded-lg uppercase tracking-wider animate-pulse transition-all cursor-pointer shadow-md"
                    >
                      Matikan Alarm
                    </button>
                  ) : (
                    /* General Actions: Edit and Delete */
                    <div className="flex items-center gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <button
                        onClick={() => onEditTask(task)}
                        id={`btn-edit-${task.id}`}
                        className="p-1 px-2 rounded-lg text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/20 transition-all cursor-pointer"
                        title="Edit Tugas"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onDeleteTask(task.id)}
                        id={`btn-delete-${task.id}`}
                        className="p-1 px-2 rounded-lg text-gray-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all cursor-pointer"
                        title="Hapus Tugas"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
