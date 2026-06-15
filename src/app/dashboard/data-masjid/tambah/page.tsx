'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Save, Upload, X } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { KECAMATAN_MATARAM } from './constants'


export default function TambahMasjidPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState('')
  const [form, setForm] = useState({
    name: '',
    address: '',
    kecamatan: '',
    kelurahan: '',
    ketua_takmir: '',
    contact_number: '',
    description: '',
  })

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setPhotoFile(file)
    setPhotoPreview(URL.createObjectURL(file))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.address || !form.kecamatan) {
      toast.error('Nama, alamat, dan kecamatan wajib diisi')
      return
    }
    setLoading(true)
    try {
      const supabase = createClient()
      let photo_url = null
      if (photoFile) {
        const ext = photoFile.name.split('.').pop()
        const fileName = `mosque_${Date.now()}.${ext}`
        const { data: up, error: upErr } = await supabase.storage.from('activities-images').upload(fileName, photoFile)
        if (!upErr && up) {
          const { data: { publicUrl } } = supabase.storage.from('activities-images').getPublicUrl(fileName)
          photo_url = publicUrl
        }
      }
      const { error } = await supabase.from('mosques').insert({ ...form, photo_url })
      if (error) throw error
      toast.success('Data masjid berhasil ditambahkan!')
      router.push('/dashboard/data-masjid')
    } catch (err: any) {
      toast.error(err?.message || 'Gagal menyimpan data')
    } finally {
      setLoading(false)
    }
  }

  const inputClass = "input"
  const labelClass = "label"

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="sticky top-0 z-20 bg-white dark:bg-slate-900 border-b border-border px-6 py-3 flex items-center gap-3">
        <Link href="/dashboard/data-masjid" className="btn-ghost"><ArrowLeft className="w-4 h-4" /></Link>
        <h1 className="text-sm font-semibold text-foreground">Tambah Data Masjid</h1>
      </div>
      <form onSubmit={handleSubmit} className="max-w-4xl mx-auto p-6">
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 card p-6 space-y-4">
            <div>
              <label className={labelClass}>Nama Masjid *</label>
              <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Masjid Al-Ikhlas" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Alamat *</label>
              <textarea rows={2} required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Alamat lengkap masjid" className={`${inputClass} resize-none`} />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Kecamatan *</label>
                <select required value={form.kecamatan} onChange={(e) => setForm({ ...form, kecamatan: e.target.value })} className={inputClass}>
                  <option value="">Pilih Kecamatan</option>
                  {KECAMATAN_MATARAM.map((k) => <option key={k} value={k}>{k}</option>)}
                </select>
              </div>
              <div>
                <label className={labelClass}>Kelurahan</label>
                <input type="text" value={form.kelurahan} onChange={(e) => setForm({ ...form, kelurahan: e.target.value })} placeholder="Kelurahan" className={inputClass} />
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Ketua Takmir</label>
                <input type="text" value={form.ketua_takmir} onChange={(e) => setForm({ ...form, ketua_takmir: e.target.value })} placeholder="Nama ketua takmir" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Nomor Kontak</label>
                <input type="tel" value={form.contact_number} onChange={(e) => setForm({ ...form, contact_number: e.target.value })} placeholder="+62 8xx-xxxx-xxxx" className={inputClass} />
              </div>
            </div>
            <div>
              <label className={labelClass}>Deskripsi</label>
              <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Deskripsi singkat masjid..." className={`${inputClass} resize-none`} />
            </div>
          </div>
          <div className="space-y-5">
            <div className="card p-5">
              <label className={labelClass}>Foto Masjid</label>
              {photoPreview ? (
                <div className="relative">
                  <img src={photoPreview} alt="Preview" className="w-full h-48 object-cover rounded-xl" />
                  <button type="button" onClick={() => { setPhotoPreview(''); setPhotoFile(null) }} className="absolute top-2 right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center">
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center h-48 rounded-xl border-2 border-dashed border-input hover:border-primary cursor-pointer transition-colors bg-muted/30">
                  <Upload className="w-6 h-6 text-muted-foreground mb-2" />
                  <span className="text-xs text-muted-foreground">Upload foto masjid</span>
                  <input type="file" accept="image/*" onChange={handlePhoto} className="hidden" />
                </label>
              )}
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
              {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
              Simpan Data
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
