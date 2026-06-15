import { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import Header from '@/components/layout/Header'
import MasjidTable from './MasjidTable'
import { Plus } from 'lucide-react'

export const metadata: Metadata = { title: 'Data Masjid' }

async function getMosques(page = 1, q = '') {
  try {
    const supabase = await createClient()
    const limit = 10
    const offset = (page - 1) * limit
    let query = supabase
      .from('mosques')
      .select('*', { count: 'exact' })
      .order('name')
      .range(offset, offset + limit - 1)
    if (q) query = query.ilike('name', `%${q}%`)
    const { data, count } = await query
    return { data: data || [], total: count || 0 }
  } catch {
    return { data: [], total: 0 }
  }
}

export default async function DataMasjidPage({ searchParams }: { searchParams: { page?: string; q?: string } }) {
  const page = parseInt(searchParams.page || '1')
  const { data, total } = await getMosques(page, searchParams.q)

  return (
    <>
      <Header title="Data Masjid" subtitle="Kelola data masjid se-Kota Mataram" />
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-muted-foreground">{total} masjid terdaftar</p>
          <Link href="/dashboard/data-masjid/tambah" className="btn-primary">
            <Plus className="w-4 h-4" /> Tambah Masjid
          </Link>
        </div>
        <MasjidTable data={data} total={total} page={page} />
      </div>
    </>
  )
}
