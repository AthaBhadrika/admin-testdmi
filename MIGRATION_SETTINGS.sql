-- ============================================================
-- MIGRATION: Buat tabel 'settings' yang konsisten
-- Jalankan di Supabase SQL Editor
-- ============================================================

-- 1. Hapus tabel lama jika ada (pilih salah satu)
DROP TABLE IF EXISTS public.site_settings;

-- 2. Buat tabel settings
CREATE TABLE IF NOT EXISTS public.settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_name VARCHAR(255) NOT NULL DEFAULT 'DMI Kota Mataram',
  site_description TEXT DEFAULT 'Portal Resmi Dewan Masjid Indonesia Kota Mataram',
  contact_email VARCHAR(255) DEFAULT 'info@dmikotamataram.com',
  contact_phone VARCHAR(100) DEFAULT '(0370) 000-000',
  contact_whatsapp VARCHAR(100) DEFAULT NULL,
  contact_address TEXT DEFAULT 'Jl. Pejanggik, Mataram, Nusa Tenggara Barat 83115',
  social_facebook VARCHAR(500) DEFAULT NULL,
  social_instagram VARCHAR(500) DEFAULT NULL,
  social_youtube VARCHAR(500) DEFAULT NULL,
  social_twitter VARCHAR(500) DEFAULT NULL,
  footer_text TEXT DEFAULT 'Dibuat dengan ❤️ untuk DMI Kota Mataram',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Insert data default jika belum ada
INSERT INTO public.settings (
  site_name, site_description, contact_email, contact_phone,
  contact_address, footer_text
)
SELECT 
  'DMI Kota Mataram',
  'Portal Resmi Dewan Masjid Indonesia Kota Mataram',
  'info@dmikotamataram.com',
  '(0370) 000-000',
  'Jl. Pejanggik, Mataram, Nusa Tenggara Barat 83115',
  'Dibuat dengan ❤️ untuk DMI Kota Mataram'
WHERE NOT EXISTS (SELECT 1 FROM public.settings LIMIT 1);

-- 4. Enable Row Level Security
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;

-- 5. Policy: Semua orang bisa baca settings (untuk website publik)
DROP POLICY IF EXISTS "settings_public_read" ON public.settings;
CREATE POLICY "settings_public_read"
  ON public.settings FOR SELECT
  USING (true);

-- 6. Policy: Hanya authenticated user (admin) yang bisa update/insert
DROP POLICY IF EXISTS "settings_admin_write" ON public.settings;
CREATE POLICY "settings_admin_write"
  ON public.settings FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- 7. Enable Realtime agar website langsung update saat admin simpan
ALTER PUBLICATION supabase_realtime ADD TABLE public.settings;

-- Verifikasi
SELECT * FROM public.settings;

-- ============================================================
-- MIGRATION: Buat tabel 'contacts' untuk pesan masuk
-- ============================================================
CREATE TABLE IF NOT EXISTS public.contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(100) DEFAULT NULL,
  subject VARCHAR(500) NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  replied_at TIMESTAMPTZ DEFAULT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;

-- Hanya admin (authenticated) yang bisa baca pesan masuk
DROP POLICY IF EXISTS "contacts_admin_read" ON public.contacts;
CREATE POLICY "contacts_admin_read"
  ON public.contacts FOR SELECT
  TO authenticated
  USING (true);

-- Siapa saja bisa insert (kirim pesan dari website)
DROP POLICY IF EXISTS "contacts_public_insert" ON public.contacts;
CREATE POLICY "contacts_public_insert"
  ON public.contacts FOR INSERT
  WITH CHECK (true);

-- Admin bisa update (mark as read)
DROP POLICY IF EXISTS "contacts_admin_update" ON public.contacts;
CREATE POLICY "contacts_admin_update"
  ON public.contacts FOR UPDATE
  TO authenticated
  USING (true);

-- Enable realtime untuk notif pesan masuk di dashboard admin
ALTER PUBLICATION supabase_realtime ADD TABLE public.contacts;

-- Verifikasi
SELECT 'contacts table ready' as status;
