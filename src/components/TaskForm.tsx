import React, { useState, useEffect } from 'react';
import { ToDoTask, Priority } from '../types';
import { Plus, Check, Calendar, Clock, Flag, X, FileText, Sparkles } from 'lucide-react';

interface TaskFormProps {
  onSaveTask: (task: {
    title: string;
    description: string;
    date: string;
    time: string;
    priority: Priority;
    id?: string;
  }) => void;
  editingTask: ToDoTask | null;
  onCancelEdit?: () => void;
}

export default function TaskForm({ onSaveTask, editingTask, onCancelEdit }: TaskFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [priority, setPriority] = useState<Priority>('Medium');
  const [errorOnSubmit, setErrorOnSubmit] = useState('');

  // Auto-fill form when editing a task
  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description);
      setDate(editingTask.date);
      setTime(editingTask.time);
      setPriority(editingTask.priority);
      setErrorOnSubmit('');
    } else {
      resetForm();
    }
  }, [editingTask]);

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setDate('');
    setTime('');
    setPriority('Medium');
    setErrorOnSubmit('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorOnSubmit('');

    // Validation
    if (!title.trim()) {
      setErrorOnSubmit('Judul tugas tidak boleh kosong!');
      return;
    }
    if (!date) {
      setErrorOnSubmit('Tanggal tugas wajib diisi!');
      return;
    }
    if (!time) {
      setErrorOnSubmit('Waktu pengingat wajib diisi!');
      return;
    }

    onSaveTask({
      id: editingTask?.id,
      title: title.trim(),
      description: description.trim(),
      date,
      time,
      priority,
    });

    resetForm();
  };

  return (
    <form
      id="task-form"
      onSubmit={handleSubmit}
      className="glass-panel p-6 rounded-2xl shadow-xl transition-all duration-300 relative overflow-hidden"
    >
      {/* Decorative gradient light corner */}
      <div className="absolute -top-12 -right-12 w-24 h-24 bg-blue-500/10 dark:bg-blue-400/20 rounded-full blur-xl pointer-events-none" />
      
      <div className="flex items-center gap-2 mb-5">
        <div className="p-2 rounded-xl bg-blue-600/10 text-blue-600 dark:bg-blue-400/10 dark:text-blue-400">
          <Sparkles className="w-5 h-5" />
        </div>
        <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">
          {editingTask ? 'Edit Tugas' : 'Tambah Tugas Baru'}
        </h3>
      </div>

      {errorOnSubmit && (
        <div className="mb-4 p-3 rounded-xl bg-red-100 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-400 text-xs font-semibold flex items-center gap-2 animate-pulse">
          <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
          {errorOnSubmit}
        </div>
      )}

      <div className="space-y-4">
        {/* Title input */}
        <div>
          <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
            Judul Tugas
          </label>
          <div className="relative">
            <input
              id="form-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Belajar UTBK, Belanja Bulanan..."
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-gray-800/50 text-gray-800 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all"
            />
          </div>
        </div>

        {/* Description input */}
        <div>
          <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
            Deskripsi Tugas
          </label>
          <div className="relative">
            <textarea
              id="form-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tulis detail catatan tugas di sini..."
              rows={3}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-gray-800/50 text-gray-800 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all resize-none"
            />
          </div>
        </div>

        {/* Date and Time Group */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" /> Tanggal
            </label>
            <input
              id="form-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-gray-800/50 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> Waktu
            </label>
            <input
              id="form-time"
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-gray-800/50 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all"
            />
          </div>
        </div>

        {/* Priority Segmented Button Selector */}
        <div>
          <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1">
            <Flag className="w-3.5 h-3.5" /> Tingkat Prioritas
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(['Low', 'Medium', 'High'] as Priority[]).map((p) => {
              const isActive = priority === p;
              let btnClass = '';
              if (p === 'Low') {
                btnClass = isActive
                  ? 'bg-emerald-500 text-white border-emerald-500'
                  : 'hover:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-gray-200 dark:border-gray-700';
              } else if (p === 'Medium') {
                btnClass = isActive
                  ? 'bg-amber-500 text-white border-amber-500'
                  : 'hover:bg-amber-500/10 text-amber-600 dark:text-amber-400 border-gray-200 dark:border-gray-700';
              } else {
                btnClass = isActive
                  ? 'bg-red-500 text-white border-red-500 animate-pulse'
                  : 'hover:bg-red-500/10 text-red-600 dark:text-red-400 border-gray-200 dark:border-gray-700';
              }

              return (
                <button
                  key={p}
                  type="button"
                  id={`btn-priority-${p.toLowerCase()}`}
                  onClick={() => setPriority(p)}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold text-center transition-all ${btnClass}`}
                >
                  {p === 'Low' && 'Rendah'}
                  {p === 'Medium' && 'Sedang'}
                  {p === 'High' && 'Tinggi'}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Submit and Cancel Actions */}
      <div className="mt-6 flex gap-3 h-10">
        {editingTask && onCancelEdit && (
          <button
            type="button"
            id="btn-cancel"
            onClick={onCancelEdit}
            className="flex-1 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all cursor-pointer"
          >
            <X className="w-4 h-4" /> Batal
          </button>
        )}
        <button
          type="submit"
          id="btn-submit"
          className="flex-2 bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white rounded-xl text-xs font-bold transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-1.5 cursor-pointer"
        >
          {editingTask ? (
            <>
              <Check className="w-4 h-4" /> Simpan Masukan
            </>
          ) : (
            <>
              <Plus className="w-4 h-4" /> Tambah Reminder
            </>
          )}
        </button>
      </div>
    </form>
  );
}
