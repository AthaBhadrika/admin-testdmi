'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Save, Upload, FileText, X } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

export default function TambahDownloadPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '',
    file_type: 'pdf' as 'pdf' | 'docx' | 'xlsx' | 'other',
  })

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    setFile(f)
    // Auto-detect type
    const ext = f.name.split('.').pop()?.toLowerCase()
    if (ext === 'pdf') setForm((prev) => ({ ...prev, file_type: 'pdf' }))
    else if (ext === 'docx' || ext === 'doc') setForm((prev) => ({ ...prev, file_type: 'docx' }))
    else if (ext === 'xlsx' || ext === 'xls') setForm((prev) => ({ ...prev, file_type: 'xlsx' }))
    else setForm((prev) => ({ ...prev, file_type: 'other' }))
    if (!form.title) setForm((prev) => ({ ...prev, title: f.name.replace(/\.[^/.]+$/, '') }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title || !file) { toast.error('Judul dan file wajib diisi'); return }
    setLoading(true)
    try {
      const supabase = createClient()
      const ext = file.name.split('.').pop()
      const fileName = `doc_${Date.now()}.${ext}`
      const { data: up, error: upErr } = await supabase.storage.from('documents').upload(fileName, file)
      if (upErr) throw upErr
      const { data: { publicUrl } } = supabase.storage.from('documents').getPublicUrl(fileName)
      const { error } = await supabase.from('downloads').insert({
        title: form.title,
        description: form.description || null,
        file_url: publicUrl,
        file_type: form.file_type,
        file_size: file.size,
        category: form.category || null,
        download_count: 0,
      })
      if (error) throw error
      toast.success('Dokumen berhasil diupload!')
      router.push('/dashboard/download')
    } catch (err: any) {
      toast.error(err?.message || 'Gagal mengupload dokumen')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="sticky top-0 z-20 bg-white dark:bg-slate-900 border-b border-border px-6 py-3 flex items-center gap-3">
        <Link href="/dashboard/download" className="btn-ghost"><ArrowLeft className="w-4 h-4" /></Link>
        <h1 className="text-sm font-semibold text-foreground">Upload Dokumen</h1>
      </div>
      <form onSubmit={handleSubmit} className="max-w-2xl mx-auto p-6 space-y-5">
        <div className="card p-6 space-y-4">
          {/* File Upload */}
          <div>
            <label className="label">File Dokumen *</label>
            {file ? (
              <div className="flex items-center gap-3 p-4 bg-primary-50 dark:bg-primary-900/20 rounded-xl border border-primary-200 dark:border-primary-800">
                <FileText className="w-8 h-8 text-primary flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{file.name}</p>
                  <p className="text-xs text-muted-foreground">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
                <button type="button" onClick={() => setFile(null)} className="p-1.5 text-muted-foreground hover:text-red-500 transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center h-36 rounded-xl border-2 border-dashed border-input hover:border-primary cursor-pointer transition-colors bg-muted/30">
                <Upload className="w-8 h-8 text-muted-foreground mb-2" />
                <span className="text-sm text-muted-foreground">Klik untuk upload PDF, DOCX, atau XLSX</span>
                <span className="text-xs text-muted-foreground mt-1">Maks. 10MB</span>
                <input type="file" accept=".pdf,.doc,.docx,.xls,.xlsx" onChange={handleFile} className="hidden" />
              </label>
            )}
          </div>

          <div>
            <label className="label">Judul Dokumen *</label>
            <input type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Nama dokumen" className="input" />
          </div>
          <div>
            <label className="label">Deskripsi</label>
            <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Keterangan dokumen..." className="input resize-none" />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Tipe File</label>
              <select value={form.file_type} onChange={(e) => setForm({ ...form, file_type: e.target.value as any })} className="input">
                <option value="pdf">PDF</option>
                <option value="docx">DOCX</option>
                <option value="xlsx">XLSX</option>
                <option value="other">Lainnya</option>
              </select>
            </div>
            <div>
              <label className="label">Kategori</label>
              <input type="text" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Contoh: Laporan, Surat Edaran" className="input" />
            </div>
          </div>
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
          {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Upload className="w-4 h-4" />}
          Upload Dokumen
        </button>
      </form>
    </div>
  )
}
