import React, { createContext, useContext, useState, useEffect } from 'react';
import { ToDoTask, Priority } from '../types';

export interface LocalUser {
  uid: string;
  email: string;
  displayName: string | null;
  photoURL: string | null;
}

interface FirebaseContextType {
  user: LocalUser | null;
  loading: boolean;
  tasks: ToDoTask[];
  signInWithGoogle: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  createTask: (title: string, description: string, date: string, time: string, priority: Priority) => Promise<void>;
  updateTask: (taskId: string, fields: Partial<ToDoTask>) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
  syncLocalTasksToServer: (localTasks: ToDoTask[]) => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextType | undefined>(undefined);

export function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<LocalUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState<ToDoTask[]>([]);

  // 1. LISTEN TO AUTHENTICATION STATE ON MOUNT
  useEffect(() => {
    const savedUser = localStorage.getItem('auth_current_user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        console.error('Failed to parse current user from local storage:', e);
      }
    }
    
    // Simulate a brief premium loading transition (400ms) to make it feel like connecting to user servers
    const timer = setTimeout(() => {
      setLoading(false);
    }, 400);

    return () => clearTimeout(timer);
  }, []);

  // 2. REFLECT TASKS FOR CURRENT USER INSTANTLY
  useEffect(() => {
    if (!user) {
      setTasks([]);
      return;
    }

    const loadUserTasks = () => {
      const allTasksStr = localStorage.getItem('todo_reminder_user_tasks');
      let allTasks: (ToDoTask & { ownerId?: string })[] = [];
      if (allTasksStr) {
        try {
          allTasks = JSON.parse(allTasksStr);
        } catch (e) {
          console.error(e);
        }
      }
      
      // Filter the tasks by current logged in user ID
      const userTasks = allTasks.filter(task => task.ownerId === user.uid);
      setTasks(userTasks);
    };

    loadUserTasks();
  }, [user]);

  // Helper to update global user tasks store
  const saveAllTasksToStore = (userId: string, updatedUserTasks: ToDoTask[]) => {
    const allTasksStr = localStorage.getItem('todo_reminder_user_tasks');
    let allTasks: (ToDoTask & { ownerId?: string })[] = [];
    if (allTasksStr) {
      try {
        allTasks = JSON.parse(allTasksStr);
      } catch {
        allTasks = [];
      }
    }

    // Remove user's existing tasks, then insert updated list
    const otherTasks = allTasks.filter(task => task.ownerId !== userId);
    const userTasksWithOwner = updatedUserTasks.map(t => ({ ...t, ownerId: userId }));
    const combined = [...otherTasks, ...userTasksWithOwner];

    localStorage.setItem('todo_reminder_user_tasks', JSON.stringify(combined));
    setTasks(updatedUserTasks);
  };

  // 3. ACTION HANDLERS
  const signInWithGoogle = async () => {
    // Elegant simulated Google authentication with high-contrast avatar placeholder
    const googleProfile: LocalUser = {
      uid: 'google-user-123',
      email: 'nuralyanabila.google@gmail.com',
      displayName: 'Alya Nabila (Google)',
      photoURL: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=256'
    };

    localStorage.setItem('auth_current_user', JSON.stringify(googleProfile));
    setUser(googleProfile);
  };

  const loginWithEmail = async (email: string, password: string) => {
    const registeredUsersStr = localStorage.getItem('local_registered_users');
    let registeredUsers: any[] = [];
    if (registeredUsersStr) {
      try {
        registeredUsers = JSON.parse(registeredUsersStr);
      } catch {
        registeredUsers = [];
      }
    }

    const matchedUser = registeredUsers.find(
      u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );

    if (!matchedUser) {
      // Mimic Firebase custom errors to ensure perfect integration
      const err: any = new Error('Wrong credentials');
      err.code = 'auth/invalid-credential';
      throw err;
    }

    const loggedInUser: LocalUser = {
      uid: matchedUser.uid,
      email: matchedUser.email,
      displayName: matchedUser.displayName,
      photoURL: matchedUser.photoURL || null,
    };

    localStorage.setItem('auth_current_user', JSON.stringify(loggedInUser));
    setUser(loggedInUser);
  };

  const registerWithEmail = async (name: string, email: string, password: string) => {
    const registeredUsersStr = localStorage.getItem('local_registered_users');
    let registeredUsers: any[] = [];
    if (registeredUsersStr) {
      try {
        registeredUsers = JSON.parse(registeredUsersStr);
      } catch {
        registeredUsers = [];
      }
    }

    const emailExists = registeredUsers.some(u => u.email.toLowerCase() === email.toLowerCase());
    if (emailExists) {
      const err: any = new Error('Email already in use');
      err.code = 'auth/email-already-in-use';
      throw err;
    }

    const newUid = 'user-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5);
    const newUserRecord = {
      uid: newUid,
      email: email,
      password: password,
      displayName: name,
      photoURL: null,
    };

    registeredUsers.push(newUserRecord);
    localStorage.setItem('local_registered_users', JSON.stringify(registeredUsers));

    const loggedInUser: LocalUser = {
      uid: newUid,
      email: email,
      displayName: name,
      photoURL: null,
    };

    localStorage.setItem('auth_current_user', JSON.stringify(loggedInUser));
    setUser(loggedInUser);
  };

  const logout = async () => {
    localStorage.removeItem('auth_current_user');
    setUser(null);
  };

  const createTask = async (
    title: string, 
    description: string, 
    date: string, 
    time: string, 
    priority: Priority
  ) => {
    if (!user) throw new Error('User must be signed in to create a task');
    
    const newTask: ToDoTask = {
      id: 'task-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9),
      title,
      description,
      date,
      time,
      priority,
      completed: false,
      isTriggered: false,
      alarmSnoozed: false,
    };

    const nextTasks = [newTask, ...tasks];
    saveAllTasksToStore(user.uid, nextTasks);
  };

  const updateTask = async (taskId: string, fields: Partial<ToDoTask>) => {
    if (!user) throw new Error('User must be signed in to update a task');
    
    const nextTasks = tasks.map((t) => {
      if (t.id === taskId) {
        const updated = { ...t, ...fields };
        if (fields.completed !== undefined) {
          updated.isTriggered = fields.completed ? true : false;
        }
        return updated;
      }
      return t;
    });

    saveAllTasksToStore(user.uid, nextTasks);
  };

  const deleteTask = async (taskId: string) => {
    if (!user) throw new Error('User must be signed in to delete a task');
    
    const nextTasks = tasks.filter((t) => t.id !== taskId);
    saveAllTasksToStore(user.uid, nextTasks);
  };

  const syncLocalTasksToServer = async (localTasks: ToDoTask[]) => {
    if (!user || localTasks.length === 0) return;
    
    // Copy sandbox task items to current user's profile
    const clonedTasks = localTasks.map(t => ({
      ...t,
      id: 'task-sync-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5),
    }));

    const nextTasks = [...clonedTasks, ...tasks];
    saveAllTasksToStore(user.uid, nextTasks);
  };

  return (
    <FirebaseContext.Provider
      value={{
        user,
        loading,
        tasks,
        signInWithGoogle,
        loginWithEmail,
        registerWithEmail,
        logout,
        createTask,
        updateTask,
        deleteTask,
        syncLocalTasksToServer,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
}

export function useFirebase() {
  const context = useContext(FirebaseContext);
  if (context === undefined) {
    throw new Error('useFirebase must be used within a FirebaseProvider');
  }
  return context;
}
