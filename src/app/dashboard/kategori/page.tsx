'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Header from '@/components/layout/Header'
import { createClient } from '@/lib/supabase/client'
import { Plus, Edit, Trash2, Save, X } from 'lucide-react'
import { slugify, formatDate } from '@/lib/utils'
import { toast } from 'sonner'

interface Category { id: string; name: string; slug: string; color: string | null; created_at: string }

export default function KategoriPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', color: '#16A34A' })

  const loadCategories = async () => {
    const supabase = createClient()
    const { data } = await supabase.from('categories').select('*').order('name')
    setCategories(data || [])
    setLoading(false)
  }

  useEffect(() => { loadCategories() }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name) { toast.error('Nama kategori wajib diisi'); return }
    setSaving(true)
    const supabase = createClient()
    if (editId) {
      const { error } = await supabase.from('categories').update({ name: form.name, color: form.color }).eq('id', editId)
      if (error) toast.error('Gagal mengupdate')
      else { toast.success('Kategori diperbarui'); setEditId(null) }
    } else {
      const { error } = await supabase.from('categories').insert({ name: form.name, slug: slugify(form.name), color: form.color })
      if (error) toast.error('Gagal menyimpan')
      else toast.success('Kategori ditambahkan')
    }
    setForm({ name: '', color: '#16A34A' })
    setShowForm(false)
    setSaving(false)
    loadCategories()
  }

  const handleEdit = (cat: Category) => {
    setEditId(cat.id)
    setForm({ name: cat.name, color: cat.color || '#16A34A' })
    setShowForm(true)
  }

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Hapus kategori "${name}"?`)) return
    const supabase = createClient()
    const { error } = await supabase.from('categories').delete().eq('id', id)
    if (error) toast.error('Gagal menghapus')
    else { toast.success('Kategori dihapus'); loadCategories() }
  }

  return (
    <div>
      <Header title="Kategori" subtitle="Kelola kategori berita" />
      <div className="p-6 max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-muted-foreground">{categories.length} kategori</p>
          <button onClick={() => { setShowForm(true); setEditId(null); setForm({ name: '', color: '#16A34A' }) }} className="btn-primary">
            <Plus className="w-4 h-4" /> Tambah Kategori
          </button>
        </div>

        {showForm && (
          <div className="card p-5 mb-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-foreground">{editId ? 'Edit Kategori' : 'Tambah Kategori Baru'}</h3>
              <button onClick={() => { setShowForm(false); setEditId(null) }} className="btn-ghost p-1"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSave} className="flex gap-3">
              <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nama kategori" className="input flex-1" />
              <input type="color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} className="w-12 h-10 rounded-xl border border-input cursor-pointer" />
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
              </button>
            </form>
          </div>
        )}

        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Nama</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden md:table-cell">Slug</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden lg:table-cell">Dibuat</th>
                <th className="text-right px-4 py-3 font-medium text-muted-foreground">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">Memuat...</td></tr>
              ) : categories.length > 0 ? categories.map((cat) => (
                <tr key={cat.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: cat.color || '#16A34A' }} />
                      <span className="font-medium text-foreground">{cat.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell text-xs text-muted-foreground font-mono">{cat.slug}</td>
                  <td className="px-4 py-3 hidden lg:table-cell text-xs text-muted-foreground">{formatDate(cat.created_at)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 justify-end">
                      <button onClick={() => handleEdit(cat)} className="p-1.5 text-muted-foreground hover:text-primary transition-colors rounded-lg hover:bg-muted"><Edit className="w-3.5 h-3.5" /></button>
                      <button onClick={() => handleDelete(cat.id, cat.name)} className="p-1.5 text-muted-foreground hover:text-red-600 transition-colors rounded-lg hover:bg-red-50"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan={4} className="px-4 py-12 text-center text-muted-foreground">Belum ada kategori</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
