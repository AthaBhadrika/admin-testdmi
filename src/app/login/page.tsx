'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Eye, EyeOff, Lock, Mail, AlertCircle, CheckCircle2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const supabase = createClient()
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password })

    if (authError) {
      setError(
        authError.message === 'Invalid login credentials'
          ? 'Email atau password salah. Silakan coba lagi.'
          : `Gagal masuk: ${authError.message}`
      )
      setLoading(false)
      return
    }

    router.push('/dashboard')
    router.refresh()
  }

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 overflow-hidden bg-[#0a1628]">
      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Gradient orbs */}
        <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-primary/20 blur-3xl animate-pulse" style={{ animationDuration: '4s' }} />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-emerald-500/10 blur-3xl animate-pulse" style={{ animationDuration: '6s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-primary/5 blur-3xl" />
        
        {/* Subtle grid */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)`,
            backgroundSize: '48px 48px',
          }}
        />

        {/* Decorative rings */}
        {[200, 320, 440, 560, 680].map((size, i) => (
          <div
            key={i}
            className="absolute rounded-full border border-white/[0.04]"
            style={{
              width: size,
              height: size,
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
            }}
          />
        ))}
      </div>

      <div className="relative w-full max-w-[420px]">
        {/* Logo area - above card */}
        <div className="flex flex-col items-center mb-8">
          <div
            className="relative w-24 h-24 rounded-3xl overflow-hidden shadow-2xl mb-5 border-2 border-white/10 bg-white"
            style={{ boxShadow: '0 0 60px rgba(34,197,94,0.25), 0 20px 40px rgba(0,0,0,0.4)' }}
          >
            {mounted && (
              <Image
                src="https://n.f-a-k.workers.dev/185389.jpg"
                alt="Logo DMI Kota Mataram"
                fill
                className="object-contain p-2"
                unoptimized
                priority
              />
            )}
          </div>
          <h1 className="text-white font-bold text-2xl tracking-tight">DMI Kota Mataram</h1>
          <p className="text-slate-400 text-sm mt-1.5 font-medium tracking-wide uppercase text-xs">
            Dashboard Administrator
          </p>
        </div>

        {/* Card */}
        <div
          className="bg-white/[0.06] backdrop-blur-2xl border border-white/[0.10] rounded-3xl p-8 shadow-2xl"
          style={{ boxShadow: '0 25px 50px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.08)' }}
        >
          <h2 className="text-white font-semibold text-lg mb-1">Masuk ke Akun</h2>
          <p className="text-slate-400 text-sm mb-7">Masukkan kredensial administrator Anda</p>

          <form onSubmit={handleLogin} className="space-y-5" autoComplete="off">
            {/* Email */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-300">
                Alamat Email
              </label>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError('') }}
                  placeholder="masukkan email anda"
                  autoComplete="new-email"
                  className="w-full pl-11 pr-4 py-3.5 bg-white/[0.07] border border-white/[0.12] text-white placeholder:text-slate-500 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/40 transition-all hover:border-white/20"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-300">
                Password
              </label>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError('') }}
                  placeholder="••••••••••••"
                  autoComplete="new-password"
                  className="w-full pl-11 pr-12 py-3.5 bg-white/[0.07] border border-white/[0.12] text-white placeholder:text-slate-500 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/40 transition-all hover:border-white/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors p-0.5"
                  tabIndex={-1}
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-start gap-3 p-3.5 bg-red-500/10 border border-red-500/20 text-red-300 rounded-2xl text-sm animate-in fade-in slide-in-from-top-2 duration-200">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading || !email || !password}
              className="w-full py-3.5 bg-primary hover:bg-primary/90 disabled:bg-primary/40 text-white font-semibold rounded-2xl transition-all duration-200 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2 relative overflow-hidden group"
              style={{ boxShadow: loading || !email || !password ? 'none' : '0 0 30px rgba(34,197,94,0.35)' }}
            >
              <span className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Memverifikasi...</span>
                </>
              ) : (
                <span>Masuk ke Dashboard</span>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="mt-6 pt-5 border-t border-white/[0.07]">
            <p className="text-center text-slate-500 text-xs">
              Akses khusus administrator resmi DMI Kota Mataram
            </p>
          </div>
        </div>

        {/* Back to website */}
        <div className="mt-5 text-center">
          <a
            href="https://dmikotamataram.org"
            className="text-slate-500 hover:text-slate-300 text-xs transition-colors inline-flex items-center gap-1.5 group"
          >
            <span className="group-hover:-translate-x-0.5 transition-transform">←</span>
            Kembali ke Website DMI Kota Mataram
          </a>
        </div>
      </div>
    </div>
  )
}
