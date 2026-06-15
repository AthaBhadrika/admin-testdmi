import { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import Header from '@/components/layout/Header'
import PenggunaClient from './PenggunaClient'

export const metadata: Metadata = { title: 'Pengguna' }

async function getUsers() {
  try {
    const supabase = await createClient()
    const { data } = await supabase.from('users').select('*').order('created_at', { ascending: false })
    return data || []
  } catch {
    return []
  }
}

export default async function PenggunaPage() {
  const users = await getUsers()
  return (
    <>
      <Header title="Pengguna" subtitle="Kelola akun admin dan editor" />
      <div className="p-6">
        <PenggunaClient users={users} />
      </div>
    </>
  )
}
