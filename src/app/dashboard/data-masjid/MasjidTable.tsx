'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Edit, Trash2, Search, MapPin } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

export default function MasjidTable({ data, total, page }: { data: any[]; total: number; page: number }) {
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [deleting, setDeleting] = useState<string | null>(null)
  const totalPages = Math.ceil(total / 10)

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    router.push(`/dashboard/data-masjid?q=${encodeURIComponent(search)}`)
  }

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Hapus masjid "${name}"?`)) return
    setDeleting(id)
    const supabase = createClient()
    const { error } = await supabase.from('mosques').delete().eq('id', id)
    if (error) toast.error('Gagal menghapus data')
    else { toast.success('Data masjid dihapus'); router.refresh() }
    setDeleting(null)
  }

  return (
    <div className="card overflow-hidden">
      <div className="p-4 border-b border-border">
        <form onSubmit={handleSearch} className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari masjid..."
            className="input pl-9"
          />
        </form>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Nama Masjid</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden md:table-cell">Kecamatan</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden lg:table-cell">Ketua Takmir</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden lg:table-cell">Kontak</th>
              <th className="text-right px-4 py-3 font-medium text-muted-foreground">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {data.length > 0 ? data.map((item) => (
              <tr key={item.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3">
                  <p className="font-medium text-foreground">{item.name}</p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3" />{item.kelurahan}
                  </p>
                </td>
                <td className="px-4 py-3 hidden md:table-cell text-muted-foreground text-xs">{item.kecamatan}</td>
                <td className="px-4 py-3 hidden lg:table-cell text-muted-foreground text-xs">{item.ketua_takmir || '—'}</td>
                <td className="px-4 py-3 hidden lg:table-cell text-muted-foreground text-xs">{item.contact_number || '—'}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1 justify-end">
                    <Link href={`/dashboard/data-masjid/edit/${item.id}`} className="p-1.5 text-muted-foreground hover:text-primary transition-colors rounded-lg hover:bg-muted">
                      <Edit className="w-3.5 h-3.5" />
                    </Link>
                    <button onClick={() => handleDelete(item.id, item.name)} disabled={deleting === item.id} className="p-1.5 text-muted-foreground hover:text-red-600 transition-colors rounded-lg hover:bg-red-50 disabled:opacity-50">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            )) : (
              <tr><td colSpan={5} className="px-4 py-12 text-center text-muted-foreground">Belum ada data masjid</td></tr>
            )}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <div className="flex items-center justify-between p-4 border-t border-border">
          <p className="text-xs text-muted-foreground">Halaman {page} dari {totalPages}</p>
          <div className="flex gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <Link key={p} href={`/dashboard/data-masjid?page=${p}`} className={`w-8 h-8 flex items-center justify-center rounded-lg text-xs font-medium transition-colors ${p === page ? 'bg-primary text-white' : 'text-muted-foreground hover:bg-muted'}`}>{p}</Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
