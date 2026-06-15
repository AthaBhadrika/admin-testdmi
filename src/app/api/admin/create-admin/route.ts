import { createAdminClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const { email, password, full_name } = await request.json()

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email dan password wajib diisi' },
        { status: 400 }
      )
    }

    const supabase = await createAdminClient()

    // Try to create auth user
    let userId: string | null = null
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    })

    if (authError) {
      // If user already exists, try to get their ID from users table
      if (authError.message?.includes('already') || authError.code === 'email_exists') {
        const { data: existingUser, error: getUserError } = await supabase
          .from('users')
          .select('id')
          .eq('email', email)
          .single()
        
        if (getUserError || !existingUser) {
          return NextResponse.json(
            { error: `User exists in auth but not in database: ${getUserError?.message || 'Unknown error'}` },
            { status: 400 }
          )
        }
        userId = existingUser.id
      } else {
        console.error('Auth creation error:', JSON.stringify(authError))
        return NextResponse.json(
          { error: `Auth error: ${authError.message}`, details: authError },
          { status: 400 }
        )
      }
    } else if (authData.user?.id) {
      userId = authData.user.id
    } else {
      return NextResponse.json(
        { error: 'User ID tidak ditemukan' },
        { status: 400 }
      )
    }

    // Upsert user record as admin
    const { error: upsertError } = await supabase
      .from('users')
      .upsert({
        id: userId,
        email,
        full_name: full_name || email.split('@')[0],
        role: 'admin',
        is_active: true,
      }, { onConflict: 'id' })

    if (upsertError) {
      console.error('Database upsert error:', JSON.stringify(upsertError))
      return NextResponse.json(
        { error: `Database error: ${upsertError.message}`, details: upsertError },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { 
        success: true, 
        message: `Admin ${full_name || email} berhasil dibuat`,
        userId
      },
      { status: 201 }
    )
  } catch (error: any) {
    console.error('Create admin error:', error)
    return NextResponse.json(
      { error: error.message || 'Gagal membuat admin' },
      { status: 500 }
    )
  }
}
