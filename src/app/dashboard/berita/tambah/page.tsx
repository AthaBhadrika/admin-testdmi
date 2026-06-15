'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Save, Eye, Upload, X } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { slugify } from '@/lib/utils'
import { toast } from 'sonner'
import RichEditor from '@/components/features/RichEditor'

interface Category { id: string; name: string }

export default function TambahBeritaPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null)
  const [thumbnailPreview, setThumbnailPreview] = useState('')
  const [form, setForm] = useState({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    category_id: '',
    status: 'draft' as 'draft' | 'published',
    is_featured: false,
    tags: '',
    seo_title: '',
    seo_description: '',
  })

  useEffect(() => {
    const supabase = createClient()
    supabase.from('categories').select('id, name').then(({ data }) => setCategories(data || []))
  }, [])

  const handleTitleChange = (title: string) => {
    setForm((prev) => ({ ...prev, title, slug: slugify(title), seo_title: title }))
  }

  const handleThumbnail = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setThumbnailFile(file)
    setThumbnailPreview(URL.createObjectURL(file))
  }

  const handleSubmit = async (status: 'draft' | 'published') => {
    if (!form.title || !form.content) {
      toast.error('Judul dan konten wajib diisi')
      return
    }
    setLoading(true)
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()

      let thumbnail_url = null
      if (thumbnailFile) {
        const ext = thumbnailFile.name.split('.').pop()
        const fileName = `${Date.now()}.${ext}`
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('news-images')
          .upload(fileName, thumbnailFile)
        if (!uploadError && uploadData) {
          const { data: { publicUrl } } = supabase.storage.from('news-images').getPublicUrl(fileName)
          thumbnail_url = publicUrl
        }
      }

      const { error } = await supabase.from('news').insert({
        title: form.title,
        slug: form.slug || slugify(form.title),
        excerpt: form.excerpt,
        content: form.content,
        category_id: form.category_id || null,
        author_id: user?.id,
        status,
        is_featured: form.is_featured,
        tags: form.tags ? form.tags.split(',').map((t) => t.trim()) : [],
        seo_title: form.seo_title || form.title,
        seo_description: form.seo_description || form.excerpt,
        thumbnail_url,
        published_at: status === 'published' ? new Date().toISOString() : null,
        view_count: 0,
      })

      if (error) throw error
      toast.success(status === 'published' ? 'Berita berhasil dipublikasikan!' : 'Draft berhasil disimpan!')
      router.push('/dashboard/berita')
    } catch (err: any) {
      toast.error(err?.message || 'Gagal menyimpan berita')
    } finally {
      setLoading(false)
    }
  }

  const inputClass = "input"
  const labelClass = "label"

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Top bar */}
      <div className="sticky top-0 z-20 bg-white dark:bg-slate-900 border-b border-border px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/dashboard/berita" className="btn-ghost">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-sm font-semibold text-foreground">Tambah Berita Baru</h1>
            <p className="text-xs text-muted-foreground">{form.slug || 'slug-akan-dibuat-otomatis'}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => handleSubmit('draft')} disabled={loading} className="btn-outline text-xs">
            <Save className="w-3.5 h-3.5" /> Simpan Draft
          </button>
          <button onClick={() => handleSubmit('published')} disabled={loading} className="btn-primary text-xs">
            {loading ? (
              <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Eye className="w-3.5 h-3.5" />
            )}
            Publikasikan
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-6">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main */}
          <div className="lg:col-span-2 space-y-5">
            <div className="card p-5">
              <div className="space-y-4">
                <div>
                  <label className={labelClass}>Judul Berita *</label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="Masukkan judul berita yang menarik..."
                    className={`${inputClass} text-lg font-semibold`}
                  />
                </div>
                <div>
                  <label className={labelClass}>Slug URL</label>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">/berita/</span>
                    <input
                      type="text"
                      value={form.slug}
                      onChange={(e) => setForm({ ...form, slug: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Ringkasan / Excerpt</label>
                  <textarea
                    rows={2}
                    value={form.excerpt}
                    onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                    placeholder="Ringkasan singkat berita..."
                    className={`${inputClass} resize-none`}
                  />
                </div>
              </div>
            </div>

            <div className="card p-5">
              <label className={labelClass}>Konten Berita *</label>
              <RichEditor
                content={form.content}
                onChange={(content) => setForm({ ...form, content })}
                placeholder="Tulis konten berita di sini..."
              />
            </div>

            {/* SEO */}
            <div className="card p-5">
              <h3 className="font-semibold text-sm text-foreground mb-4">🔍 SEO Settings</h3>
              <div className="space-y-3">
                <div>
                  <label className={labelClass}>SEO Title</label>
                  <input
                    type="text"
                    value={form.seo_title}
                    onChange={(e) => setForm({ ...form, seo_title: e.target.value })}
                    placeholder="Judul untuk mesin pencari..."
                    className={inputClass}
                  />
                  <p className="text-xs text-muted-foreground mt-1">{form.seo_title.length}/60 karakter</p>
                </div>
                <div>
                  <label className={labelClass}>SEO Description</label>
                  <textarea
                    rows={2}
                    value={form.seo_description}
                    onChange={(e) => setForm({ ...form, seo_description: e.target.value })}
                    placeholder="Deskripsi untuk mesin pencari..."
                    className={`${inputClass} resize-none`}
                  />
                  <p className="text-xs text-muted-foreground mt-1">{form.seo_description.length}/160 karakter</p>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            {/* Thumbnail */}
            <div className="card p-5">
              <label className={labelClass}>Thumbnail</label>
              {thumbnailPreview ? (
                <div className="relative">
                  <img src={thumbnailPreview} alt="Preview" className="w-full h-40 object-cover rounded-xl" />
                  <button
                    onClick={() => { setThumbnailPreview(''); setThumbnailFile(null) }}
                    className="absolute top-2 right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center h-40 rounded-xl border-2 border-dashed border-input hover:border-primary cursor-pointer transition-colors bg-muted/30">
                  <Upload className="w-6 h-6 text-muted-foreground mb-2" />
                  <span className="text-xs text-muted-foreground">Klik untuk upload gambar</span>
                  <input type="file" accept="image/*" onChange={handleThumbnail} className="hidden" />
                </label>
              )}
            </div>

            {/* Settings */}
            <div className="card p-5 space-y-4">
              <div>
                <label className={labelClass}>Kategori</label>
                <select
                  value={form.category_id}
                  onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                  className={inputClass}
                >
                  <option value="">Pilih Kategori</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Tags</label>
                <input
                  type="text"
                  value={form.tags}
                  onChange={(e) => setForm({ ...form, tags: e.target.value })}
                  placeholder="tag1, tag2, tag3"
                  className={inputClass}
                />
                <p className="text-xs text-muted-foreground mt-1">Pisahkan dengan koma</p>
              </div>

              <div className="flex items-center justify-between p-3 bg-muted/30 rounded-xl">
                <span className="text-sm font-medium text-foreground">Berita Unggulan</span>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, is_featured: !form.is_featured })}
                  className={`w-10 h-5 rounded-full transition-colors relative ${form.is_featured ? 'bg-primary' : 'bg-slate-300'}`}
                >
                  <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.is_featured ? 'translate-x-5' : 'translate-x-0.5'}`} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
