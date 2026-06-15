'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Edit, Trash2, Download, FileText, Table, File } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { formatDate, formatFileSize } from '@/lib/utils'
import { toast } from 'sonner'

const fileIcons: Record<string, { icon: any; color: string }> = {
  pdf: { icon: FileText, color: 'text-red-500' },
  docx: { icon: FileText, color: 'text-blue-500' },
  xlsx: { icon: Table, color: 'text-green-500' },
  other: { icon: File, color: 'text-slate-500' },
}

export default function DownloadTable({ data, total, page }: { data: any[]; total: number; page: number }) {
  const router = useRouter()
  const [deleting, setDeleting] = useState<string | null>(null)
  const totalPages = Math.ceil(total / 10)

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Hapus dokumen "${title}"?`)) return
    setDeleting(id)
    const supabase = createClient()
    const { error } = await supabase.from('downloads').delete().eq('id', id)
    if (error) toast.error('Gagal menghapus')
    else { toast.success('Dokumen dihapus'); router.refresh() }
    setDeleting(null)
  }

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Dokumen</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden md:table-cell">Tipe</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden lg:table-cell">Ukuran</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden lg:table-cell">Unduhan</th>
              <th className="text-right px-4 py-3 font-medium text-muted-foreground">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {data.length > 0 ? data.map((item) => {
              const conf = fileIcons[item.file_type] || fileIcons.other
              const Icon = conf.icon
              return (
                <tr key={item.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Icon className={`w-4 h-4 ${conf.color} flex-shrink-0`} />
                      <div>
                        <p className="font-medium text-foreground line-clamp-1">{item.title}</p>
                        <p className="text-xs text-muted-foreground">{formatDate(item.created_at)}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className="badge-slate uppercase">{item.file_type}</span>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell text-xs text-muted-foreground">
                    {item.file_size ? formatFileSize(item.file_size) : '—'}
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Download className="w-3 h-3" />{item.download_count || 0}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 justify-end">
                      <a href={item.file_url} target="_blank" rel="noopener noreferrer" className="p-1.5 text-muted-foreground hover:text-primary transition-colors rounded-lg hover:bg-muted">
                        <Download className="w-3.5 h-3.5" />
                      </a>
                      <Link href={`/dashboard/download/edit/${item.id}`} className="p-1.5 text-muted-foreground hover:text-primary transition-colors rounded-lg hover:bg-muted">
                        <Edit className="w-3.5 h-3.5" />
                      </Link>
                      <button onClick={() => handleDelete(item.id, item.title)} disabled={deleting === item.id} className="p-1.5 text-muted-foreground hover:text-red-600 transition-colors rounded-lg hover:bg-red-50 disabled:opacity-50">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            }) : (
              <tr><td colSpan={5} className="px-4 py-12 text-center text-muted-foreground">Belum ada dokumen</td></tr>
            )}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <div className="flex items-center justify-between p-4 border-t border-border">
          <p className="text-xs text-muted-foreground">Halaman {page} dari {totalPages}</p>
          <div className="flex gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <Link key={p} href={`/dashboard/download?page=${p}`} className={`w-8 h-8 flex items-center justify-center rounded-lg text-xs font-medium transition-colors ${p === page ? 'bg-primary text-white' : 'text-muted-foreground hover:bg-muted'}`}>{p}</Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
