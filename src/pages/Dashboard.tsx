import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ToDoTask } from '../types';
import TaskForm from '../components/TaskForm';
import TaskList from '../components/TaskList';
import StatsPanel from '../components/StatsPanel';
import AlarmModal from '../components/AlarmModal';
import { getInitialDummyTasks } from '../utils/dummyData';
import { startAlarmSound, stopAlarmSound, playSingleBeep, triggerBrowserNotification } from '../utils/audio';
import { useFirebase } from '../context/FirebaseContext';
import { 
  BellRing, 
  Volume2, 
  Info,
  Award,
  CloudLightning,
  CloudOff,
  CloudCheck,
  LogOut,
  Sparkles,
  User,
  ExternalLink
} from 'lucide-react';

interface DashboardProps {
  isOfflineMode?: boolean;
}

export default function Dashboard({ isOfflineMode = false }: DashboardProps) {
  const { 
    user, 
    loading: dbLoading, 
    tasks: serverTasks,
    logout,
    createTask,
    updateTask,
    deleteTask,
    syncLocalTasksToServer
  } = useFirebase();

  const navigate = useNavigate();

  // 1. LOCAL SANDBOX STATE
  const [localTasks, setLocalTasks] = useState<ToDoTask[]>([]);
  const [editingTask, setEditingTask] = useState<ToDoTask | null>(null);
  const [activeAlarmTaskId, setActiveAlarmTaskId] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [soundTested, setSoundTested] = useState(false);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>('default');

  // Unified task list depending on authentication state and mode override
  const useServer = user && !isOfflineMode;
  const tasks = useServer ? serverTasks : localTasks;

  // Sync ref to help ticker always scan freshest state
  const tasksRef = useRef<ToDoTask[]>([]);
  tasksRef.current = tasks;

  // 2. LOAD OFFLINE STORAGE & ENFORCE DARK THEME ON BOOT
  useEffect(() => {
    // Enforce elegant dark theme permanently
    document.documentElement.classList.add('dark');

    // Notifications status
    if ('Notification' in window) {
      setNotificationPermission(Notification.permission);
    }

    // Fetch offline sandbox tasks
    const savedTasks = localStorage.getItem('todo_reminder_tasks');
    if (savedTasks) {
      try {
        setLocalTasks(JSON.parse(savedTasks));
      } catch {
        const dummy = getInitialDummyTasks();
        setLocalTasks(dummy);
        localStorage.setItem('todo_reminder_tasks', JSON.stringify(dummy));
      }
    } else {
      const dummy = getInitialDummyTasks();
      setLocalTasks(dummy);
      localStorage.setItem('todo_reminder_tasks', JSON.stringify(dummy));
    }
  }, []);

  // 3. AUTOMATIC DATA MIGRATION UPON SIGN-IN (if not forced offline mode)
  useEffect(() => {
    if (user && !isOfflineMode && localTasks.length > 0) {
      const migrate = async () => {
        try {
          await syncLocalTasksToServer(localTasks);
          // Clear localTasks since they are safely synchronized to Firestore
          setLocalTasks([]);
          localStorage.removeItem('todo_reminder_tasks');
        } catch (e) {
          console.error("Migration to Cloud server failed: ", e);
        }
      };
      migrate();
    }
  }, [user, isOfflineMode]);

  // Update local storage helper for offline fallback
  const updateLocalTasksStateAndStorage = (newTasks: ToDoTask[]) => {
    setLocalTasks(newTasks);
    localStorage.setItem('todo_reminder_tasks', JSON.stringify(newTasks));
  };

  // 4. LIVE CLOCK SECOND INTERVALS
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // 5. REMINDER ALARM CONTROLLER (Fires alerts synchronously)
  useEffect(() => {
    const alarmInterval = setInterval(() => {
      const now = new Date();
      const currentYear = now.getFullYear();
      const currentMonth = String(now.getMonth() + 1).padStart(2, '0');
      const currentDate = String(now.getDate()).padStart(2, '0');
      const currentHour = String(now.getHours()).padStart(2, '0');
      const currentMin = String(now.getMinutes()).padStart(2, '0');

      const todayStr = `${currentYear}-${currentMonth}-${currentDate}`;
      const timeStr = `${currentHour}:${currentMin}`;

      // Search matching uncompleted tasks whose alarm is due
      const activeAlarm = tasksRef.current.find((t) => {
        if (t.completed) return false;
        if (t.isTriggered) return false;
        
        const taskDateTime = new Date(`${t.date}T${t.time}`);
        const currentDateTime = new Date(`${todayStr}T${timeStr}`);
        
        return currentDateTime >= taskDateTime;
      });

      if (activeAlarm) {
        // Run alarm elements
        setActiveAlarmTaskId(activeAlarm.id);
        startAlarmSound();
        triggerBrowserNotification(
          `🔔 Pengingat Tugas: ${activeAlarm.title}`,
          activeAlarm.description || 'Saatnya menyelesaikan tugas penting Anda saat ini!'
        );

        // Update target status so alarm won't double fire
        if (useServer) {
          updateTask(activeAlarm.id, { isTriggered: true });
        } else {
          const updated = tasksRef.current.map((t) =>
            t.id === activeAlarm.id ? { ...t, isTriggered: true } : t
          );
          updateLocalTasksStateAndStorage(updated);
        }
      }
    }, 2000);

    return () => clearInterval(alarmInterval);
  }, [useServer]);

  // 7. CRUDS OPERATORS
  const handleSaveTask = async (formData: {
    title: string;
    description: string;
    date: string;
    time: string;
    priority: 'Low' | 'Medium' | 'High';
    id?: string;
  }) => {
    if (formData.id) {
      // Edit Task Mode
      if (useServer) {
        // Let context sync to cloud
        await updateTask(formData.id, {
          title: formData.title,
          description: formData.description,
          date: formData.date,
          time: formData.time,
          priority: formData.priority,
          isTriggered: false, // reset trigger state on update
          alarmSnoozed: false,
        });
      } else {
        // Local mode fallback
        const updated = localTasks.map((t) =>
          t.id === formData.id
            ? {
                ...t,
                title: formData.title,
                description: formData.description,
                date: formData.date,
                time: formData.time,
                priority: formData.priority,
                isTriggered: t.date === formData.date && t.time === formData.time ? t.isTriggered : false,
                alarmSnoozed: t.date === formData.date && t.time === formData.time ? t.alarmSnoozed : false,
              }
            : t
        );
        updateLocalTasksStateAndStorage(updated);
      }
      setEditingTask(null);
    } else {
      // Add Task Mode
      if (useServer) {
        await createTask(
          formData.title,
          formData.description,
          formData.date,
          formData.time,
          formData.priority
        );
      } else {
        const newTask: ToDoTask = {
          id: 'task-' + Date.now(),
          title: formData.title,
          description: formData.description,
          date: formData.date,
          time: formData.time,
          priority: formData.priority,
          completed: false,
          isTriggered: false,
          alarmSnoozed: false,
        };
        updateLocalTasksStateAndStorage([newTask, ...localTasks]);
      }
    }
  };

  const handleToggleComplete = async (id: string) => {
    if (activeAlarmTaskId === id) {
      handleStopActiveAlarm();
    }

    const currentTask = tasksRef.current.find(t => t.id === id);
    if (!currentTask) return;

    const nextCompleted = !currentTask.completed;

    if (useServer) {
      await updateTask(id, { 
        completed: nextCompleted,
        isTriggered: nextCompleted ? true : false
      });
    } else {
      const updated = localTasks.map((t) =>
        t.id === id ? { ...t, completed: nextCompleted, isTriggered: nextCompleted ? true : false } : t
      );
      updateLocalTasksStateAndStorage(updated);
    }
  };

  const handleDeleteTask = async (id: string) => {
    if (activeAlarmTaskId === id) {
      handleStopActiveAlarm();
    }
    
    if (useServer) {
      await deleteTask(id);
    } else {
      const updated = localTasks.filter((t) => t.id !== id);
      updateLocalTasksStateAndStorage(updated);
    }

    if (editingTask && editingTask.id === id) {
      setEditingTask(null);
    }
  };

  const handleEditSelect = (task: ToDoTask) => {
    setEditingTask(task);
    document.getElementById('task-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  // 8. ALARM SYSTEM COMMANDERS
  const handleStopActiveAlarm = async () => {
    stopAlarmSound();
    if (activeAlarmTaskId) {
      // Silence trigger on db
      if (useServer) {
        // also set alarmSnoozed to false when fully dismissed
        await updateTask(activeAlarmTaskId, { isTriggered: true, alarmSnoozed: false });
      } else {
        const updated = localTasks.map((t) =>
          t.id === activeAlarmTaskId ? { ...t, isTriggered: true, alarmSnoozed: false } : t
        );
        updateLocalTasksStateAndStorage(updated);
      }
    }
    setActiveAlarmTaskId(null);
  };

  const handleSnoozeActiveAlarm = async () => {
    if (!activeAlarmTaskId) return;

    // Postpone reminder target by 5 minutes
    const now = new Date();
    const snoozedTime = new Date(now.getTime() + 5 * 60 * 1000);

    const pad = (n: number) => String(n).padStart(2, '0');
    const newDateStr = `${snoozedTime.getFullYear()}-${pad(snoozedTime.getMonth() + 1)}-${pad(snoozedTime.getDate())}`;
    const newTimeStr = `${pad(snoozedTime.getHours())}:${pad(snoozedTime.getMinutes())}`;

    if (useServer) {
      await updateTask(activeAlarmTaskId, {
        date: newDateStr,
        time: newTimeStr,
        isTriggered: false,
        alarmSnoozed: true,
      });
    } else {
      const updated = localTasks.map((t) =>
        t.id === activeAlarmTaskId
          ? {
              ...t,
              date: newDateStr,
              time: newTimeStr,
              isTriggered: false,
              alarmSnoozed: true,
            }
          : t
      );
      updateLocalTasksStateAndStorage(updated);
    }

    stopAlarmSound();
    setActiveAlarmTaskId(null);
  };

  // Test notification setups
  const requestNotificationPermission = () => {
    if ('Notification' in window) {
      Notification.requestPermission().then((permission) => {
        setNotificationPermission(permission);
      });
    }
  };

  const handleTestSound = () => {
    playSingleBeep();
    setSoundTested(true);
    setTimeout(() => setSoundTested(false), 800);
  };

  const handleLogoutAction = async () => {
    await logout();
    navigate('/login');
  };

  const alarmingTask = tasks.find((t) => t.id === activeAlarmTaskId) || null;

  // Render Time Indicators
  const clockDayName = currentTime.toLocaleDateString('id-ID', { weekday: 'long' });
  const clockDateFormatted = currentTime.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  const clockTimeFormatted = currentTime.toLocaleTimeString('id-ID', { hour12: false });

  return (
    <div className="min-h-screen bg-slate-950 text-gray-100 relative overflow-x-hidden">
      
      {/* Dynamic light patterns */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Floating Header Column */}
      <header className="sticky top-0 z-40 bg-slate-900/80 backdrop-blur-md border-b border-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          
          <div className="flex items-center gap-2.5">
            <Link to="/" className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
              <BellRing className="w-5 h-5 animate-swing" />
            </Link>
            <div>
              <h1 className="text-base font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">
                To Do List Reminder
              </h1>
              <p className="text-[10px] text-gray-500 font-extrabold uppercase tracking-widest flex items-center gap-1">
                {useServer ? (
                  <>
                    <CloudCheck className="w-3.5 h-3.5 text-blue-400 animate-pulse" />
                    <span>Cloud Sync Aktif</span>
                  </>
                ) : (
                  <>
                    <CloudOff className="w-3.5 h-3.5 text-amber-500" />
                    <span>Offline Sandbox</span>
                  </>
                )}
              </p>
            </div>
          </div>

          {/* Quick Toolbar */}
          <div className="flex items-center gap-2.5">
            
            {/* Audio Check Button */}
            <button
              onClick={handleTestSound}
              id="btn-test-sound"
              className={`p-2 h-9 rounded-xl border border-gray-800 flex items-center justify-center text-xs text-gray-400 hover:text-blue-400 hover:bg-slate-800 transition-all ${
                soundTested ? 'bg-blue-900/10 text-blue-600 scale-95 border-blue-200' : 'bg-transparent'
              }`}
              title="Coba Suara Alarm"
            >
              <Volume2 className="w-4 h-4" />
              <span className="hidden sm:inline ml-1.5 font-bold">Cek Speaker</span>
            </button>

            {/* Profile Section or Login redirection */}
            {dbLoading ? (
              <div className="h-9 w-9 rounded-xl bg-gray-800 animate-pulse" />
            ) : user ? (
              <div className="flex items-center gap-2 border-l border-gray-850 pl-2.5">
                {/* Photo profile card */}
                <div className="relative group/profile">
                  <div className="flex items-center gap-2 cursor-pointer">
                    <img
                      referrerPolicy="no-referrer"
                      src={user.photoURL || `https://api.dicebear.com/7.x/adventurer/svg?seed=${user.uid}`}
                      alt={user.displayName || 'Profile'}
                      className="w-9 h-9 rounded-xl border border-blue-500 object-cover"
                    />
                    <div className="hidden md:block text-left text-xs leading-tight">
                      <p className="font-extrabold text-blue-400 truncate max-w-[120px]">
                        {user.displayName || 'User'}
                      </p>
                      <p className="text-[10px] text-gray-400 font-semibold">Tampilkan Profil</p>
                    </div>
                  </div>
                  
                  {/* Dropdown panel */}
                  <div className="absolute right-0 top-11 w-52 p-3.5 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl hidden group-hover/profile:flex flex-col gap-2.5 z-50">
                    <div className="space-y-0.5 border-b border-slate-800 pb-2">
                      <p className="text-[11px] font-black text-gray-200 truncate">{user.displayName || 'Pengguna Cloud'}</p>
                      <p className="text-[10px] font-semibold text-gray-400 truncate">{user.email}</p>
                    </div>
                    {isOfflineMode && (
                      <Link
                        to="/"
                        id="btn-goto-cloud-mode"
                        className="w-full py-1.5 px-2 bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold rounded-lg flex items-center justify-center gap-1 transiton-colors"
                      >
                        Aktifkan Mode Cloud
                      </Link>
                    )}
                    <button
                      onClick={handleLogoutAction}
                      id="btn-header-logout"
                      className="w-full py-1.5 px-2 bg-red-950/40 text-red-400 hover:text-red-300 text-[10px] font-bold rounded-lg flex items-center justify-center gap-1.5 hover:bg-red-900/15 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" /> Keluar Akun
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  id="btn-header-login-link"
                  className="h-9 px-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-md shadow-blue-500/10"
                >
                  <CloudLightning className="w-4 h-4" />
                  <span>Masuk Akun</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Container Wrapper */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Permission Notification banners */}
        {notificationPermission === 'default' && (
          <div className="mb-6 p-4 rounded-2xl bg-indigo-950/20 border border-indigo-900/30 text-indigo-400 text-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div className="flex items-center gap-2.5">
              <Info className="w-5 h-5 text-indigo-500 shrink-0" />
              <div>
                <span className="font-extrabold block">Aktifkan Notifikasi Desktop Browser!</span>
                <span className="text-gray-400">Dapatkan pengingat visual push up bahkan saat tabs tidak fokus.</span>
              </div>
            </div>
            <button
              onClick={requestNotificationPermission}
              id="btn-request-notification"
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs tracking-wider cursor-pointer"
            >
              Minta Izin Notifikasi
            </button>
          </div>
        )}

        {/* If user is not authenticated: display highly informative banner */}
        {!useServer && !dbLoading && (
          <div className="mb-6 p-5 rounded-2xl bg-gradient-to-r from-blue-550/10 via-indigo-500/5 to-transparent border border-blue-900/30 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative overflow-hidden">
            <div className="space-y-1">
              <h3 className="text-sm font-black text-gray-200 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-500 animate-bounce" /> 
                Sinkronisasi Data Task ke Cloud Database!
              </h3>
              <p className="text-xs text-gray-400 max-w-xl">
                Saat ini Anda menggunakan <strong>Mode Sandbox Lokal</strong>. Masuk dengan akun Google/Email Anda untuk beralih ke cloud database, mencadangkan catatan, dan mensinkronisasikan tugas secara instan.
              </p>
            </div>
            <Link
              to="/login"
              id="btn-banner-login-link"
              className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs px-4 py-2.5 rounded-xl transition-all shadow-md flex items-center gap-2 shrink-0"
            >
              <CloudLightning className="w-4 h-4" /> Hubungkan Cloud
            </Link>
          </div>
        )}

        {/* Main Interface Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT COLUMN: Input form, widgets */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* The Floating Clock */}
            <div className="glass-panel p-6 rounded-2xl shadow-xl space-y-3 relative overflow-hidden text-center sm:text-left">
              <div className="absolute -top-12 -left-12 w-24 h-24 bg-gradient-to-tr from-blue-500 to-indigo-600 opacity-10 rounded-full blur-xl pointer-events-none" />
              
              <div className="flex flex-col sm:flex-row items-center justify-between gap-1.5 border-b border-gray-800 pb-2.5">
                <span className="text-[10px] font-extrabold tracking-widest text-blue-450 uppercase bg-blue-950/40 px-2.5 py-1 rounded-full text-blue-400">
                  🕒 Waktu Lokal Saat Ini
                </span>
                <span className="text-[9px] font-mono text-gray-400 bg-gray-900 px-2 py-0.5 rounded-md">
                  UTC +7 / WIB
                </span>
              </div>

              <div className="space-y-1">
                <div id="clock-display" className="text-3xl font-black text-gray-105 tracking-tight font-mono">
                  {clockTimeFormatted}
                </div>
                <div className="text-xs text-gray-450 font-semibold capitalize text-gray-400">
                  {clockDayName}, {clockDateFormatted}
                </div>
              </div>
            </div>

            {/* Input Form Controls */}
            <TaskForm
              onSaveTask={handleSaveTask}
              editingTask={editingTask}
              onCancelEdit={() => setEditingTask(null)}
            />

            {/* Statistics Dashboard Panel */}
            <StatsPanel tasks={tasks} />

            {/* Portfolio & Architectural Note badge */}
            <div className="p-4 bg-gray-900/30 rounded-xl border border-gray-850 text-[11px] leading-relaxed text-gray-400 space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-gray-300">
                <Award className="w-3.5 h-3.5 text-blue-400" />
                <span>Teknologi Integrasi Kelas Portfolio</span>
              </div>
              <ul className="list-disc pl-4 space-y-1">
                <li><strong>Cloud Sync System</strong>: Menggunakan Firebase Firestore untuk real-time update.</li>
                <li><strong>Identity ABAC Model</strong>: Dilindungi Firebase Auth Google & Email Sign-In + strict security rules.</li>
                <li><strong>Audio Synth System</strong>: Mengembangkan chime dinamis lewat Web Audio API murni.</li>
              </ul>
            </div>
          </div>

          {/* RIGHT COLUMN: Interactive lists */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Header List Meta Status */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-extrabold text-gray-100 flex items-center gap-2">
                  Daftar Reminder Anda
                  <span className="px-2 py-0.5 text-xs rounded-full bg-blue-950 text-blue-400 font-extrabold">
                    {tasks.filter(t => !t.completed).length} Aktif
                  </span>
                </h2>
                <p className="text-xs text-gray-400">
                  {useServer 
                    ? `Menampilkan tugas terdaftar dari Cloud Database untuk ${user.displayName || 'Anda'}` 
                    : 'Menampilkan tugas dari Penyimpanan Lokal Sandbox. Masuk untuk beralih ke Database.'}
                </p>
              </div>
            </div>

            {/* Interactive Task Renderer */}
            <TaskList
              tasks={tasks}
              onToggleComplete={handleToggleComplete}
              onEditTask={handleEditSelect}
              onDeleteTask={handleDeleteTask}
              activeAlarmTaskId={activeAlarmTaskId}
              onStopAlarm={handleStopActiveAlarm}
            />
          </div>
        </div>
      </main>

      {/* Trigger alert overlay if alarm conditions are achieved */}
      <AlarmModal
        task={alarmingTask}
        onDismiss={handleStopActiveAlarm}
        onSnooze={handleSnoozeActiveAlarm}
      />

      <footer className="border-t border-gray-900 py-6 mt-16 text-center text-xs text-gray-500 font-medium bg-slate-900/10">
        <p>© 2026 To Do List Reminder — Terintegrasi dengan Cloud Database Firestore & Google/Email Authentication.</p>
      </footer>
    </div>
  );
}
