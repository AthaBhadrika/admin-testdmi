'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Mail, Phone, Calendar, Eye, EyeOff, Trash2, RefreshCw, MessageSquare, Search, CheckCheck } from 'lucide-react'
import { toast } from 'sonner'

interface Contact {
  id: string
  name: string
  email: string
  phone: string | null
  subject: string
  message: string
  is_read: boolean
  created_at: string
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  if (mins < 60) return `${mins} menit lalu`
  if (hours < 24) return `${hours} jam lalu`
  return `${days} hari lalu`
}

export default function PesanPage() {
  const [contacts, setContacts] = useState<Contact[]>([])
  const [filtered, setFiltered] = useState<Contact[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<Contact | null>(null)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all')
  const [unreadCount, setUnreadCount] = useState(0)

  const fetchContacts = useCallback(async () => {
    const supabase = createClient()
    const { data } = await supabase
      .from('contacts')
      .select('*')
      .order('created_at', { ascending: false })
    const list = (data as Contact[]) || []
    setContacts(list)
    setUnreadCount(list.filter(c => !c.is_read).length)
    setLoading(false)
  }, [])

  useEffect(() => { fetchContacts() }, [fetchContacts])

  // Realtime - notif pesan baru
  useEffect(() => {
    const supabase = createClient()
    const channel = supabase
      .channel('contacts-realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'contacts' }, (payload) => {
        toast.success(`📬 Pesan baru dari ${(payload.new as Contact).name}!`)
        fetchContacts()
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'contacts' }, () => {
        fetchContacts()
      })
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [fetchContacts])

  // Filter + search
  useEffect(() => {
    let list = contacts
    if (filter === 'unread') list = list.filter(c => !c.is_read)
    if (filter === 'read') list = list.filter(c => c.is_read)
    if (search) {
      const q = search.toLowerCase()
      list = list.filter(c =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.subject.toLowerCase().includes(q)
      )
    }
    setFiltered(list)
  }, [contacts, filter, search])

  const markRead = async (id: string, isRead: boolean) => {
    const supabase = createClient()
    await supabase.from('contacts').update({ is_read: isRead }).eq('id', id)
    fetchContacts()
    if (selected?.id === id) setSelected(prev => prev ? { ...prev, is_read: isRead } : null)
  }

  const markAllRead = async () => {
    const supabase = createClient()
    await supabase.from('contacts').update({ is_read: true }).eq('is_read', false)
    toast.success('Semua pesan ditandai sudah dibaca')
    fetchContacts()
  }

  const deleteContact = async (id: string) => {
    if (!confirm('Hapus pesan ini?')) return
    const supabase = createClient()
    await supabase.from('contacts').delete().eq('id', id)
    if (selected?.id === id) setSelected(null)
    toast.success('Pesan dihapus')
    fetchContacts()
  }

  const openMessage = async (contact: Contact) => {
    setSelected(contact)
    if (!contact.is_read) markRead(contact.id, true)
  }

  return (
    <div className="flex flex-col h-screen bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-white dark:bg-slate-900 border-b border-border px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
              <MessageSquare className="w-4 h-4 text-primary" />
            </div>
            <div>
              <h1 className="font-bold text-sm text-foreground">Pesan Masuk</h1>
              <p className="text-xs text-muted-foreground">
                {unreadCount > 0 ? <span className="text-primary font-semibold">{unreadCount} belum dibaca</span> : 'Semua sudah dibaca'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                onClick={markAllRead}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-primary border border-primary/30 rounded-xl hover:bg-primary/5 transition-colors"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Tandai Semua Dibaca
              </button>
            )}
            <button onClick={() => { setLoading(true); fetchContacts() }} className="p-2 rounded-xl border border-border text-muted-foreground hover:text-primary hover:border-primary transition-colors">
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* List Panel */}
        <div className={`${selected ? 'hidden lg:flex' : 'flex'} flex-col w-full lg:w-96 border-r border-border bg-white dark:bg-slate-900`}>
          {/* Search & Filter */}
          <div className="p-4 border-b border-border space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="search"
                placeholder="Cari pesan..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 text-sm rounded-xl border border-border bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              />
            </div>
            <div className="flex gap-2">
              {(['all', 'unread', 'read'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-colors ${filter === f ? 'bg-primary text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'}`}
                >
                  {f === 'all' ? 'Semua' : f === 'unread' ? `Belum Dibaca${unreadCount > 0 ? ` (${unreadCount})` : ''}` : 'Sudah Dibaca'}
                </button>
              ))}
            </div>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto divide-y divide-border">
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="p-4 animate-pulse">
                  <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4 mb-2" />
                  <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded w-1/2 mb-2" />
                  <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded w-full" />
                </div>
              ))
            ) : filtered.length === 0 ? (
              <div className="p-8 text-center">
                <MessageSquare className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <p className="text-sm text-slate-500">Tidak ada pesan</p>
              </div>
            ) : (
              filtered.map(contact => (
                <button
                  key={contact.id}
                  onClick={() => openMessage(contact)}
                  className={`w-full text-left p-4 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors ${selected?.id === contact.id ? 'bg-primary/5 border-l-4 border-primary' : ''}`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-9 h-9 rounded-xl flex-shrink-0 flex items-center justify-center text-sm font-bold ${!contact.is_read ? 'bg-primary text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-500'}`}>
                      {contact.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <p className={`text-sm truncate ${!contact.is_read ? 'font-bold text-foreground' : 'font-medium text-slate-600 dark:text-slate-300'}`}>
                          {contact.name}
                        </p>
                        <span className="text-xs text-slate-400 flex-shrink-0 ml-2">{timeAgo(contact.created_at)}</span>
                      </div>
                      <p className={`text-xs truncate mb-1 ${!contact.is_read ? 'text-primary font-semibold' : 'text-slate-500'}`}>
                        {contact.subject}
                      </p>
                      <p className="text-xs text-slate-400 truncate">{contact.message}</p>
                    </div>
                  </div>
                  {!contact.is_read && (
                    <div className="flex justify-end mt-2">
                      <span className="w-2 h-2 rounded-full bg-primary inline-block" />
                    </div>
                  )}
                </button>
              ))
            )}
          </div>
        </div>

        {/* Detail Panel */}
        <div className={`${selected ? 'flex' : 'hidden lg:flex'} flex-1 flex-col bg-slate-50 dark:bg-slate-950`}>
          {selected ? (
            <>
              {/* Detail Header */}
              <div className="bg-white dark:bg-slate-900 border-b border-border px-6 py-4">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setSelected(null)}
                    className="lg:hidden p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                  >
                    ←
                  </button>
                  <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-base font-bold text-primary">
                    {selected.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <h2 className="font-bold text-foreground">{selected.name}</h2>
                    <p className="text-xs text-muted-foreground">{selected.email}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => markRead(selected.id, !selected.is_read)}
                      title={selected.is_read ? 'Tandai belum dibaca' : 'Tandai sudah dibaca'}
                      className="p-2 rounded-xl border border-border text-muted-foreground hover:text-primary hover:border-primary transition-colors"
                    >
                      {selected.is_read ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                    <a
                      href={`mailto:${selected.email}?subject=Re: ${encodeURIComponent(selected.subject)}`}
                      className="flex items-center gap-1.5 px-4 py-2 bg-primary text-white text-xs font-bold rounded-xl hover:bg-primary/90 transition-colors"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      Balas Email
                    </a>
                    <button
                      onClick={() => deleteContact(selected.id)}
                      className="p-2 rounded-xl border border-red-200 text-red-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Message Detail */}
              <div className="flex-1 overflow-y-auto p-6">
                <div className="max-w-2xl mx-auto space-y-4">
                  {/* Meta Info */}
                  <div className="bg-white dark:bg-slate-900 rounded-2xl border border-border p-5 space-y-3">
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div className="flex items-center gap-2.5 text-sm">
                        <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center">
                          <Mail className="w-3.5 h-3.5 text-blue-500" />
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Email</p>
                          <a href={`mailto:${selected.email}`} className="font-medium text-primary hover:underline text-xs">{selected.email}</a>
                        </div>
                      </div>
                      {selected.phone && (
                        <div className="flex items-center gap-2.5 text-sm">
                          <div className="w-8 h-8 rounded-xl bg-green-50 dark:bg-green-900/30 flex items-center justify-center">
                            <Phone className="w-3.5 h-3.5 text-green-500" />
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Telepon</p>
                            <a href={`tel:${selected.phone}`} className="font-medium text-xs">{selected.phone}</a>
                          </div>
                        </div>
                      )}
                      <div className="flex items-center gap-2.5 text-sm">
                        <div className="w-8 h-8 rounded-xl bg-purple-50 dark:bg-purple-900/30 flex items-center justify-center">
                          <Calendar className="w-3.5 h-3.5 text-purple-500" />
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Dikirim</p>
                          <p className="font-medium text-xs">{new Date(selected.created_at).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Subject */}
                  <div className="bg-white dark:bg-slate-900 rounded-2xl border border-border p-5">
                    <p className="text-xs text-muted-foreground mb-1 font-medium uppercase tracking-wide">Subjek</p>
                    <p className="font-bold text-foreground text-lg">{selected.subject}</p>
                  </div>

                  {/* Message */}
                  <div className="bg-white dark:bg-slate-900 rounded-2xl border border-border p-5">
                    <p className="text-xs text-muted-foreground mb-3 font-medium uppercase tracking-wide">Isi Pesan</p>
                    <p className="text-foreground text-sm leading-relaxed whitespace-pre-wrap">{selected.message}</p>
                  </div>

                  {/* Quick Reply */}
                  <a
                    href={`mailto:${selected.email}?subject=Re: ${encodeURIComponent(selected.subject)}&body=Assalamu'alaikum ${encodeURIComponent(selected.name)},%0A%0ATerima kasih telah menghubungi DMI Kota Mataram.%0A%0A`}
                    className="flex items-center justify-center gap-2 w-full py-3.5 bg-primary text-white rounded-2xl font-bold text-sm hover:bg-primary/90 transition-all hover:shadow-md"
                  >
                    <Mail className="w-4 h-4" />
                    Balas via Email ke {selected.email}
                  </a>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-center p-8">
              <div>
                <div className="w-20 h-20 rounded-3xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-4">
                  <MessageSquare className="w-9 h-9 text-slate-400" />
                </div>
                <h3 className="font-bold text-foreground mb-1">Pilih Pesan</h3>
                <p className="text-sm text-muted-foreground">Klik pesan di sebelah kiri untuk membacanya</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
