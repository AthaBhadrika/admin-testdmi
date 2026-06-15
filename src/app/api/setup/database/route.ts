import { createAdminClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const supabase = await createAdminClient()

    // Create sambutan_ketua table
    const { error: error1 } = await supabase.rpc('exec_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS sambutan_ketua (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          judul VARCHAR(255) NOT NULL,
          konten TEXT NOT NULL,
          created_by UUID NOT NULL REFERENCES auth.users(id),
          created_at TIMESTAMP DEFAULT NOW(),
          updated_at TIMESTAMP DEFAULT NOW(),
          is_published BOOLEAN DEFAULT true
        );

        CREATE INDEX IF NOT EXISTS idx_sambutan_ketua_created_at ON sambutan_ketua(created_at DESC);
      `
    })

    if (error1 && !error1.message?.includes('already exists')) {
      console.error('Sambutan ketua table error:', error1)
    }

    // Create organisasi_struktur table
    const { error: error2 } = await supabase.rpc('exec_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS organisasi_struktur (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          judul VARCHAR(255) NOT NULL,
          deskripsi TEXT,
          file_url VARCHAR(500),
          file_path VARCHAR(500),
          created_by UUID NOT NULL REFERENCES auth.users(id),
          created_at TIMESTAMP DEFAULT NOW(),
          updated_at TIMESTAMP DEFAULT NOW(),
          is_published BOOLEAN DEFAULT true
        );

        CREATE INDEX IF NOT EXISTS idx_organisasi_struktur_created_at ON organisasi_struktur(created_at DESC);
      `
    })

    if (error2 && !error2.message?.includes('already exists')) {
      console.error('Organisasi struktur table error:', error2)
    }

    // Create organisasi_anggota table
    const { error: error3 } = await supabase.rpc('exec_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS organisasi_anggota (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          struktur_id UUID NOT NULL REFERENCES organisasi_struktur(id) ON DELETE CASCADE,
          nama VARCHAR(255) NOT NULL,
          posisi VARCHAR(255) NOT NULL,
          foto_url VARCHAR(500),
          foto_path VARCHAR(500),
          urutan INT DEFAULT 0,
          created_at TIMESTAMP DEFAULT NOW(),
          updated_at TIMESTAMP DEFAULT NOW()
        );

        CREATE INDEX IF NOT EXISTS idx_organisasi_anggota_struktur_id ON organisasi_anggota(struktur_id);
        CREATE INDEX IF NOT EXISTS idx_organisasi_anggota_urutan ON organisasi_anggota(urutan);
      `
    })

    if (error3 && !error3.message?.includes('already exists')) {
      console.error('Organisasi anggota table error:', error3)
    }

    return NextResponse.json({
      success: true,
      message: 'Database tables created/verified successfully'
    }, { status: 201 })

  } catch (error: any) {
    console.error('Setup error:', error)
    return NextResponse.json({
      error: error.message || 'Setup failed',
      details: error
    }, { status: 500 })
  }
}
