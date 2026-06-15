-- Create sambutan_ketua table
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

-- Create organisasi_struktur table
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

-- Create organisasi_anggota table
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

-- Enable RLS
ALTER TABLE sambutan_ketua ENABLE ROW LEVEL SECURITY;
ALTER TABLE organisasi_struktur ENABLE ROW LEVEL SECURITY;
ALTER TABLE organisasi_anggota ENABLE ROW LEVEL SECURITY;

-- RLS Policies for sambutan_ketua
CREATE POLICY "Everyone can view published sambutan" ON sambutan_ketua
  FOR SELECT USING (is_published = true);

CREATE POLICY "Editor and admin can insert sambutan" ON sambutan_ketua
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role IN ('admin', 'editor')
      AND users.is_active = true
    )
  );

CREATE POLICY "Editor and admin can update their own sambutan" ON sambutan_ketua
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role IN ('admin', 'editor')
      AND users.is_active = true
    )
  );

CREATE POLICY "Editor and admin can delete sambutan" ON sambutan_ketua
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role IN ('admin', 'editor')
      AND users.is_active = true
    )
  );

-- RLS Policies for organisasi_struktur
CREATE POLICY "Everyone can view published organisasi" ON organisasi_struktur
  FOR SELECT USING (is_published = true);

CREATE POLICY "Editor and admin can insert organisasi" ON organisasi_struktur
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role IN ('admin', 'editor')
      AND users.is_active = true
    )
  );

CREATE POLICY "Editor and admin can update organisasi" ON organisasi_struktur
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role IN ('admin', 'editor')
      AND users.is_active = true
    )
  );

CREATE POLICY "Editor and admin can delete organisasi" ON organisasi_struktur
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role IN ('admin', 'editor')
      AND users.is_active = true
    )
  );

-- RLS Policies for organisasi_anggota
CREATE POLICY "Everyone can view anggota" ON organisasi_anggota
  FOR SELECT USING (true);

CREATE POLICY "Editor and admin can insert anggota" ON organisasi_anggota
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role IN ('admin', 'editor')
      AND users.is_active = true
    )
  );

CREATE POLICY "Editor and admin can update anggota" ON organisasi_anggota
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role IN ('admin', 'editor')
      AND users.is_active = true
    )
  );

CREATE POLICY "Editor and admin can delete anggota" ON organisasi_anggota
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role IN ('admin', 'editor')
      AND users.is_active = true
    )
  );
