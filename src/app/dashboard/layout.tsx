import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Sidebar from '@/components/layout/Sidebar'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('users')
    .select('full_name, role, avatar_url')
    .eq('id', user.id)
    .single()

  const userInfo = {
    email: user.email,
    full_name: profile?.full_name || 'Admin',
    role: profile?.role || 'admin',
  }

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 overflow-hidden">
      <Sidebar user={userInfo} />
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  )
}
