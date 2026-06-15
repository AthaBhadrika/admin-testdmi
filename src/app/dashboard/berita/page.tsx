import { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import Header from '@/components/layout/Header'
import BeritaTable from './BeritaTable'
import { Plus } from 'lucide-react'

export const metadata: Metadata = { title: 'Manajemen Berita' }

async function getNews(page = 1, q = '') {
  try {
    const supabase = await createClient()
    const limit = 10
    const offset = (page - 1) * limit
    let query = supabase
      .from('news')
      .select('*, category:categories(name)', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)
    if (q) query = query.ilike('title', `%${q}%`)
    const { data, count } = await query
    return { data: data || [], total: count || 0 }
  } catch {
    return { data: [], total: 0 }
  }
}

export default async function BeritaPage({
  searchParams,
}: {
  searchParams: { page?: string; q?: string }
}) {
  const page = parseInt(searchParams.page || '1')
  const { data, total } = await getNews(page, searchParams.q)

  return (
    <>
      <Header title="Manajemen Berita" subtitle="Kelola semua artikel berita" />
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-sm text-muted-foreground">{total} total berita</p>
          </div>
          <Link href="/dashboard/berita/tambah" className="btn-primary">
            <Plus className="w-4 h-4" />
            Tambah Berita
          </Link>
        </div>
        <BeritaTable data={data} total={total} page={page} />
      </div>
    </>
  )
}
