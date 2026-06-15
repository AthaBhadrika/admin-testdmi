'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { formatDate } from '@/lib/utils'
import { Shield, UserCheck, UserX, Trash2, Plus, X, Save, Eye, EyeOff } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

const roleLabel: Record<string, string> = { admin: 'Admin', editor: 'Editor' }
const roleBadge: Record<string, string> = { admin: 'badge-blue', editor: 'badge-green' }

const initialForm = { full_name: '', email: '', password: '', role: 'editor' as 'admin' | 'editor' }

export default function PenggunaClient({ users }: { users: any[] }) {
  const router = useRouter()
  const [showForm, setShowForm] = useState(false)
  const [formKey, setFormKey] = useState(0)
  const [saving, setSaving] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [form, setForm] = useState(initialForm)
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [currentUserRole, setCurrentUserRole] = useState<string>('')

  useEffect(() => {
    const getUser = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: userData } = await supabase
          .from('users')
          .select('role')
          .eq('id', user.id)
          .single()
        setCurrentUser(user)
        setCurrentUserRole(userData?.role || '')
      }
    }
    getUser()
  }, [])

  const openForm = () => {
    setForm(initialForm)
    setShowPassword(false)
    setFormKey(prev => prev + 1)
    setShowForm(true)
  }

  const closeForm = () => {
    setShowForm(false)
    setForm(initialForm)
    setShowPassword(false)
    setFormKey(prev => prev + 1)
  }

  const handleToggleActive = async (id: string, current: boolean) => {
    if (currentUserRole !== 'admin') {
      toast.error('Hanya admin yang bisa update status user')
      return
    }
    try {
      const response = await fetch('/api/users/manage', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id,
          is_active: !current,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Gagal update status')
      }

      toast.success(data.message)
      router.refresh()
    } catch (err: any) {
      toast.error(err.message || 'Gagal update pengguna')
    }
  }

  const handleDelete = async (id: string, name: string) => {
    if (currentUserRole !== 'admin') {
      toast.error('Hanya admin yang bisa menghapus user')
      return
    }
    if (!confirm(`Hapus pengguna "${name}"?`)) return
    try {
      const response = await fetch('/api/users/manage', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Gagal hapus pengguna')
      }

      toast.success(data.message)
      router.refresh()
    } catch (err: any) {
      toast.error(err.message || 'Gagal hapus pengguna')
    }
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (currentUserRole !== 'admin') {
      toast.error('Hanya admin yang bisa membuat pengguna baru')
      return
    }
    if (!form.full_name || !form.email || !form.password) { 
      toast.error('Semua field wajib diisi')
      return 
    }
    if (form.password.length < 8) {
      toast.error('Password minimal 8 karakter')
      return
    }
    setSaving(true)
    try {
      const response = await fetch('/api/users/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: form.email,
          password: form.password,
          full_name: form.full_name,
          role: form.role,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Gagal membuat pengguna')
      }

      toast.success(`Pengguna ${form.full_name} berhasil dibuat!`)
      closeForm()
      router.refresh()
    } catch (err: any) {
      const errorMsg = err?.message || 'Gagal membuat pengguna'
      toast.error(errorMsg)
      console.error('Create user error:', err)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-4xl space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{users.length} pengguna</p>
        {currentUserRole === 'admin' && (
          <button onClick={() => openForm()} className="btn-primary">
            <Plus className="w-4 h-4" /> Tambah Pengguna
          </button>
        )}
      </div>

      {showForm && (
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-foreground">Tambah Pengguna Baru</h3>
            <button 
              onClick={closeForm}
              className="btn-ghost p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <form key={formKey} onSubmit={handleCreate} className="grid sm:grid-cols-2 gap-4" autoComplete="off">
            <div>
              <label className="label">Nama Lengkap *</label>
              <input 
                type="text" 
                required 
                value={form.full_name} 
                onChange={(e) => setForm({ ...form, full_name: e.target.value })} 
                className="input" 
                placeholder="Nama lengkap"
                autoComplete="off"
                name="full_name_new"
              />
            </div>
            <div>
              <label className="label">Email *</label>
              <input 
                type="email" 
                required 
                value={form.email} 
                onChange={(e) => setForm({ ...form, email: e.target.value })} 
                className="input" 
                placeholder="Masukkan email anda"
                autoComplete="new-email"
                name="email_new"
              />
            </div>
            <div>
              <label className="label">Password *</label>
              <div className="relative flex items-center">
                <input 
                  type={showPassword ? "text" : "password"} 
                  required 
                  value={form.password} 
                  onChange={(e) => setForm({ ...form, password: e.target.value })} 
                  className="input pr-10" 
                  placeholder="" 
                  minLength={8}
                  autoComplete="new-password"
                  name="password_new"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div>
              <label className="label">Role</label>
              <select 
                value={form.role} 
                onChange={(e) => setForm({ ...form, role: e.target.value as any })} 
                className="input"
              >
                <option value="editor">Editor</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
                Buat Pengguna
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Pengguna</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden md:table-cell">Role</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden lg:table-cell">Bergabung</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
              <th className="text-right px-4 py-3 font-medium text-muted-foreground">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {users.length > 0 ? users.map((user) => (
              <tr key={user.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary to-primary-700 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                      {user.full_name?.[0]?.toUpperCase() || 'A'}
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{user.full_name}</p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 hidden md:table-cell">
                  <span className={roleBadge[user.role] || 'badge-slate'}>
                    <Shield className="w-2.5 h-2.5 mr-1 inline" />
                    {roleLabel[user.role] || user.role}
                  </span>
                </td>
                <td className="px-4 py-3 hidden lg:table-cell text-xs text-muted-foreground">{formatDate(user.created_at)}</td>
                <td className="px-4 py-3">
                  <button 
                    onClick={() => handleToggleActive(user.id, user.is_active)} 
                    disabled={currentUserRole !== 'admin'}
                    className="flex items-center gap-1.5 text-xs font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {user.is_active ? <><UserCheck className="w-3.5 h-3.5 text-primary" /><span className="text-primary">Aktif</span></> : <><UserX className="w-3.5 h-3.5 text-muted-foreground" /><span className="text-muted-foreground">Nonaktif</span></>}
                  </button>
                </td>
                <td className="px-4 py-3">
                  {currentUserRole === 'admin' && user.role !== 'admin' && (
                    <button onClick={() => handleDelete(user.id, user.full_name)} className="p-1.5 text-muted-foreground hover:text-red-600 transition-colors rounded-lg hover:bg-red-50 ml-auto flex">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </td>
              </tr>
            )) : (
              <tr><td colSpan={5} className="px-4 py-12 text-center text-muted-foreground">Belum ada pengguna</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
