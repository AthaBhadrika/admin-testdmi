import { createAdminClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createAdminClient()

    const { data, error } = await supabase
      .from('organisasi_struktur')
      .select('*')
      .eq('id', params.id)
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json(data)
  } catch (error: any) {
    console.error('Fetch error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to fetch' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const formData = await request.formData()
    const judul = formData.get('judul') as string
    const deskripsi = formData.get('deskripsi') as string
    const file = formData.get('file') as File

    if (!judul) {
      return NextResponse.json(
        { error: 'Judul wajib diisi' },
        { status: 400 }
      )
    }

    const supabase = await createAdminClient()

    // Get current data
    const { data: currentData } = await supabase
      .from('organisasi_struktur')
      .select('file_path')
      .eq('id', params.id)
      .single()

    let filePath = currentData?.file_path
    let fileUrl = null

    // Handle new file upload
    if (file && file.size > 0) {
      try {
        // Delete old file if exists
        if (currentData?.file_path) {
          await supabase.storage
            .from('uploads')
            .remove([currentData.file_path])
        }

        const fileName = `${Date.now()}-${file.name}`
        filePath = `organisasi/${fileName}`

        const { error: uploadError } = await supabase.storage
          .from('uploads')
          .upload(filePath, file)

        if (uploadError) {
          console.warn(`Upload warning: ${uploadError.message}`)
          // Keep old path if new upload fails
          filePath = currentData?.file_path
          fileUrl = null
        } else {
          const { data: { publicUrl } } = supabase.storage
            .from('uploads')
            .getPublicUrl(filePath)
          fileUrl = publicUrl
        }
      } catch (err) {
        console.warn('File upload error:', err)
        // Keep old path, continue anyway
        filePath = currentData?.file_path
      }
    }

    const updateData: any = {
      judul,
      deskripsi: deskripsi || null,
      updated_at: new Date().toISOString()
    }

    if (fileUrl) {
      updateData.file_url = fileUrl
      updateData.file_path = filePath
    }

    const { data, error } = await supabase
      .from('organisasi_struktur')
      .update(updateData)
      .eq('id', params.id)
      .select()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json(data[0])
  } catch (error: any) {
    console.error('Update error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to update' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createAdminClient()

    // Get file path to delete
    const { data: organisasi } = await supabase
      .from('organisasi_struktur')
      .select('file_path')
      .eq('id', params.id)
      .single()

    // Delete file from storage
    if (organisasi?.file_path) {
      try {
        await supabase.storage
          .from('uploads')
          .remove([organisasi.file_path])
      } catch (err) {
        console.warn('File deletion warning:', err)
        // Continue anyway
      }
    }

    // Delete from database (cascade will delete anggota)
    const { error } = await supabase
      .from('organisasi_struktur')
      .delete()
      .eq('id', params.id)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Delete error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to delete' },
      { status: 500 }
    )
  }
}
