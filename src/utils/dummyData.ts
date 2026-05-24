import { ToDoTask } from '../types';

export function getInitialDummyTasks(): ToDoTask[] {
  // We'll generate dynamic dates around today for maximum realism
  const now = new Date();
  
  // Format YYYY-MM-DD
  const formatDate = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const r = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${r}`;
  };

  // Format HH:MM
  const formatTime = (d: Date) => {
    const h = String(d.getHours()).padStart(2, '0');
    const m = String(d.getMinutes()).padStart(2, '0');
    return `${h}:${m}`;
  };

  // Create an alarm set to 1 minute in the future from current page load
  const triggerTime = new Date(now.getTime() + 60000); // 1 minute from now
  const triggerDateStr = formatDate(triggerTime);
  const triggerTimeStr = formatTime(triggerTime);

  const todayStr = formatDate(now);

  return [
    {
      id: 'dummy-1',
      title: '🎯 Demo Pengingat Otomatis',
      description: 'Tugas ini disiapkan otomatis untuk berbunyi dalam 1 menit semenjak aplikasi dibuka. Tunggu momen alarmnya!',
      date: triggerDateStr,
      time: triggerTimeStr,
      priority: 'High',
      completed: false,
    },
    {
      id: 'dummy-2',
      title: '💻 Selesaikan Projek Frontend Pemrograman Web',
      description: 'Menyusun laporan, merapikan struktur folder React & Tailwind, dan melampirkan file dokumentasi.',
      date: todayStr,
      time: '15:00',
      priority: 'High',
      completed: false,
    },
    {
      id: 'dummy-3',
      title: '🛒 Belanja Bahan Makanan Mingguan',
      description: 'Beli sayuran segar, telur, buah dada ayam fillet, susu low-fat, dan kopi sachet di supermarket terdekat.',
      date: todayStr,
      time: '17:30',
      priority: 'Medium',
      completed: false,
    },
    {
      id: 'dummy-4',
      title: '🏃 Senam Sore & Workout Kardio',
      description: 'Lari santai 30 menit mengelilingi komplek rumah dilanjutkan dengan push up 3 set.',
      date: todayStr,
      time: '16:30',
      priority: 'Low',
      completed: true,
    }
  ];
}
