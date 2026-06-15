# DMI Kota Mataram — Admin Dashboard

Panel administrasi resmi DMI Kota Mataram, dibangun dengan Next.js 14, Supabase, dan Tailwind CSS.

## 🚀 Quick Start

### 1. Clone & Install

```bash
git clone https://github.com/USERNAME/dmikotamataram-admin.git
cd dmikotamataram-admin
npm install
```

### 2. Setup Environment

Salin `.env.example` menjadi `.env.local` lalu isi nilai dari Supabase Dashboard:

```bash
cp .env.example .env.local
```

Edit `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### 3. Jalankan Dev Server

```bash
npm run dev
```

Buka [http://localhost:3001](http://localhost:3001)

---

## 🌐 Deploy ke Vercel

### Cara 1 — Vercel CLI

```bash
npm i -g vercel
vercel login
vercel --prod
```

### Cara 2 — GitHub Integration

1. Push ke GitHub
2. Buka [vercel.com](https://vercel.com) → **New Project**
3. Import repo ini
4. Set Environment Variables di Vercel Dashboard:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
5. Deploy!

---

## 📁 Struktur Project

```
src/
├── app/
│   ├── dashboard/        # Semua halaman dashboard
│   ├── login/            # Halaman login
│   └── api/              # API routes
├── components/
│   ├── layout/           # Sidebar, Header
│   └── features/         # Rich editor, dll
└── lib/
    ├── supabase/         # Supabase client & server
    └── utils.ts
```

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Database**: Supabase (PostgreSQL)
- **Auth**: Supabase Auth
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI, Lucide Icons
- **Animation**: Framer Motion
- **Rich Text**: Tiptap
