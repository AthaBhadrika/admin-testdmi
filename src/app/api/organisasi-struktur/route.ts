import { createAdminClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  try {
    const supabase = await createAdminClient()

    const { data, error } = await supabase
      .from('organisasi_struktur')
      .select('*')
      .eq('is_published', true)
      .order('created_at', { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json(data)
  } catch (error: any) {
    console.error('Fetch organisasi error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to fetch organisasi' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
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

    let filePath = null
    let fileUrl = null

    // Upload file if provided
    if (file && file.size > 0) {
      try {
        const fileName = `${Date.now()}-${file.name}`
        filePath = `organisasi/${fileName}`

        const { error: uploadError } = await supabase.storage
          .from('uploads')
          .upload(filePath, file)

        if (uploadError) {
          console.warn(`Upload warning: ${uploadError.message}`)
          // Don't fail, just continue without the file
          filePath = null
          fileUrl = null
        } else {
          const { data: { publicUrl } } = supabase.storage
            .from('uploads')
            .getPublicUrl(filePath)
          fileUrl = publicUrl
        }
      } catch (err) {
        console.warn('File upload error:', err)
        // Continue anyway, file upload is optional
      }
    }

    const { data, error } = await supabase
      .from('organisasi_struktur')
      .insert({
        judul,
        deskripsi: deskripsi || null,
        file_url: fileUrl,
        file_path: filePath,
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
    console.error('Create organisasi error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to create organisasi' },
      { status: 500 }
    )
  }
}
