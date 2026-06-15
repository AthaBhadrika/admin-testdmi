import { createAdminClient, createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function PUT(request: Request) {
  try {
    const { id, is_active } = await request.json()

    if (!id) {
      return NextResponse.json({ error: 'ID wajib diisi' }, { status: 400 })
    }

    // Check current user is admin
    const supabaseAuth = await createClient()
    const { data: { user: currentUser } } = await supabaseAuth.auth.getUser()
    
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const adminClient = await createAdminClient()
    
    // Get current user role
    const { data: currentUserData } = await adminClient
      .from('users')
      .select('role')
      .eq('id', currentUser.id)
      .single()

    if (currentUserData?.role !== 'admin') {
      return NextResponse.json({ error: 'Hanya admin yang bisa update user' }, { status: 403 })
    }

    const { error } = await adminClient
      .from('users')
      .update({ is_active })
      .eq('id', id)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json(
      { success: true, message: is_active ? 'Pengguna diaktifkan' : 'Pengguna dinonaktifkan' },
      { status: 200 }
    )
  } catch (error: any) {
    console.error('Update user error:', error)
    return NextResponse.json(
      { error: error.message || 'Gagal update pengguna' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: Request) {
  try {
    const { id } = await request.json()

    if (!id) {
      return NextResponse.json({ error: 'ID wajib diisi' }, { status: 400 })
    }

    // Check current user is admin
    const supabaseAuth = await createClient()
    const { data: { user: currentUser } } = await supabaseAuth.auth.getUser()
    
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const adminClient = await createAdminClient()
    
    // Get current user role
    const { data: currentUserData } = await adminClient
      .from('users')
      .select('role')
      .eq('id', currentUser.id)
      .single()

    if (currentUserData?.role !== 'admin') {
      return NextResponse.json({ error: 'Hanya admin yang bisa menghapus user' }, { status: 403 })
    }

    // Get target user role
    const { data: targetUserData } = await adminClient
      .from('users')
      .select('role')
      .eq('id', id)
      .single()

    // Admin tidak bisa menghapus admin lain
    if (targetUserData?.role === 'admin') {
      return NextResponse.json({ error: 'Tidak bisa menghapus admin lain' }, { status: 403 })
    }

    const { error } = await adminClient
      .from('users')
      .delete()
      .eq('id', id)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json(
      { success: true, message: 'Pengguna dihapus' },
      { status: 200 }
    )
  } catch (error: any) {
    console.error('Delete user error:', error)
    return NextResponse.json(
      { error: error.message || 'Gagal hapus pengguna' },
      { status: 500 }
    )
  }
}
