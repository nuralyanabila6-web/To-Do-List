import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useFirebase } from '../context/FirebaseContext';
import { BellRing, CloudLightning, Mail, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react';

export default function Login() {
  const { loginWithEmail, signInWithGoogle } = useFirebase();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Formulir tidak boleh kosong.');
      return;
    }

    try {
      setError(null);
      setLoading(true);
      await loginWithEmail(email, password);
      navigate('/');
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setError('Email atau password salah. Silakan periksa kembali.');
      } else if (err.code === 'auth/invalid-email') {
        setError('Format email tidak valid.');
      } else {
        setError(err.message || 'Terjadi kesalahan saat masuk.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setError(null);
      setLoading(true);
      await signInWithGoogle();
      navigate('/');
    } catch (err: any) {
      console.error(err);
      setError('Masuk dengan Google gagal.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-gray-100 flex flex-col justify-center items-center px-4 relative overflow-hidden">
      {/* Dynamic background lights */}
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-blue-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[350px] h-[350px] bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Main card panel */}
      <div className="w-full max-w-md bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-3xl p-8 shadow-2xl relative z-10 space-y-6">
        
        {/* Branding header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-xl shadow-blue-500/20 mx-auto">
            <BellRing className="w-6 h-6 animate-swing" />
          </div>
          <h2 className="text-2xl font-black tracking-tight text-white mt-4">
            Masuk ke Akun Anda
          </h2>
          <p className="text-xs text-gray-400">
            Kelola tugas & pengingat alarm disinkronkan ke Cloud
          </p>
        </div>

        {/* Error notification banner */}
        {error && (
          <div className="p-4 rounded-xl bg-red-950/40 border border-red-900/50 text-red-400 text-xs flex items-center gap-2.5">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form elements */}
        <form onSubmit={handleEmailLogin} className="space-y-4">
          
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-400 tracking-wider uppercase ml-1">
              Alamat Email
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-500 pointer-events-none">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="email"
                id="input-login-email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                required
                disabled={loading}
                className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm focus:outline-none focus:border-blue-500 text-gray-100 transition-colors"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-400 tracking-wider uppercase ml-1">
              Kata Sandi
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-500 pointer-events-none">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                id="input-login-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                disabled={loading}
                className="w-full pl-10 pr-10 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm focus:outline-none focus:border-blue-500 text-gray-100 transition-colors"
              />
              <button
                type="button"
                id="btn-login-toggle-password"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-200"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Submit CTA */}
          <button
            type="submit"
            id="btn-login-submit"
            disabled={loading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white font-extrabold text-sm rounded-xl transition-all shadow-md shadow-blue-500/10 cursor-pointer flex justify-center items-center"
          >
            {loading ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        {/* Divider text */}
        <div className="relative flex py-2 items-center">
          <div className="flex-grow border-t border-slate-800"></div>
          <span className="flex-shrink mx-4 text-gray-500 text-[10px] font-extrabold tracking-widest uppercase">Atau</span>
          <div className="flex-grow border-t border-slate-800"></div>
        </div>

        {/* Google Quick Provider */}
        <button
          onClick={handleGoogleLogin}
          id="btn-login-google"
          disabled={loading}
          className="w-full py-3 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-gray-250 font-bold text-sm rounded-xl transition-all flex items-center justify-center gap-2.5 cursor-pointer"
        >
          <CloudLightning className="w-4 h-4 text-blue-400 animate-pulse" />
          <span>Masuk dengan Google</span>
        </button>

        {/* Redirect toggle row */}
        <p className="text-center text-xs text-gray-400">
          Belum punya akun?{' '}
          <Link
            to="/register"
            id="link-go-to-register"
            className="text-blue-400 font-extrabold hover:underline"
          >
            Daftar Sekarang
          </Link>
        </p>

        {/* Guest fallback trigger */}
        <div className="text-center pt-2">
          <Link
            to="/offline"
            id="link-go-to-offline"
            className="text-[11px] text-gray-500 hover:text-gray-300 font-bold uppercase tracking-wider"
          >
            Lanjutkan sebagai Tamu (Mode Sandbox Offline)
          </Link>
        </div>

        {/* Local database notice info banner */}
        <div className="text-[10px] text-gray-500 p-3 bg-slate-950/50 border border-slate-850 rounded-xl space-y-1">
          <p className="font-extrabold text-gray-400 text-center">💡 SIMULASI CLOUD DATABASE:</p>
          <p className="leading-relaxed text-center">
            Pendaftaran & masuk akun menggunakan browser local sandbox secara aman. Data tersimpan di sandbox client-side.
          </p>
        </div>

      </div>
    </div>
  );
}
