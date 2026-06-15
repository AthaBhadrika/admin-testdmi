'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Newspaper, FolderOpen, Users, Settings,
  LogOut, Menu, X, ChevronDown, ChevronLeft, ChevronRight,
  Users2, BookOpen, FileText, Building2, MessageSquare, Download, Grid3X3, Bell, Phone
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import Image from 'next/image'

interface User {
  email?: string
  full_name?: string
  role?: string
}

interface NavItem {
  label: string
  href: string
  icon: any
  badge?: number
  submenu?: { label: string; href: string; icon: any }[]
}

const navItems: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  {
    label: 'Konten',
    href: '#',
    icon: FileText,
    submenu: [
      { label: 'Berita', href: '/dashboard/berita', icon: Newspaper },
      { label: 'Kategori', href: '/dashboard/kategori', icon: Grid3X3 },
      { label: 'Kegiatan', href: '/dashboard/kegiatan', icon: Phone },
      { label: 'Galeri', href: '/dashboard/galeri', icon: Grid3X3 },
    ],
  },
  {
    label: 'Data',
    href: '#',
    icon: Building2,
    submenu: [
      { label: 'Data Masjid', href: '/dashboard/data-masjid', icon: Building2 },
      { label: 'Struktur Organisasi', href: '/dashboard/struktur-organisasi', icon: Users2 },
      { label: 'Sambutan Ketua', href: '/dashboard/sambutan-ketua', icon: MessageSquare },
    ],
  },
  {
    label: 'Interaksi',
    href: '#',
    icon: Bell,
    submenu: [
      { label: 'Pengumuman', href: '/dashboard/pengumuman', icon: Bell },
      { label: 'Download', href: '/dashboard/download', icon: Download },
    ],
  },
  { label: 'Pengguna', href: '/dashboard/pengguna', icon: Users },
  { label: 'Pesan Masuk', href: '/dashboard/pesan', icon: MessageSquare },
  { label: 'Pengaturan', href: '/dashboard/pengaturan', icon: Settings },
]

interface SidebarProps {
  user: User
}

export default function Sidebar({ user }: SidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [expandedMenu, setExpandedMenu] = useState<string | null>('Konten')
  const pathname = usePathname()
  const router = useRouter()

  // Close mobile sidebar when route changes
  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  const handleLogout = async () => {
    if (!confirm('Logout dari dashboard?')) return
    const supabase = createClient()
    await supabase.auth.signOut()
    toast.success('Logout berhasil')
    router.push('/login')
  }

  const isActive = (href: string) => pathname === href
  const isMenuActive = (item: NavItem) =>
    item.submenu?.some(sub => isActive(sub.href)) || isActive(item.href)

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Header dengan Logo */}
      <div className="p-5 border-b border-border">
        <Link href="/dashboard" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl overflow-hidden border border-primary/20 shadow-md bg-white flex-shrink-0">
            <Image
              src="https://n.f-a-k.workers.dev/185389.jpg"
              alt="DMI Kota Mataram"
              width={40}
              height={40}
              className="object-contain w-full h-full p-0.5"
              unoptimized
            />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-sm text-foreground leading-tight">DMI Mataram</p>
            <p className="text-xs text-muted-foreground truncate">Admin Panel</p>
          </div>
        </Link>
      </div>

      {/* User Info */}
      <div className="p-4 border-b border-border bg-muted/30">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-primary-700 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {user.full_name?.[0]?.toUpperCase() || 'A'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-foreground truncate">{user.full_name || 'Admin'}</p>
            <p className="text-[10px] text-muted-foreground capitalize truncate">
              {user.role === 'super_admin' ? 'Super Admin' : user.role === 'admin' ? 'Admin' : 'Editor'}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <div key={item.label}>
            {item.submenu ? (
              <>
                <button
                  onClick={() =>
                    setExpandedMenu(
                      expandedMenu === item.label ? null : item.label
                    )
                  }
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${
                    isMenuActive(item)
                      ? 'bg-primary-50 dark:bg-primary-900/20 text-primary'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                  }`}
                >
                  <item.icon className="w-4 h-4 flex-shrink-0" />
                  <span className="flex-1 text-left">{item.label}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      expandedMenu === item.label ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <AnimatePresence>
                  {expandedMenu === item.label && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="space-y-1 py-2 pl-8">
                        {item.submenu.map((sub) => (
                          <Link
                            key={sub.href}
                            href={sub.href}
                            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200 ${
                              isActive(sub.href)
                                ? 'bg-primary text-white shadow-green'
                                : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                            }`}
                          >
                            <sub.icon className="w-3 h-3 flex-shrink-0" />
                            <span>{sub.label}</span>
                          </Link>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            ) : (
              <Link
                href={item.href}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive(item.href)
                    ? 'bg-primary text-white shadow-green'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                }`}
              >
                <item.icon className="w-4 h-4 flex-shrink-0" />
                <span className="flex-1">{item.label}</span>
                {item.badge && (
                  <span className="flex items-center justify-center w-5 h-5 rounded-full bg-red-500 text-white text-xs font-bold">
                    {item.badge}
                  </span>
                )}
              </Link>
            )}
          </div>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-border">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile Toggle Button — pakai chevron agar logo tidak tertutup */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="fixed top-1/2 -translate-y-1/2 z-50 lg:hidden flex items-center justify-center w-6 h-14 rounded-r-xl bg-primary text-white shadow-lg transition-all duration-300 active:scale-95"
        style={{ left: mobileOpen ? '256px' : '0px' }}
        aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
      >
        {mobileOpen
          ? <ChevronLeft className="w-4 h-4" />
          : <ChevronRight className="w-4 h-4" />
        }
      </button>

      {/* Mobile Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-black/30 z-30 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Desktop Sidebar — ALWAYS VISIBLE on lg+ */}
      <aside className="hidden lg:flex lg:flex-col w-64 h-screen bg-white dark:bg-slate-900 border-r border-border flex-shrink-0 overflow-y-auto">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar — slide in/out */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.aside
            initial={{ x: -260 }}
            animate={{ x: 0 }}
            exit={{ x: -260 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="fixed left-0 top-0 h-screen w-64 bg-white dark:bg-slate-900 border-r border-border z-40 flex flex-col overflow-y-auto lg:hidden"
          >
            <SidebarContent />
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  )
}
