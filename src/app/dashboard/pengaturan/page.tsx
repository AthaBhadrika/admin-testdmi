'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Save, Globe, Phone, Mail, MapPin, Facebook, Instagram, Youtube, Twitter, ArrowLeft, RefreshCw, CheckCircle } from 'lucide-react'
import { toast } from 'sonner'

interface Settings {
  id?: string
  site_name: string
  site_description: string
  contact_email: string
  contact_phone: string
  contact_whatsapp: string
  contact_address: string
  social_facebook: string
  social_instagram: string
  social_youtube: string
  social_twitter: string
  footer_text: string
  updated_at?: string
}

const defaultSettings: Settings = {
  site_name: 'DMI Kota Mataram',
  site_description: 'Portal Resmi Dewan Masjid Indonesia Kota Mataram',
  contact_email: 'info@dmikotamataram.org',
  contact_phone: '(0370) 000-000',
  contact_whatsapp: '',
  contact_address: 'Jl. Pejanggik, Mataram, NTB',
  social_facebook: '',
  social_instagram: '',
  social_youtube: '',
  social_twitter: '',
  footer_text: 'Dibuat dengan ❤️ untuk DMI Kota Mataram',
}

// Tabel yang digunakan: settings (KONSISTEN di seluruh project)
const TABLE_NAME = 'settings'

export default function PengaturanPage() {
  const [form, setForm] = useState<Settings>(defaultSettings)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  const fetchSettings = useCallback(async () => {
    try {
      const supabase = createClient()
      const { data, error } = await supabase
        .from(TABLE_NAME)
        .select('*')
        .limit(1)
        .single()

      if (data && !error) {
        setForm({
          ...defaultSettings,
          ...data,
          social_facebook: data.social_facebook || '',
          social_instagram: data.social_instagram || '',
          social_youtube: data.social_youtube || '',
          social_twitter: data.social_twitter || '',
          contact_whatsapp: data.contact_whatsapp || '',
        })
      }
      setLastUpdated(new Date())
    } catch {
      // gunakan default
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchSettings()
  }, [fetchSettings])

  // Realtime listener - dengarkan tabel settings
  useEffect(() => {
    const supabase = createClient()
    const channel = supabase
      .channel('settings-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: TABLE_NAME }, () => {
        fetchSettings()
      })
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [fetchSettings])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.site_name || !form.contact_email) {
      toast.error('Nama website dan email wajib diisi')
      return
    }
    setSaving(true)
    setSaved(false)
    try {
      const supabase = createClient()
      const payload = {
        site_name: form.site_name,
        site_description: form.site_description,
        contact_email: form.contact_email,
        contact_phone: form.contact_phone,
        contact_whatsapp: form.contact_whatsapp,
        contact_address: form.contact_address,
        social_facebook: form.social_facebook,
        social_instagram: form.social_instagram,
        social_youtube: form.social_youtube,
        social_twitter: form.social_twitter,
        footer_text: form.footer_text,
        updated_at: new Date().toISOString(),
      }

      if (form.id) {
        // Update existing record
        const { error: updateErr } = await supabase
          .from(TABLE_NAME)
          .update(payload)
          .eq('id', form.id)

        if (updateErr) throw updateErr
      } else {
        // Insert new record (tabel kosong)
        const { data: inserted, error: insertErr } = await supabase
          .from(TABLE_NAME)
          .insert([payload])
          .select()
          .single()

        if (insertErr) throw insertErr
        if (inserted) setForm((prev) => ({ ...prev, id: inserted.id }))
      }

      setSaved(true)
      toast.success('✅ Pengaturan berhasil disimpan! Website otomatis terupdate.')
      setTimeout(() => setSaved(false), 3000)
      fetchSettings()
    } catch (err: any) {
      toast.error(err?.message || 'Gagal menyimpan pengaturan')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-10 h-10 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">Memuat pengaturan...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Sticky Header */}
      <div className="sticky top-0 z-20 bg-white dark:bg-slate-900 border-b border-border px-6 py-4 shadow-sm">
        <div className="flex items-center justify-between max-w-4xl mx-auto">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="text-sm font-bold text-foreground">Pengaturan Website</h1>
              <p className="text-xs text-muted-foreground">
                Kelola informasi dan kontak DMI Kota Mataram
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {lastUpdated && (
              <span className="text-xs text-muted-foreground hidden sm:block" suppressHydrationWarning>
                Diperbarui: {lastUpdated.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
              </span>
            )}
            <button
              type="button"
              onClick={() => { setLoading(true); fetchSettings() }}
              className="p-2 rounded-xl border border-border text-muted-foreground hover:text-primary hover:border-primary transition-colors"
              title="Refresh data"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="max-w-4xl mx-auto p-6 space-y-6">
        {/* Informasi Umum */}
        <div className="card p-6">
          <h2 className="font-semibold text-foreground mb-5 flex items-center gap-2">
            <Globe className="w-4 h-4 text-primary" />
            Informasi Umum
          </h2>
          <div className="space-y-4">
            <div>
              <label className="label">Nama Website *</label>
              <input
                type="text"
                required
                value={form.site_name}
                onChange={(e) => setForm({ ...form, site_name: e.target.value })}
                placeholder="DMI Kota Mataram"
                className="input"
              />
            </div>
            <div>
              <label className="label">Deskripsi Website</label>
              <textarea
                rows={2}
                value={form.site_description}
                onChange={(e) => setForm({ ...form, site_description: e.target.value })}
                placeholder="Deskripsi singkat website..."
                className="input resize-none"
              />
            </div>
            <div>
              <label className="label">Teks Footer</label>
              <input
                type="text"
                value={form.footer_text}
                onChange={(e) => setForm({ ...form, footer_text: e.target.value })}
                placeholder="Dibuat dengan ❤️ untuk DMI Kota Mataram"
                className="input"
              />
            </div>
          </div>
        </div>

        {/* Informasi Kontak */}
        <div className="card p-6">
          <h2 className="font-semibold text-foreground mb-5 flex items-center gap-2">
            <Phone className="w-4 h-4 text-primary" />
            Informasi Kontak
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" /> Email *
              </label>
              <input
                type="email"
                required
                value={form.contact_email}
                onChange={(e) => setForm({ ...form, contact_email: e.target.value })}
                placeholder="info@dmikotamataram.org"
                className="input"
              />
            </div>
            <div>
              <label className="label flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5" /> Telepon
              </label>
              <input
                type="tel"
                value={form.contact_phone}
                onChange={(e) => setForm({ ...form, contact_phone: e.target.value })}
                placeholder="(0370) 000-000"
                className="input"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label">WhatsApp (opsional)</label>
              <input
                type="text"
                value={form.contact_whatsapp}
                onChange={(e) => setForm({ ...form, contact_whatsapp: e.target.value })}
                placeholder="+62 8xx-xxxx-xxxx"
                className="input"
              />
            </div>
          </div>
          <div className="mt-4">
            <label className="label flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" /> Alamat
            </label>
            <textarea
              rows={2}
              value={form.contact_address}
              onChange={(e) => setForm({ ...form, contact_address: e.target.value })}
              placeholder="Jl. Pejanggik, Mataram, NTB"
              className="input resize-none"
            />
          </div>
        </div>

        {/* Media Sosial */}
        <div className="card p-6">
          <h2 className="font-semibold text-foreground mb-5">📱 Media Sosial</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label flex items-center gap-1.5">
                <Facebook className="w-3.5 h-3.5 text-blue-600" /> Facebook
              </label>
              <input
                type="url"
                value={form.social_facebook}
                onChange={(e) => setForm({ ...form, social_facebook: e.target.value })}
                placeholder="https://facebook.com/dmikotamataram"
                className="input"
              />
            </div>
            <div>
              <label className="label flex items-center gap-1.5">
                <Instagram className="w-3.5 h-3.5 text-pink-600" /> Instagram
              </label>
              <input
                type="url"
                value={form.social_instagram}
                onChange={(e) => setForm({ ...form, social_instagram: e.target.value })}
                placeholder="https://instagram.com/dmikotamataram"
                className="input"
              />
            </div>
            <div>
              <label className="label flex items-center gap-1.5">
                <Youtube className="w-3.5 h-3.5 text-red-600" /> YouTube
              </label>
              <input
                type="url"
                value={form.social_youtube}
                onChange={(e) => setForm({ ...form, social_youtube: e.target.value })}
                placeholder="https://youtube.com/@dmikotamataram"
                className="input"
              />
            </div>
            <div>
              <label className="label flex items-center gap-1.5">
                <Twitter className="w-3.5 h-3.5 text-blue-400" /> Twitter/X
              </label>
              <input
                type="url"
                value={form.social_twitter}
                onChange={(e) => setForm({ ...form, social_twitter: e.target.value })}
                placeholder="https://twitter.com/dmikotamataram"
                className="input"
              />
            </div>
          </div>
        </div>

        {/* Preview */}
        <div className="card p-6 bg-gradient-to-br from-slate-900 to-slate-800 text-white border-0">
          <h2 className="font-semibold mb-4 flex items-center gap-2">
            👁️ Preview (langsung tampil di website)
          </h2>
          <div className="space-y-3 text-sm">
            <div>
              <p className="text-slate-400 text-xs">Nama Website:</p>
              <p className="font-bold text-white">{form.site_name}</p>
            </div>
            <div>
              <p className="text-slate-400 text-xs">Kontak:</p>
              <div className="space-y-1 text-slate-200">
                <p>📧 {form.contact_email}</p>
                <p>📞 {form.contact_phone}</p>
                {form.contact_whatsapp && <p>💬 {form.contact_whatsapp}</p>}
                <p>📍 {form.contact_address}</p>
              </div>
            </div>
            {(form.social_facebook || form.social_instagram || form.social_youtube || form.social_twitter) && (
              <div>
                <p className="text-slate-400 text-xs mb-1">Sosial Media aktif:</p>
                <div className="flex gap-2 flex-wrap text-xs">
                  {form.social_facebook && <span className="px-2 py-1 bg-blue-600/30 rounded text-blue-300">Facebook ✓</span>}
                  {form.social_instagram && <span className="px-2 py-1 bg-pink-600/30 rounded text-pink-300">Instagram ✓</span>}
                  {form.social_youtube && <span className="px-2 py-1 bg-red-600/30 rounded text-red-300">YouTube ✓</span>}
                  {form.social_twitter && <span className="px-2 py-1 bg-blue-400/30 rounded text-blue-200">Twitter ✓</span>}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className={`btn-primary py-3 px-8 flex items-center gap-2 ${saved ? 'bg-green-600 hover:bg-green-700' : ''}`}
          >
            {saving ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : saved ? (
              <CheckCircle className="w-4 h-4" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {saving ? 'Menyimpan...' : saved ? 'Tersimpan!' : 'Simpan Pengaturan'}
          </button>
          <Link href="/dashboard" className="btn-outline py-3 px-8">
            Batal
          </Link>
        </div>

        {/* Info Realtime */}
        <div className="card p-5 bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
          <h4 className="font-semibold text-green-800 dark:text-green-300 text-sm mb-2">
            ✅ Realtime Sync Aktif
          </h4>
          <ul className="text-xs text-green-700 dark:text-green-400 space-y-1">
            <li>• Setiap perubahan langsung terkoneksi ke website publik</li>
            <li>• Email, Telepon, WhatsApp muncul di halaman Kontak & Footer</li>
            <li>• Social media links tampil di Footer dan Navbar website</li>
            <li>• Tabel database: <code className="bg-green-100 dark:bg-green-900 px-1 rounded">settings</code></li>
          </ul>
        </div>
      </form>
    </div>
  )
}
