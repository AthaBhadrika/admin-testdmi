'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Header from '@/components/layout/Header'
import { createClient } from '@/lib/supabase/client'
import { Upload, Trash2, Plus, X } from 'lucide-react'
import { toast } from 'sonner'

interface GalleryItem { id: string; title: string; media_url: string; media_type: string; created_at: string }

export default function GaleriPage() {
  const [items, setItems] = useState<GalleryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')

  useEffect(() => {
    loadGallery()
  }, [])

  const loadGallery = async () => {
    const supabase = createClient()
    const { data } = await supabase.from('gallery').select('*').order('created_at', { ascending: false })
    setItems(data || [])
    setLoading(false)
  }

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files?.length || !title) { toast.error('Judul wajib diisi'); return }
    setUploading(true)
    const supabase = createClient()
    for (const file of Array.from(files)) {
      const ext = file.name.split('.').pop()
      const fileName = `gallery_${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`
      const isVideo = file.type.startsWith('video/')
      const bucket = 'gallery-images'
      const { data: up, error: upErr } = await supabase.storage.from(bucket).upload(fileName, file)
      if (upErr) { toast.error(`Gagal upload: ${file.name}`); continue }
      const { data: { publicUrl } } = supabase.storage.from(bucket).getPublicUrl(fileName)
      await supabase.from('gallery').insert({
        title,
        description,
        media_url: publicUrl,
        media_type: isVideo ? 'video' : 'photo',
        thumbnail_url: isVideo ? null : publicUrl,
        is_featured: false,
      })
    }
    toast.success('Upload berhasil!')
    setTitle('')
    setDescription('')
    setUploading(false)
    loadGallery()
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Hapus item galeri ini?')) return
    const supabase = createClient()
    await supabase.from('gallery').delete().eq('id', id)
    toast.success('Item galeri dihapus')
    loadGallery()
  }

  return (
    <div>
      <Header title="Galeri" subtitle="Kelola foto dan video" />
      <div className="p-6 space-y-6">
        {/* Upload */}
        <div className="card p-5">
          <h3 className="font-semibold text-foreground mb-4">Upload Media Baru</h3>
          <div className="grid sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="label">Judul *</label>
              <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Judul foto/video" className="input" />
            </div>
            <div>
              <label className="label">Deskripsi</label>
              <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Keterangan..." className="input" />
            </div>
          </div>
          <label className={`flex items-center justify-center gap-3 p-6 border-2 border-dashed rounded-xl cursor-pointer transition-all ${uploading ? 'opacity-50 cursor-not-allowed border-input' : 'border-input hover:border-primary hover:bg-primary-50/30'}`}>
            {uploading ? (
              <><div className="w-5 h-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin" /><span className="text-sm text-muted-foreground">Mengupload...</span></>
            ) : (
              <><Upload className="w-5 h-5 text-muted-foreground" /><span className="text-sm text-muted-foreground">Klik untuk upload foto/video</span></>
            )}
            <input type="file" accept="image/*,video/*" multiple onChange={handleUpload} disabled={uploading} className="hidden" />
          </label>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {[...Array(10)].map((_, i) => <div key={i} className="aspect-square rounded-2xl bg-muted animate-pulse" />)}
          </div>
        ) : items.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {items.map((item) => (
              <div key={item.id} className="relative group rounded-2xl overflow-hidden bg-muted aspect-square">
                <img src={item.media_url} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                <div className="absolute inset-0 bg-dark/0 group-hover:bg-dark/60 transition-all duration-200 flex items-start justify-end p-2">
                  <button onClick={() => handleDelete(item.id)} className="opacity-0 group-hover:opacity-100 w-7 h-7 bg-red-500 text-white rounded-lg flex items-center justify-center transition-opacity">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="absolute bottom-0 inset-x-0 p-2 bg-gradient-to-t from-dark/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                  <p className="text-white text-xs font-medium truncate">{item.title}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 text-muted-foreground">
            <p className="text-4xl mb-3">🖼️</p>
            <p>Belum ada media di galeri</p>
          </div>
        )}
      </div>
    </div>
  )
}
