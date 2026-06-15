import { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import Header from '@/components/layout/Header'
import KegiatanTable from './KegiatanTable'
import { Plus } from 'lucide-react'

export const metadata: Metadata = { title: 'Kegiatan' }

async function getActivities(page = 1) {
  try {
    const supabase = await createClient()
    const limit = 10
    const offset = (page - 1) * limit
    const { data, count } = await supabase
      .from('activities')
      .select('*', { count: 'exact' })
      .order('event_date', { ascending: false })
      .range(offset, offset + limit - 1)
    return { data: data || [], total: count || 0 }
  } catch {
    return { data: [], total: 0 }
  }
}

export default async function KegiatanPage({ searchParams }: { searchParams: { page?: string } }) {
  const page = parseInt(searchParams.page || '1')
  const { data, total } = await getActivities(page)
  return (
    <>
      <Header title="Kegiatan" subtitle="Kelola agenda dan kegiatan DMI Kota Mataram" />
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-muted-foreground">{total} kegiatan</p>
          <Link href="/dashboard/kegiatan/tambah" className="btn-primary">
            <Plus className="w-4 h-4" /> Tambah Kegiatan
          </Link>
        </div>
        <KegiatanTable data={data} total={total} page={page} />
      </div>
    </>
  )
}
