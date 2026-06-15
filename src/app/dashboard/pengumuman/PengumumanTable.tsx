'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Edit, Trash2, CheckCircle, XCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { formatDate } from '@/lib/utils'
import { toast } from 'sonner'

const typeLabel: Record<string, string> = { info: 'Informasi', warning: 'Peringatan', urgent: 'Mendesak' }
const typeBadge: Record<string, string> = { info: 'badge-blue', warning: 'badge-amber', urgent: 'badge-red' }

export default function PengumumanTable({ data, total, page }: { data: any[]; total: number; page: number }) {
  const router = useRouter()
  const [deleting, setDeleting] = useState<string | null>(null)
  const totalPages = Math.ceil(total / 10)

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Hapus pengumuman "${title}"?`)) return
    setDeleting(id)
    const supabase = createClient()
    const { error } = await supabase.from('announcements').delete().eq('id', id)
    if (error) toast.error('Gagal menghapus')
    else { toast.success('Pengumuman dihapus'); router.refresh() }
    setDeleting(null)
  }

  const handleToggleActive = async (id: string, current: boolean) => {
    const supabase = createClient()
    await supabase.from('announcements').update({ is_active: !current }).eq('id', id)
    toast.success(current ? 'Pengumuman dinonaktifkan' : 'Pengumuman diaktifkan')
    router.refresh()
  }

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Judul</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden md:table-cell">Tipe</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden lg:table-cell">Berlaku Hingga</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
              <th className="text-right px-4 py-3 font-medium text-muted-foreground">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {data.length > 0 ? data.map((item) => (
              <tr key={item.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3">
                  <p className="font-medium text-foreground line-clamp-1">{item.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{formatDate(item.created_at)}</p>
                </td>
                <td className="px-4 py-3 hidden md:table-cell">
                  <span className={typeBadge[item.type] || 'badge-slate'}>{typeLabel[item.type] || item.type}</span>
                </td>
                <td className="px-4 py-3 hidden lg:table-cell text-xs text-muted-foreground">
                  {item.valid_until ? formatDate(item.valid_until) : '—'}
                </td>
                <td className="px-4 py-3">
                  <button onClick={() => handleToggleActive(item.id, item.is_active)} className="flex items-center gap-1.5 text-xs font-medium transition-colors">
                    {item.is_active ? (
                      <><CheckCircle className="w-3.5 h-3.5 text-primary" /><span className="text-primary">Aktif</span></>
                    ) : (
                      <><XCircle className="w-3.5 h-3.5 text-muted-foreground" /><span className="text-muted-foreground">Nonaktif</span></>
                    )}
                  </button>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1 justify-end">
                    <Link href={`/dashboard/pengumuman/edit/${item.id}`} className="p-1.5 text-muted-foreground hover:text-primary transition-colors rounded-lg hover:bg-muted">
                      <Edit className="w-3.5 h-3.5" />
                    </Link>
                    <button onClick={() => handleDelete(item.id, item.title)} disabled={deleting === item.id} className="p-1.5 text-muted-foreground hover:text-red-600 transition-colors rounded-lg hover:bg-red-50 disabled:opacity-50">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            )) : (
              <tr><td colSpan={5} className="px-4 py-12 text-center text-muted-foreground">Belum ada pengumuman</td></tr>
            )}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <div className="flex items-center justify-between p-4 border-t border-border">
          <p className="text-xs text-muted-foreground">Halaman {page} dari {totalPages}</p>
          <div className="flex gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <Link key={p} href={`/dashboard/pengumuman?page=${p}`} className={`w-8 h-8 flex items-center justify-center rounded-lg text-xs font-medium transition-colors ${p === page ? 'bg-primary text-white' : 'text-muted-foreground hover:bg-muted'}`}>{p}</Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
