import { createAdminClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  try {
    const supabase = await createAdminClient()

    const { data, error } = await supabase
      .from('sambutan_ketua')
      .select('*')
      .eq('is_published', true)
      .order('created_at', { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json(data)
  } catch (error: any) {
    console.error('Fetch sambutan error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to fetch sambutan' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const { judul, konten } = await request.json()

    if (!judul || !konten) {
      return NextResponse.json(
        { error: 'Judul dan konten wajib diisi' },
        { status: 400 }
      )
    }

    const supabase = await createAdminClient()
    
    // Get first user from database
    const { data: firstUser } = await supabase
      .from('users')
      .select('id')
      .limit(1)
      .single()
    
    const userId = firstUser?.id
    
    if (!userId) {
      return NextResponse.json(
        { error: 'Tidak ada user di database' },
        { status: 400 }
      )
    }

    const { data, error } = await supabase
      .from('sambutan_ketua')
      .insert({
        judul,
        konten,
        created_by: userId,
        is_published: true
      })
      .select()

    if (error) {
      console.error('Insert error:', error)
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json(data[0], { status: 201 })
  } catch (error: any) {
    console.error('Create sambutan error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to create sambutan' },
      { status: 500 }
    )
  }
}
