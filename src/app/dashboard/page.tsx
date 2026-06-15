'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import {
  Newspaper, CalendarCheck, Building2, Users,
  TrendingUp, Eye, ArrowUpRight, Bell,
  RefreshCw, Activity, Clock, AlertCircle, Settings
} from 'lucide-react'

function SettingsWarningBanner() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const supabase = createClient()
    supabase.from('settings').select('id').limit(1).single().then(({ data, error }) => {
      // Tampilkan banner jika tabel tidak ada atau kosong
      if (error || !data) setShow(true)
    })
  }, [])

  if (!show) return null

  return (
    <div className="mx-6 mt-4 p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-3">
      <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-amber-800">⚠️ Tabel Settings Belum Ada di Database</p>
        <p className="text-xs text-amber-700 mt-1">
          Jalankan file <code className="bg-amber-100 px-1 rounded">MIGRATION_SETTINGS.sql</code> di Supabase SQL Editor,
          lalu buka <Link href="/dashboard/pengaturan" className="underline font-bold">Pengaturan</Link> untuk mengisi data kontak website.
        </p>
      </div>
      <Link href="/dashboard/pengaturan" className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 text-white text-xs font-bold rounded-xl hover:bg-amber-700 transition-colors">
        <Settings className="w-3.5 h-3.5" /> Atur Sekarang
      </Link>
    </div>
  )
}
import { formatDateTime } from '@/lib/utils'

interface Stats {
  total_news: number
  total_activities: number
  total_mosques: number
  total_users: number
  total_announcements: number
  total_pengurus: number
}

interface RecentNews {
  id: string
  title: string
  status: string
  view_count: number
  created_at: string
}

function StatCard({ label, value, icon: Icon, color, bg, href, loading }: any) {
  return (
    <Link href={href} className="card p-5 hover:shadow-md transition-all duration-200 group">
      <div className="flex items-start justify-between mb-4">
        <div className={`p-2.5 rounded-xl ${bg}`}>
          <Icon className={`w-5 h-5 ${color}`} />
        </div>
        <span className="flex items-center gap-1 px-2 py-0.5 bg-primary-50 dark:bg-primary-900/20 rounded-full">
          <span className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
          <span className="text-[10px] text-primary font-semibold">Live</span>
        </span>
      </div>
      {loading ? (
        <div className="h-9 w-16 bg-muted animate-pulse rounded-lg mb-1" />
      ) : (
        <p className="text-3xl font-bold text-foreground mb-1">
          {value.toLocaleString('id-ID')}
        </p>
      )}
      <p className="text-sm text-muted-foreground">{label}</p>
    </Link>
  )
}

// Komponen waktu yang hanya render di client untuk menghindari hydration error
function ClientTime({ date }: { date: Date }) {
  const [timeStr, setTimeStr] = useState<string>('')
  
  useEffect(() => {
    setTimeStr(date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }))
  }, [date])
  
  if (!timeStr) return <span className="w-16 h-4 bg-muted animate-pulse rounded inline-block" />
  return <span suppressHydrationWarning>{timeStr}</span>
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats>({
    total_news: 0,
    total_activities: 0,
    total_mosques: 0,
    total_users: 0,
    total_announcements: 0,
    total_pengurus: 0,
  })
  const [recentNews, setRecentNews] = useState<RecentNews[]>([])
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  const [refreshing, setRefreshing] = useState(false)

  const fetchStats = useCallback(async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true)
    try {
      const supabase = createClient()
      const [news, activities, mosques, users, announcements, pengurus, recentNewsData] =
        await Promise.all([
          supabase.from('news').select('id', { count: 'exact', head: true }),
          supabase.from('activities').select('id', { count: 'exact', head: true }),
          supabase.from('mosques').select('id', { count: 'exact', head: true }),
          supabase.from('users').select('id', { count: 'exact', head: true }),
          supabase.from('announcements').select('id', { count: 'exact', head: true }).eq('is_active', true),
          supabase.from('users').select('id', { count: 'exact', head: true }).eq('is_active', true),
          supabase.from('news').select('id, title, status, view_count, created_at')
            .order('created_at', { ascending: false }).limit(5),
        ])

      setStats({
        total_news: news.count || 0,
        total_activities: activities.count || 0,
        total_mosques: mosques.count || 0,
        total_users: users.count || 0,
        total_announcements: announcements.count || 0,
        total_pengurus: pengurus.count || 0,
      })
      setRecentNews(recentNewsData.data || [])
      setLastUpdated(new Date())
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => { fetchStats() }, [fetchStats])

  useEffect(() => {
    const supabase = createClient()
    const channel = supabase
      .channel('dashboard-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'news' }, () => fetchStats())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'activities' }, () => fetchStats())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'mosques' }, () => fetchStats())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'users' }, () => fetchStats())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'announcements' }, () => fetchStats())
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [fetchStats])

  useEffect(() => {
    const interval = setInterval(() => fetchStats(), 30000)
    return () => clearInterval(interval)
  }, [fetchStats])

  const cards = [
    { label: 'Total Berita', value: stats.total_news, icon: Newspaper, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20', href: '/dashboard/berita' },
    { label: 'Total Kegiatan', value: stats.total_activities, icon: CalendarCheck, color: 'text-primary', bg: 'bg-primary-50 dark:bg-primary-900/20', href: '/dashboard/kegiatan' },
    { label: 'Total Masjid', value: stats.total_mosques, icon: Building2, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-900/20', href: '/dashboard/data-masjid' },
    { label: 'Total Pengurus', value: stats.total_pengurus, icon: Users, color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-900/20', href: '/dashboard/pengguna' },
  ]

  return (
    <>
      {/* Settings Warning Banner - hilang setelah settings tersimpan */}
      <SettingsWarningBanner />
      {/* Header */}
      <div className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-b border-border px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-foreground">Dashboard</h1>
            <p className="text-xs text-muted-foreground mt-0.5">Panel administrasi DMI Kota Mataram</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-primary-50 dark:bg-primary-900/20 rounded-xl border border-primary-100 dark:border-primary-800">
              <span className="w-2 h-2 bg-primary rounded-full animate-pulse" />
              <span className="text-xs text-primary font-medium">Realtime</span>
            </div>
            {lastUpdated && (
              <div className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground">
                <Clock className="w-3 h-3" />
                <ClientTime date={lastUpdated} />
              </div>
            )}
            <button
              onClick={() => fetchStats(true)}
              disabled={refreshing}
              className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors border border-border"
              title="Refresh data"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {cards.map((card) => (
            <StatCard key={card.label} {...card} loading={loading} />
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="card p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-green-50 dark:bg-green-900/20 flex items-center justify-center flex-shrink-0">
              <Bell className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">Pengumuman Aktif</p>
              {loading ? (
                <div className="h-7 w-10 bg-muted animate-pulse rounded" />
              ) : (
                <p className="text-2xl font-bold text-foreground">{stats.total_announcements}</p>
              )}
            </div>
          </div>

          <div className="card p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center flex-shrink-0">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">Total Pengguna</p>
              {loading ? (
                <div className="h-7 w-10 bg-muted animate-pulse rounded" />
              ) : (
                <p className="text-2xl font-bold text-foreground">{stats.total_users}</p>
              )}
            </div>
          </div>

          <div className="card p-5 flex items-center gap-4 bg-gradient-to-br from-primary to-primary-700 border-0">
            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center flex-shrink-0">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-xs text-primary-200 mb-0.5">Total Semua Data</p>
              {loading ? (
                <div className="h-7 w-16 bg-white/20 animate-pulse rounded" />
              ) : (
                <p className="text-2xl font-bold text-white">
                  {(stats.total_news + stats.total_activities + stats.total_mosques).toLocaleString('id-ID')}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 card p-5">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <h2 className="font-semibold text-foreground">Berita Terbaru</h2>
                <span className="flex items-center gap-1 px-2 py-0.5 bg-primary-50 rounded-full">
                  <span className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
                  <span className="text-[10px] text-primary font-medium">Live</span>
                </span>
              </div>
              <Link href="/dashboard/berita" className="text-xs text-primary font-medium hover:underline flex items-center gap-1">
                Lihat Semua <ArrowUpRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="space-y-2">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-xl">
                    <div className="w-8 h-8 bg-muted animate-pulse rounded-lg flex-shrink-0" />
                    <div className="flex-1 space-y-1.5">
                      <div className="h-3.5 bg-muted animate-pulse rounded w-3/4" />
                      <div className="h-3 bg-muted animate-pulse rounded w-1/3" />
                    </div>
                    <div className="w-16 h-5 bg-muted animate-pulse rounded-full" />
                  </div>
                ))
              ) : recentNews.length > 0 ? recentNews.map((item) => (
                <div key={item.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted transition-colors">
                  <div className="w-8 h-8 rounded-lg bg-primary-50 flex items-center justify-center flex-shrink-0">
                    <Newspaper className="w-4 h-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{item.title}</p>
                    <p className="text-xs text-muted-foreground">{formatDateTime(item.created_at)}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className={`badge ${item.status === 'published' ? 'badge-green' : 'badge-slate'}`}>
                      {item.status === 'published' ? 'Publikasi' : 'Draft'}
                    </span>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Eye className="w-3 h-3" />{item.view_count || 0}
                    </span>
                  </div>
                </div>
              )) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Newspaper className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">Belum ada berita</p>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div className="card p-5">
              <h2 className="font-semibold text-foreground mb-4">Aksi Cepat</h2>
              <div className="space-y-1.5">
                {[
                  { label: 'Tambah Berita', href: '/dashboard/berita/tambah', icon: '✏️' },
                  { label: 'Tambah Kegiatan', href: '/dashboard/kegiatan/tambah', icon: '📅' },
                  { label: 'Upload Galeri', href: '/dashboard/galeri', icon: '🖼️' },
                  { label: 'Tambah Masjid', href: '/dashboard/data-masjid/tambah', icon: '🕌' },
                  { label: 'Buat Pengumuman', href: '/dashboard/pengumuman/tambah', icon: '📢' },
                  { label: 'Upload Dokumen', href: '/dashboard/download/tambah', icon: '📁' },
                ].map((action) => (
                  <Link
                    key={action.href}
                    href={action.href}
                    className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-muted transition-colors text-sm text-muted-foreground hover:text-foreground group"
                  >
                    <span>{action.icon}</span>
                    <span className="flex-1">{action.label}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                ))}
              </div>
            </div>

            <div className="card p-5 bg-gradient-to-br from-slate-900 to-slate-800 border-0 text-white">
              <div className="flex items-center gap-2 mb-4">
                <Activity className="w-4 h-4 text-primary-400" />
                <h3 className="font-semibold text-sm">Ringkasan Realtime</h3>
                <span className="ml-auto flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
                  <span className="text-[10px] text-primary-400">Live</span>
                </span>
              </div>
              <div className="space-y-3">
                {[
                  { label: 'Total Berita', value: stats.total_news, icon: '📰' },
                  { label: 'Total Kegiatan', value: stats.total_activities, icon: '📅' },
                  { label: 'Total Masjid', value: stats.total_mosques, icon: '🕌' },
                  { label: 'Total Pengurus', value: stats.total_pengurus, icon: '👥' },
                  { label: 'Pengumuman Aktif', value: stats.total_announcements, icon: '📢' },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between">
                    <span className="text-xs text-slate-400 flex items-center gap-1.5">
                      <span>{item.icon}</span>{item.label}
                    </span>
                    {loading ? (
                      <div className="w-8 h-4 bg-white/10 animate-pulse rounded" />
                    ) : (
                      <span className="text-sm font-bold text-white">
                        {item.value.toLocaleString('id-ID')}
                      </span>
                    )}
                  </div>
                ))}
              </div>
              {lastUpdated && (
                <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
                  <span className="text-[10px] text-slate-500">
                    <ClientTime date={lastUpdated} />
                  </span>
                  <button
                    onClick={() => fetchStats(true)}
                    disabled={refreshing}
                    className="text-[10px] text-primary-400 hover:text-primary-300 flex items-center gap-1 transition-colors disabled:opacity-50"
                  >
                    <RefreshCw className={`w-2.5 h-2.5 ${refreshing ? 'animate-spin' : ''}`} />
                    Refresh
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
