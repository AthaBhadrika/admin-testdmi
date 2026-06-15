import { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import Header from '@/components/layout/Header'
import DownloadTable from './DownloadTable'
import { Plus } from 'lucide-react'

export const metadata: Metadata = { title: 'Download' }

async function getDownloads(page = 1) {
  try {
    const supabase = await createClient()
    const limit = 10
    const offset = (page - 1) * limit
    const { data, count } = await supabase
      .from('downloads')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)
    return { data: data || [], total: count || 0 }
  } catch {
    return { data: [], total: 0 }
  }
}

export default async function DownloadPage({ searchParams }: { searchParams: { page?: string } }) {
  const page = parseInt(searchParams.page || '1')
  const { data, total } = await getDownloads(page)
  return (
    <>
      <Header title="Download" subtitle="Kelola dokumen yang dapat diunduh" />
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-muted-foreground">{total} dokumen</p>
          <Link href="/dashboard/download/tambah" className="btn-primary">
            <Plus className="w-4 h-4" /> Upload Dokumen
          </Link>
        </div>
        <DownloadTable data={data} total={total} page={page} />
      </div>
    </>
  )
}
