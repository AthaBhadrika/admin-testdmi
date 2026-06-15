'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Save, Upload, X } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { slugify } from '@/lib/utils'
import { toast } from 'sonner'

export default function TambahKegiatanPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [thumbFile, setThumbFile] = useState<File | null>(null)
  const [thumbPreview, setThumbPreview] = useState('')
  const [form, setForm] = useState({
    title: '',
    description: '',
    content: '',
    location: '',
    event_date: '',
    event_time: '',
    status: 'upcoming' as 'upcoming' | 'ongoing' | 'completed',
    is_featured: false,
  })

  const handleThumb = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setThumbFile(file)
    setThumbPreview(URL.createObjectURL(file))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title || !form.event_date) { toast.error('Judul dan tanggal wajib diisi'); return }
    setLoading(true)
    try {
      const supabase = createClient()
      let thumbnail_url = null
      if (thumbFile) {
        const ext = thumbFile.name.split('.').pop()
        const fileName = `activity_${Date.now()}.${ext}`
        const { data: up, error: upErr } = await supabase.storage.from('activities-images').upload(fileName, thumbFile)
        if (!upErr && up) {
          const { data: { publicUrl } } = supabase.storage.from('activities-images').getPublicUrl(fileName)
          thumbnail_url = publicUrl
        }
      }
      const { error } = await supabase.from('activities').insert({
        title: form.title,
        slug: slugify(form.title),
        description: form.description,
        content: form.content || form.description,
        location: form.location || null,
        event_date: form.event_date,
        event_time: form.event_time || null,
        status: form.status,
        is_featured: form.is_featured,
        thumbnail_url,
      })
      if (error) throw error
      toast.success('Kegiatan berhasil ditambahkan!')
      router.push('/dashboard/kegiatan')
    } catch (err: any) {
      toast.error(err?.message || 'Gagal menyimpan')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="sticky top-0 z-20 bg-white dark:bg-slate-900 border-b border-border px-6 py-3 flex items-center gap-3">
        <Link href="/dashboard/kegiatan" className="btn-ghost"><ArrowLeft className="w-4 h-4" /></Link>
        <h1 className="text-sm font-semibold text-foreground">Tambah Kegiatan</h1>
      </div>
      <form onSubmit={handleSubmit} className="max-w-4xl mx-auto p-6">
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">
            <div className="card p-6 space-y-4">
              <div>
                <label className="label">Judul Kegiatan *</label>
                <input type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Nama kegiatan" className="input" />
              </div>
              <div>
                <label className="label">Deskripsi Singkat</label>
                <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Deskripsi singkat..." className="input resize-none" />
              </div>
              <div>
                <label className="label">Detail Kegiatan</label>
                <textarea rows={5} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} placeholder="Detail lengkap kegiatan..." className="input resize-none" />
              </div>
              <div>
                <label className="label">Lokasi</label>
                <input type="text" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Tempat pelaksanaan" className="input" />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">Tanggal Kegiatan *</label>
                  <input type="date" required value={form.event_date} onChange={(e) => setForm({ ...form, event_date: e.target.value })} className="input" />
                </div>
                <div>
                  <label className="label">Waktu</label>
                  <input type="time" value={form.event_time} onChange={(e) => setForm({ ...form, event_time: e.target.value })} className="input" />
                </div>
              </div>
            </div>
          </div>
          <div className="space-y-5">
            <div className="card p-5">
              <label className="label">Thumbnail</label>
              {thumbPreview ? (
                <div className="relative">
                  <img src={thumbPreview} alt="Preview" className="w-full h-40 object-cover rounded-xl" />
                  <button type="button" onClick={() => { setThumbPreview(''); setThumbFile(null) }} className="absolute top-2 right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center">
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center h-40 rounded-xl border-2 border-dashed border-input hover:border-primary cursor-pointer transition-colors bg-muted/30">
                  <Upload className="w-6 h-6 text-muted-foreground mb-2" />
                  <span className="text-xs text-muted-foreground">Upload thumbnail</span>
                  <input type="file" accept="image/*" onChange={handleThumb} className="hidden" />
                </label>
              )}
            </div>
            <div className="card p-5 space-y-4">
              <div>
                <label className="label">Status</label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as any })} className="input">
                  <option value="upcoming">Akan Datang</option>
                  <option value="ongoing">Berlangsung</option>
                  <option value="completed">Selesai</option>
                </select>
              </div>
              <div className="flex items-center justify-between p-3 bg-muted/30 rounded-xl">
                <span className="text-sm font-medium text-foreground">Kegiatan Unggulan</span>
                <button type="button" onClick={() => setForm({ ...form, is_featured: !form.is_featured })} className={`w-10 h-5 rounded-full transition-colors relative ${form.is_featured ? 'bg-primary' : 'bg-slate-300'}`}>
                  <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.is_featured ? 'translate-x-5' : 'translate-x-0.5'}`} />
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
              {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
              Simpan Kegiatan
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
