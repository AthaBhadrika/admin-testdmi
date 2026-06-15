import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    // Use service role key for admin access
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    )

    const email = 'admindmikota@gmail.com'
    const password = 'Admin@123'

    // Check if user already exists
    const { data: existingUsers } = await supabase.auth.admin.listUsers()
    const userExists = existingUsers?.users?.some((u) => u.email === email)

    if (userExists) {
      return NextResponse.json({
        success: true,
        message: 'User sudah ada',
      })
    }

    // Create auth user
    const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    })

    if (authError) {
      return NextResponse.json(
        { success: false, error: authError.message },
        { status: 400 }
      )
    }

    // Explicitly set password again to ensure it's saved
    const { error: updateError } = await supabase.auth.admin.updateUserById(
      authUser.user.id,
      { password }
    )

    if (updateError) {
      return NextResponse.json(
        { success: false, error: updateError.message },
        { status: 400 }
      )
    }

    // Add to users table (if not exists)
    const { data: existingProfile } = await supabase
      .from('users')
      .select('id')
      .eq('id', authUser.user.id)
      .single()

    if (!existingProfile) {
      const { error: profileError } = await supabase.from('users').insert({
        id: authUser.user.id,
        email: authUser.user.email,
        full_name: 'Administrator DMI',
        role: 'super_admin',
      })

      if (profileError) {
        return NextResponse.json(
          { success: false, error: profileError.message },
          { status: 400 }
        )
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Admin user dibuat berhasil!',
      user: {
        email,
        password,
      },
    })
  } catch (error) {
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    )
  }
}
