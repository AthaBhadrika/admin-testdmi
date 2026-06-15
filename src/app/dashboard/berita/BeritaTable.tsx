'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Edit, Trash2, Eye, Search, ExternalLink } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { formatDateTime } from '@/lib/utils'
import { toast } from 'sonner'

interface BeritaTableProps {
  data: any[]
  total: number
  page: number
}

export default function BeritaTable({ data, total, page }: BeritaTableProps) {
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [deleting, setDeleting] = useState<string | null>(null)
  const totalPages = Math.ceil(total / 10)

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    router.push(`/dashboard/berita?q=${encodeURIComponent(search)}`)
  }

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Hapus berita "${title}"?`)) return
    setDeleting(id)
    const supabase = createClient()
    const { error } = await supabase.from('news').delete().eq('id', id)
    if (error) {
      toast.error('Gagal menghapus berita')
    } else {
      toast.success('Berita berhasil dihapus')
      router.refresh()
    }
    setDeleting(null)
  }

  return (
    <div className="card overflow-hidden">
      {/* Search */}
      <div className="p-4 border-b border-border">
        <form onSubmit={handleSearch} className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari berita..."
            className="input pl-9"
          />
        </form>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Judul</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden md:table-cell">Kategori</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden lg:table-cell">Tanggal</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden lg:table-cell">Dibaca</th>
              <th className="text-right px-4 py-3 font-medium text-muted-foreground">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {data.length > 0 ? data.map((item) => (
              <tr key={item.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3">
                  <p className="font-medium text-foreground line-clamp-1 max-w-[250px]">{item.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 font-mono">/{item.slug}</p>
                </td>
                <td className="px-4 py-3 hidden md:table-cell">
                  {item.category ? (
                    <span className="badge-green">{item.category.name}</span>
                  ) : (
                    <span className="text-muted-foreground text-xs">—</span>
                  )}
                </td>
                <td className="px-4 py-3 hidden lg:table-cell text-muted-foreground text-xs">
                  {formatDateTime(item.created_at)}
                </td>
                <td className="px-4 py-3">
                  <span className={item.status === 'published' ? 'badge-green' : 'badge-slate'}>
                    {item.status === 'published' ? 'Publikasi' : 'Draft'}
                  </span>
                </td>
                <td className="px-4 py-3 hidden lg:table-cell text-muted-foreground text-xs">
                  <span className="flex items-center gap-1">
                    <Eye className="w-3 h-3" />
                    {item.view_count || 0}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1 justify-end">
                    <a
                      href={`https://dmikotamataram.org/berita/${item.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 text-muted-foreground hover:text-foreground transition-colors rounded-lg hover:bg-muted"
                      title="Lihat"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <Link
                      href={`/dashboard/berita/edit/${item.id}`}
                      className="p-1.5 text-muted-foreground hover:text-primary transition-colors rounded-lg hover:bg-muted"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </Link>
                    <button
                      onClick={() => handleDelete(item.id, item.title)}
                      disabled={deleting === item.id}
                      className="p-1.5 text-muted-foreground hover:text-red-600 transition-colors rounded-lg hover:bg-red-50 disabled:opacity-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">
                  Belum ada berita
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between p-4 border-t border-border">
          <p className="text-xs text-muted-foreground">
            Halaman {page} dari {totalPages}
          </p>
          <div className="flex gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <Link
                key={p}
                href={`/dashboard/berita?page=${p}`}
                className={`w-8 h-8 flex items-center justify-center rounded-lg text-xs font-medium transition-colors ${
                  p === page ? 'bg-primary text-white' : 'text-muted-foreground hover:bg-muted'
                }`}
              >
                {p}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
