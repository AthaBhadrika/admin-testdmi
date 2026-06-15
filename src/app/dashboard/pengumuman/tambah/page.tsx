'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Save } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

export default function TambahPengumumanPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    title: '',
    content: '',
    type: 'info' as 'info' | 'warning' | 'urgent',
    is_active: true,
    valid_until: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title || !form.content) { toast.error('Judul dan konten wajib diisi'); return }
    setLoading(true)
    try {
      const supabase = createClient()
      const { error } = await supabase.from('announcements').insert({
        title: form.title,
        content: form.content,
        type: form.type,
        is_active: form.is_active,
        valid_until: form.valid_until || null,
      })
      if (error) throw error
      toast.success('Pengumuman berhasil disimpan!')
      router.push('/dashboard/pengumuman')
    } catch (err: any) {
      toast.error(err?.message || 'Gagal menyimpan')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="sticky top-0 z-20 bg-white dark:bg-slate-900 border-b border-border px-6 py-3 flex items-center gap-3">
        <Link href="/dashboard/pengumuman" className="btn-ghost"><ArrowLeft className="w-4 h-4" /></Link>
        <h1 className="text-sm font-semibold text-foreground">Tambah Pengumuman</h1>
      </div>
      <form onSubmit={handleSubmit} className="max-w-2xl mx-auto p-6 space-y-5">
        <div className="card p-6 space-y-4">
          <div>
            <label className="label">Judul Pengumuman *</label>
            <input type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Judul pengumuman" className="input" />
          </div>
          <div>
            <label className="label">Konten *</label>
            <textarea rows={6} required value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} placeholder="Isi pengumuman..." className="input resize-none" />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Tipe</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as any })} className="input">
                <option value="info">Informasi</option>
                <option value="warning">Peringatan</option>
                <option value="urgent">Mendesak</option>
              </select>
            </div>
            <div>
              <label className="label">Berlaku Hingga</label>
              <input type="date" value={form.valid_until} onChange={(e) => setForm({ ...form, valid_until: e.target.value })} className="input" />
            </div>
          </div>
          <div className="flex items-center justify-between p-3 bg-muted/30 rounded-xl">
            <span className="text-sm font-medium text-foreground">Status Aktif</span>
            <button type="button" onClick={() => setForm({ ...form, is_active: !form.is_active })} className={`w-10 h-5 rounded-full transition-colors relative ${form.is_active ? 'bg-primary' : 'bg-slate-300'}`}>
              <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.is_active ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </button>
          </div>
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
          {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
          Simpan Pengumuman
        </button>
      </form>
    </div>
  )
}
