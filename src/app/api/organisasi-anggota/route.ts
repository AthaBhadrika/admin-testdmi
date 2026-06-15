import { createAdminClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  try {
    const supabase = await createAdminClient()

    const { data, error } = await supabase
      .from('organisasi_anggota')
      .select('*')
      .order('urutan', { ascending: true })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json(data)
  } catch (error: any) {
    console.error('Fetch anggota error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to fetch anggota' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const struktur_id = formData.get('struktur_id') as string
    const nama = formData.get('nama') as string
    const posisi = formData.get('posisi') as string
    const urutan = parseInt(formData.get('urutan') as string) || 0
    const file = formData.get('file') as File

    if (!struktur_id || !nama || !posisi) {
      return NextResponse.json(
        { error: 'Struktur ID, nama, dan posisi wajib diisi' },
        { status: 400 }
      )
    }

    const supabase = await createAdminClient()
    const userId = request.headers.get('x-user-id')

    // Check authorization
    const { data: userRole } = await supabase
      .from('users')
      .select('role')
      .eq('id', userId)
      .single()

    if (!userRole || !['admin', 'editor'].includes(userRole.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    let fotoPath = null
    let fotoUrl = null

    // Upload file if provided
    if (file && file.size > 0) {
      try {
        const fileName = `${Date.now()}-${file.name}`
        fotoPath = `anggota/${fileName}`

        const { error: uploadError } = await supabase.storage
          .from('uploads')
          .upload(fotoPath, file)

        if (uploadError) {
          console.warn(`Upload warning: ${uploadError.message}`)
          // Don't fail, just continue without the file
          fotoPath = null
          fotoUrl = null
        } else {
          const { data: { publicUrl } } = supabase.storage
            .from('uploads')
            .getPublicUrl(fotoPath)
          fotoUrl = publicUrl
        }
      } catch (err) {
        console.warn('File upload error:', err)
        // Continue anyway, file upload is optional
      }
    }

    const { data, error } = await supabase
      .from('organisasi_anggota')
      .insert({
        struktur_id,
        nama,
        posisi,
        foto_url: fotoUrl,
        foto_path: fotoPath,
        urutan
      })
      .select()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json(data[0], { status: 201 })
  } catch (error: any) {
    console.error('Create anggota error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to create anggota' },
      { status: 500 }
    )
  }
}

export async function PUT(request: Request) {
  try {
    const formData = await request.formData()
    const id = formData.get('id') as string
    const nama = formData.get('nama') as string
    const posisi = formData.get('posisi') as string
    const urutan = parseInt(formData.get('urutan') as string) || 0
    const file = formData.get('file') as File

    if (!id || !nama || !posisi) {
      return NextResponse.json(
        { error: 'ID, nama, dan posisi wajib diisi' },
        { status: 400 }
      )
    }

    const supabase = await createAdminClient()

    // Get current data
    const { data: currentData } = await supabase
      .from('organisasi_anggota')
      .select('foto_path')
      .eq('id', id)
      .single()

    let fotoPath = currentData?.foto_path
    let fotoUrl = null

    // Handle new file upload
    if (file && file.size > 0) {
      try {
        if (currentData?.foto_path) {
          await supabase.storage
            .from('uploads')
            .remove([currentData.foto_path])
        }

        const fileName = `${Date.now()}-${file.name}`
        fotoPath = `anggota/${fileName}`

        const { error: uploadError } = await supabase.storage
          .from('uploads')
          .upload(fotoPath, file)

        if (uploadError) {
          console.warn(`Upload warning: ${uploadError.message}`)
          // Keep old path if new upload fails
          fotoPath = currentData?.foto_path
          fotoUrl = null
        } else {
          const { data: { publicUrl } } = supabase.storage
            .from('uploads')
            .getPublicUrl(fotoPath)
          fotoUrl = publicUrl
        }
      } catch (err) {
        console.warn('File upload error:', err)
        // Keep old path, continue anyway
        fotoPath = currentData?.foto_path
      }
    }

    const updateData: any = {
      nama,
      posisi,
      urutan,
      updated_at: new Date().toISOString()
    }

    if (fotoUrl) {
      updateData.foto_url = fotoUrl
      updateData.foto_path = fotoPath
    }

    const { data, error } = await supabase
      .from('organisasi_anggota')
      .update(updateData)
      .eq('id', id)
      .select()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json(data[0])
  } catch (error: any) {
    console.error('Update anggota error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to update anggota' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: Request) {
  try {
    const { id } = await request.json()

    if (!id) {
      return NextResponse.json(
        { error: 'ID wajib diisi' },
        { status: 400 }
      )
    }

    const supabase = await createAdminClient()

    // Get file path
    const { data: anggota } = await supabase
      .from('organisasi_anggota')
      .select('foto_path')
      .eq('id', id)
      .single()

    // Delete file
    if (anggota?.foto_path) {
      try {
        await supabase.storage
          .from('uploads')
          .remove([anggota.foto_path])
      } catch (err) {
        console.warn('File deletion warning:', err)
        // Continue anyway
      }
    }

    // Delete from database
    const { error } = await supabase
      .from('organisasi_anggota')
      .delete()
      .eq('id', id)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Delete anggota error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to delete anggota' },
      { status: 500 }
    )
  }
}
