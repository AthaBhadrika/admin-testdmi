'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Edit, Trash2, MapPin, Calendar } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { formatDate } from '@/lib/utils'
import { toast } from 'sonner'

const statusBadge: Record<string, string> = {
  upcoming: 'badge-amber',
  ongoing: 'badge-green',
  completed: 'badge-slate',
}
const statusLabel: Record<string, string> = {
  upcoming: 'Akan Datang',
  ongoing: 'Berlangsung',
  completed: 'Selesai',
}

export default function KegiatanTable({ data, total, page }: { data: any[]; total: number; page: number }) {
  const router = useRouter()
  const [deleting, setDeleting] = useState<string | null>(null)
  const totalPages = Math.ceil(total / 10)

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Hapus kegiatan "${title}"?`)) return
    setDeleting(id)
    const supabase = createClient()
    const { error } = await supabase.from('activities').delete().eq('id', id)
    if (error) toast.error('Gagal menghapus')
    else { toast.success('Kegiatan dihapus'); router.refresh() }
    setDeleting(null)
  }

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Kegiatan</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden md:table-cell">Tanggal</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden lg:table-cell">Lokasi</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
              <th className="text-right px-4 py-3 font-medium text-muted-foreground">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {data.length > 0 ? data.map((item) => (
              <tr key={item.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3">
                  <p className="font-medium text-foreground line-clamp-1">{item.title}</p>
                </td>
                <td className="px-4 py-3 hidden md:table-cell">
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Calendar className="w-3 h-3" />{formatDate(item.event_date)}
                  </span>
                </td>
                <td className="px-4 py-3 hidden lg:table-cell">
                  {item.location && (
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="w-3 h-3" />{item.location}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span className={statusBadge[item.status] || 'badge-slate'}>{statusLabel[item.status] || item.status}</span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1 justify-end">
                    <Link href={`/dashboard/kegiatan/edit/${item.id}`} className="p-1.5 text-muted-foreground hover:text-primary transition-colors rounded-lg hover:bg-muted">
                      <Edit className="w-3.5 h-3.5" />
                    </Link>
                    <button onClick={() => handleDelete(item.id, item.title)} disabled={deleting === item.id} className="p-1.5 text-muted-foreground hover:text-red-600 transition-colors rounded-lg hover:bg-red-50 disabled:opacity-50">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            )) : (
              <tr><td colSpan={5} className="px-4 py-12 text-center text-muted-foreground">Belum ada kegiatan</td></tr>
            )}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <div className="flex items-center justify-between p-4 border-t border-border">
          <p className="text-xs text-muted-foreground">Halaman {page} dari {totalPages}</p>
          <div className="flex gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <Link key={p} href={`/dashboard/kegiatan?page=${p}`} className={`w-8 h-8 flex items-center justify-center rounded-lg text-xs font-medium transition-colors ${p === page ? 'bg-primary text-white' : 'text-muted-foreground hover:bg-muted'}`}>{p}</Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
