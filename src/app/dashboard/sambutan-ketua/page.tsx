'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/client'
import { Save, Upload, X, RefreshCw, ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'
import RichEditor from '@/components/features/RichEditor'

interface SambutanData {
  id: string
  ketua_name: string
  ketua_title: string
  ketua_photo: string | null
  content: string
  updated_at: string
}

const defaultSambutan: SambutanData = {
  id: '1',
  ketua_name: 'H. Ahmad Fauzi, S.Ag',
  ketua_title: 'Ketua DMI Kota Mataram Periode 2024-2029',
  ketua_photo: null,
  content: '<p>Assalamu\'alaikum Warahmatullahi Wabarakatuh.</p><p>Sambutan Ketua DMI Kota Mataram...</p>',
  updated_at: new Date().toISOString(),
}

export default function SambutanKetuaAdminPage() {
  const [data, setData] = useState<SambutanData>(defaultSambutan)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState('')
  const [content, setContent] = useState(defaultSambutan.content)

  const loadData = async () => {
    try {
      const supabase = createClient()
      const { data: result } = await supabase
        .from('sambutan')
        .select('*')
        .limit(1)
        .single()
      if (result) {
        setData(result)
        setContent(result.content)
        if (result.ketua_photo) setPhotoPreview(result.ketua_photo)
      }
    } catch {
      // use default
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadData() }, [])

  // Realtime
  useEffect(() => {
    const supabase = createClient()
    const channel = supabase
      .channel('sambutan-admin-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'sambutan' }, () => loadData())
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [])

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f) {
      setPhotoFile(f)
      setPhotoPreview(URL.createObjectURL(f))
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!data.ketua_name || !data.ketua_title) {
      toast.error('Nama dan jabatan ketua wajib diisi')
      return
    }
    setSaving(true)
    try {
      const supabase = createClient()
      let photo_url = photoPreview

      if (photoFile) {
        const ext = photoFile.name.split('.').pop()
        const fileName = `sambutan_${Date.now()}.${ext}`
        const { data: up } = await supabase.storage.from('website-assets').upload(fileName, photoFile)
        if (up) {
          const { data: { publicUrl } } = supabase.storage.from('website-assets').getPublicUrl(fileName)
          photo_url = publicUrl
        }
      }

      const payload = {
        ketua_name: data.ketua_name,
        ketua_title: data.ketua_title,
        content: content,
        ...(photo_url ? { ketua_photo: photo_url } : {}),
        updated_at: new Date().toISOString(),
      }

      // Try update, if not exist then insert
      const { error: updateErr } = await supabase.from('sambutan').update(payload).eq('id', data.id)
      if (updateErr) {
        const { error: insertErr } = await supabase.from('sambutan').insert({ ...payload, id: data.id })
        if (insertErr) throw insertErr
      }

      toast.success('Sambutan berhasil disimpan!')
      loadData()
    } catch (err: any) {
      toast.error(err?.message || 'Gagal menyimpan')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-white dark:bg-slate-900 border-b border-border px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="text-sm font-bold text-foreground">Sambutan Ketua</h1>
              <p className="text-xs text-muted-foreground">Kelola sambutan dari Ketua DMI Kota Mataram</p>
            </div>
          </div>
          <button onClick={() => { setLoading(true); loadData() }} className="btn-ghost p-2">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-6">
        <form onSubmit={handleSave} className="space-y-6">
          {/* Profil Ketua */}
          <div className="card p-6 bg-gradient-to-br from-primary-50 to-white border-primary-100">
            <h2 className="font-semibold text-foreground mb-5 flex items-center gap-2">
              👤 Profil Ketua
            </h2>
            <div className="grid sm:grid-cols-2 gap-6">
              <div>
                <label className="label">Nama Ketua *</label>
                <input
                  type="text"
                  required
                  value={data.ketua_name}
                  onChange={(e) => setData({ ...data, ketua_name: e.target.value })}
                  placeholder="H. Ahmad Fauzi, S.Ag"
                  className="input"
                />
              </div>
              <div>
                <label className="label">Jabatan/Gelar *</label>
                <input
                  type="text"
                  required
                  value={data.ketua_title}
                  onChange={(e) => setData({ ...data, ketua_title: e.target.value })}
                  placeholder="Ketua DMI Kota Mataram Periode 2024-2029"
                  className="input"
                />
              </div>
            </div>

            {/* Photo */}
            <div className="mt-5">
              <label className="label">Foto Ketua</label>
              <div className="grid sm:grid-cols-2 gap-4">
                {photoPreview ? (
                  <div className="relative inline-block group">
                    <Image
                      src={photoPreview}
                      alt={data.ketua_name}
                      width={150}
                      height={150}
                      className="w-32 h-32 rounded-2xl object-cover border-2 border-border shadow-md"
                    />
                    <button
                      type="button"
                      onClick={() => { setPhotoPreview(''); setPhotoFile(null) }}
                      className="absolute -top-3 -right-3 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center shadow-md hover:bg-red-600 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center h-32 rounded-2xl border-2 border-dashed border-input hover:border-primary cursor-pointer transition-colors bg-background">
                    <Upload className="w-8 h-8 text-muted-foreground mb-2" />
                    <span className="text-xs text-muted-foreground text-center px-2">
                      Upload foto ketua (JPG, PNG)
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            </div>
          </div>

          {/* Konten Sambutan */}
          <div className="card p-6">
            <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              📝 Isi Sambutan
            </h2>
            <label className="label mb-2">Konten Sambutan *</label>
            <RichEditor value={content} onChange={setContent} placeholder="Tulis sambutan ketua di sini..." />
            <p className="text-xs text-muted-foreground mt-2">
              💡 Gunakan toolbar untuk memformat teks: Bold, Italic, Headings, Lists, Images, Links, dll
            </p>
          </div>

          {/* Preview */}
          <div className="card p-6 bg-slate-900 dark:bg-slate-800 text-white">
            <h3 className="font-semibold mb-4">👁️ Preview</h3>
            <div className="bg-slate-950 rounded-2xl p-6 border border-slate-700">
              <div className="flex items-start gap-4 mb-4">
                {photoPreview && (
                  <Image
                    src={photoPreview}
                    alt={data.ketua_name}
                    width={64}
                    height={64}
                    className="w-16 h-16 rounded-xl object-cover"
                  />
                )}
                <div>
                  <h4 className="font-bold text-white">{data.ketua_name}</h4>
                  <p className="text-slate-400 text-sm">{data.ketua_title}</p>
                </div>
              </div>
              <div
                className="content-body text-slate-200 text-sm leading-relaxed max-h-48 overflow-y-auto"
                dangerouslySetInnerHTML={{ __html: content }}
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="btn-primary py-3 px-8 flex-1 sm:flex-none"
            >
              {saving ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              Simpan Sambutan
            </button>
            <Link href="/dashboard" className="btn-outline py-3 px-8">
              Batal
            </Link>
          </div>

          {/* Info */}
          <div className="card p-5 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
            <h4 className="font-semibold text-blue-800 dark:text-blue-300 text-sm mb-2">ℹ️ Informasi</h4>
            <ul className="text-xs text-blue-700 dark:text-blue-400 space-y-1">
              <li>• Data akan otomatis tersimpan di database Supabase</li>
              <li>• Perubahan akan langsung tampil di halaman sambutan website publik</li>
              <li>• Gunakan editor rich text untuk memformat isi sambutan</li>
              <li>• Pastikan tabel <code>sambutan</code> sudah dibuat di Supabase</li>
            </ul>
          </div>
        </form>
      </div>
    </div>
  )
}
