'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import {
  Plus, Trash2, Save, Edit, X, Upload, GripVertical,
  Users, RefreshCw, ChevronUp, ChevronDown, ArrowLeft
} from 'lucide-react'
import { toast } from 'sonner'
import Image from 'next/image'
import Link from 'next/link'

interface OrgMember {
  id: string
  name: string
  position: string
  level: number
  parent_id: string | null
  photo_url: string | null
  phone: string | null
  email: string | null
  order_index: number
}

const levelLabels = ['Level 0 - Ketua Utama', 'Level 1 - Wakil/Sekretaris', 'Level 2 - Ketua Bidang', 'Level 3 - Anggota']
const levelColors = ['bg-primary text-white', 'bg-primary-700 text-white', 'bg-slate-700 text-white', 'bg-slate-500 text-white']

const defaultMembers: OrgMember[] = [
  { id: '1', name: 'H. Ahmad Fauzi, S.Ag', position: 'Ketua Umum', level: 0, parent_id: null, photo_url: null, phone: null, email: null, order_index: 0 },
  { id: '2', name: 'H. Muhammad Yusuf', position: 'Wakil Ketua I', level: 1, parent_id: '1', photo_url: null, phone: null, email: null, order_index: 1 },
  { id: '3', name: 'Drs. H. Ibrahim', position: 'Wakil Ketua II', level: 1, parent_id: '1', photo_url: null, phone: null, email: null, order_index: 2 },
  { id: '4', name: 'H. Abdul Karim, M.Pd', position: 'Sekretaris Umum', level: 1, parent_id: '1', photo_url: null, phone: null, email: null, order_index: 3 },
  { id: '5', name: 'Hj. Siti Rahmah', position: 'Bendahara Umum', level: 1, parent_id: '1', photo_url: null, phone: null, email: null, order_index: 4 },
]

export default function StrukturOrganisasiAdminPage() {
  const [members, setMembers] = useState<OrgMember[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [dragIndex, setDragIndex] = useState<number | null>(null)
  const [form, setForm] = useState({
    name: '', position: '', level: 0, parent_id: '', phone: '', email: '',
  })
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState('')

  const loadMembers = async () => {
    try {
      const supabase = createClient()
      const { data } = await supabase.from('org_structure').select('*').order('order_index')
      if (data && data.length > 0) setMembers(data)
      else setMembers(defaultMembers)
    } catch {
      setMembers(defaultMembers)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadMembers() }, [])

  // Realtime
  useEffect(() => {
    const supabase = createClient()
    const channel = supabase
      .channel('org-admin-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'org_structure' }, () => loadMembers())
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.position) { toast.error('Nama dan jabatan wajib diisi'); return }
    setSaving(true)
    try {
      const supabase = createClient()
      let photo_url = null

      if (photoFile) {
        const ext = photoFile.name.split('.').pop()
        const fileName = `org_${Date.now()}.${ext}`
        const { data: up } = await supabase.storage.from('website-assets').upload(fileName, photoFile)
        if (up) {
          const { data: { publicUrl } } = supabase.storage.from('website-assets').getPublicUrl(fileName)
          photo_url = publicUrl
        }
      }

      const payload = {
        name: form.name,
        position: form.position,
        level: form.level,
        parent_id: form.parent_id || null,
        phone: form.phone || null,
        email: form.email || null,
        order_index: members.length,
        ...(photo_url ? { photo_url } : {}),
      }

      if (editId) {
        const { error } = await supabase.from('org_structure').update(payload).eq('id', editId)
        if (error) throw error
        toast.success('Data berhasil diperbarui!')
      } else {
        const { error } = await supabase.from('org_structure').insert(payload)
        if (error) throw error
        toast.success('Anggota berhasil ditambahkan!')
      }

      resetForm()
      loadMembers()
    } catch (err: any) {
      toast.error(err?.message || 'Gagal menyimpan. Cek koneksi database.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Hapus anggota ini?')) return
    const supabase = createClient()
    const { error } = await supabase.from('org_structure').delete().eq('id', id)
    if (error) toast.error('Gagal menghapus')
    else { toast.success('Dihapus'); loadMembers() }
  }

  const handleEdit = (member: OrgMember) => {
    setEditId(member.id)
    setForm({
      name: member.name,
      position: member.position,
      level: member.level,
      parent_id: member.parent_id || '',
      phone: member.phone || '',
      email: member.email || '',
    })
    if (member.photo_url) setPhotoPreview(member.photo_url)
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const resetForm = () => {
    setShowForm(false)
    setEditId(null)
    setForm({ name: '', position: '', level: 0, parent_id: '', phone: '', email: '' })
    setPhotoFile(null)
    setPhotoPreview('')
  }

  const moveItem = async (index: number, direction: 'up' | 'down') => {
    const newMembers = [...members]
    const swapIndex = direction === 'up' ? index - 1 : index + 1
    if (swapIndex < 0 || swapIndex >= newMembers.length) return
    ;[newMembers[index], newMembers[swapIndex]] = [newMembers[swapIndex], newMembers[index]]
    const updated = newMembers.map((m, i) => ({ ...m, order_index: i }))
    setMembers(updated)
    try {
      const supabase = createClient()
      for (const m of updated) {
        await supabase.from('org_structure').update({ order_index: m.order_index }).eq('id', m.id)
      }
      toast.success('Urutan diperbarui')
    } catch {
      toast.error('Gagal update urutan')
    }
  }

  const initDefaultData = async () => {
    setSaving(true)
    try {
      const supabase = createClient()
      for (const m of defaultMembers) {
        await supabase.from('org_structure').upsert(m)
      }
      toast.success('Data default berhasil diinisialisasi!')
      loadMembers()
    } catch {
      toast.error('Gagal inisialisasi data')
    } finally {
      setSaving(false)
    }
  }

  const groupByLevel = (members: OrgMember[]) => {
    const groups: Record<number, OrgMember[]> = {}
    members.forEach(m => {
      if (!groups[m.level]) groups[m.level] = []
      groups[m.level].push(m)
    })
    return groups
  }

  const groups = groupByLevel(members)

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
              <h1 className="text-sm font-bold text-foreground flex items-center gap-2">
                <Users className="w-4 h-4 text-primary" />
                Struktur Organisasi
              </h1>
              <p className="text-xs text-muted-foreground">Kelola bagan organisasi DMI Kota Mataram</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => { setLoading(true); loadMembers() }} className="btn-ghost p-2">
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button onClick={initDefaultData} disabled={saving} className="btn-outline text-xs hidden sm:flex">
              Inisialisasi Data Default
            </button>
            <button onClick={() => setShowForm(true)} className="btn-primary text-xs">
              <Plus className="w-4 h-4" /> Tambah Anggota
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto p-6 space-y-6">
        {/* Form */}
        {showForm && (
          <div className="card p-6 border-2 border-primary/20 bg-primary-50/30 dark:bg-primary-900/10">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-semibold text-foreground">
                {editId ? '✏️ Edit Anggota' : '➕ Tambah Anggota Baru'}
              </h3>
              <button onClick={resetForm} className="btn-ghost p-1.5"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSave}>
              <div className="grid sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="label">Nama Lengkap *</label>
                  <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="H. Ahmad Fauzi, S.Ag" className="input" />
                </div>
                <div>
                  <label className="label">Jabatan *</label>
                  <input type="text" required value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} placeholder="Ketua Umum" className="input" />
                </div>
                <div>
                  <label className="label">Level Jabatan</label>
                  <select value={form.level} onChange={(e) => setForm({ ...form, level: parseInt(e.target.value) })} className="input">
                    {levelLabels.map((l, i) => <option key={i} value={i}>{l}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Atasan (Parent)</label>
                  <select value={form.parent_id} onChange={(e) => setForm({ ...form, parent_id: e.target.value })} className="input">
                    <option value="">— Tidak ada (Top Level) —</option>
                    {members.filter(m => m.id !== editId).map((m) => (
                      <option key={m.id} value={m.id}>{m.name} ({m.position})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">No. Telepon</label>
                  <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+62 8xx" className="input" />
                </div>
                <div>
                  <label className="label">Email</label>
                  <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="email@domain.com" className="input" />
                </div>
              </div>

              {/* Photo */}
              <div className="mb-4">
                <label className="label">Foto (opsional)</label>
                {photoPreview ? (
                  <div className="relative inline-block">
                    <Image src={photoPreview} alt="Preview" width={80} height={80} className="w-20 h-20 rounded-xl object-cover border border-border" />
                    <button type="button" onClick={() => { setPhotoPreview(''); setPhotoFile(null) }} className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-xs">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <label className="flex items-center gap-3 px-4 py-3 border-2 border-dashed border-input rounded-xl cursor-pointer hover:border-primary transition-colors w-fit bg-background">
                    <Upload className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">Upload foto</span>
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                      const f = e.target.files?.[0]
                      if (f) { setPhotoFile(f); setPhotoPreview(URL.createObjectURL(f)) }
                    }} />
                  </label>
                )}
              </div>

              <div className="flex gap-3">
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
                  {editId ? 'Perbarui' : 'Simpan'}
                </button>
                <button type="button" onClick={resetForm} className="btn-outline">Batal</button>
              </div>
            </form>
          </div>
        )}

        {/* Members grouped by level */}
        {loading ? (
          <div className="card p-12 flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
          </div>
        ) : (
          Object.entries(groups).sort(([a], [b]) => parseInt(a) - parseInt(b)).map(([level, levelMembers]) => (
            <div key={level} className="card overflow-hidden">
              <div className={`px-5 py-3 flex items-center gap-3 ${levelColors[parseInt(level)] || 'bg-slate-500 text-white'}`}>
                <span className="font-semibold text-sm">{levelLabels[parseInt(level)] || `Level ${level}`}</span>
                <span className="ml-auto text-xs opacity-80">{levelMembers.length} orang</span>
              </div>
              <div className="divide-y divide-border">
                {levelMembers.sort((a, b) => a.order_index - b.order_index).map((member, idx) => (
                  <div key={member.id} className="flex items-center gap-4 px-5 py-4 hover:bg-muted/30 transition-colors group">
                    {/* Photo */}
                    <div className="w-10 h-10 rounded-xl overflow-hidden bg-primary-100 flex-shrink-0">
                      {member.photo_url ? (
                        <Image src={member.photo_url} alt={member.name} width={40} height={40} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-primary font-bold text-sm">
                          {member.name.charAt(0)}
                        </div>
                      )}
                    </div>
                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-foreground text-sm truncate">{member.name}</p>
                      <p className="text-xs text-muted-foreground">{member.position}</p>
                      {member.parent_id && (
                        <p className="text-xs text-primary mt-0.5">
                          Atasan: {members.find(m => m.id === member.parent_id)?.name || '—'}
                        </p>
                      )}
                    </div>
                    {/* Order controls */}
                    <div className="flex flex-col gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => moveItem(members.indexOf(member), 'up')} className="p-1 rounded hover:bg-muted transition-colors" title="Naik">
                        <ChevronUp className="w-3 h-3 text-muted-foreground" />
                      </button>
                      <button onClick={() => moveItem(members.indexOf(member), 'down')} className="p-1 rounded hover:bg-muted transition-colors" title="Turun">
                        <ChevronDown className="w-3 h-3 text-muted-foreground" />
                      </button>
                    </div>
                    {/* Actions */}
                    <div className="flex items-center gap-1">
                      <button onClick={() => handleEdit(member)} className="p-1.5 text-muted-foreground hover:text-primary transition-colors rounded-lg hover:bg-muted">
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => handleDelete(member.id)} className="p-1.5 text-muted-foreground hover:text-red-600 transition-colors rounded-lg hover:bg-red-50">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}

        {members.length === 0 && !loading && (
          <div className="card p-12 text-center">
            <Users className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-30" />
            <p className="text-muted-foreground mb-4">Belum ada data struktur organisasi</p>
            <button onClick={initDefaultData} className="btn-primary">
              <Plus className="w-4 h-4" /> Inisialisasi Data Default
            </button>
          </div>
        )}

        {/* Info */}
        <div className="card p-5 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
          <h4 className="font-semibold text-blue-800 dark:text-blue-300 text-sm mb-2">ℹ️ Panduan Penggunaan</h4>
          <ul className="text-xs text-blue-700 dark:text-blue-400 space-y-1">
            <li>• Pastikan tabel <code>org_structure</code> sudah dibuat di Supabase (jalankan SQL yang disediakan)</li>
            <li>• Level 0 = Ketua Utama, Level 1 = Wakil/Sekretaris, Level 2 = Ketua Bidang, dst</li>
            <li>• Pilih "Atasan" untuk membuat hierarki bagan organisasi</li>
            <li>• Gunakan tombol ▲▼ untuk mengatur urutan tampilan</li>
            <li>• Perubahan akan langsung tampil di website publik secara realtime</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
