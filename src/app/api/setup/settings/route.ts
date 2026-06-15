import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'

export async function POST() {
  try {
    const supabase = await createAdminClient()

    // Check if settings table exists
    const { error: checkError } = await supabase
      .from('settings')
      .select('id')
      .limit(1)

    if (!checkError) {
      const { data: existing } = await supabase.from('settings').select('id').limit(1).single()
      if (!existing) {
        await supabase.from('settings').insert({
          site_name: 'DMI Kota Mataram',
          site_description: 'Portal Resmi Dewan Masjid Indonesia Kota Mataram',
          contact_email: 'info@dmikotamataram.org',
          contact_phone: '(0370) 000-000',
          contact_address: 'Jl. Pejanggik, Mataram, Nusa Tenggara Barat 83115',
          footer_text: 'Dibuat dengan ❤️ untuk DMI Kota Mataram',
        })
      }
      return NextResponse.json({ success: true, message: 'Settings table OK' })
    }

    return NextResponse.json({
      success: false,
      error: 'Tabel settings belum ada di database',
      hint: 'Jalankan file MIGRATION_SETTINGS.sql di Supabase SQL Editor lalu refresh'
    }, { status: 500 })
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
