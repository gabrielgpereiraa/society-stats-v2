import { redirect } from 'next/navigation'
import Link from 'next/link'
import { LayoutDashboard, Upload, Users, Shirt } from 'lucide-react'
import { criarClienteSupabaseServidor } from '@/lib/supabase/servidor'
import { buscarSessaoAdmin } from '@/services/autenticacao'
import { BotaoSair } from './components/BotaoSair'

interface ItemNavAdmin {
  href:  string
  label: string
  icon:  React.ComponentType<{ className?: string }>
}

const ITENS_NAV: ItemNavAdmin[] = [
  { href: '/admin',          label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/importar', label: 'Importar',  icon: Upload },
  { href: '/admin/elenco',   label: 'Elenco',    icon: Users },
]

export default async function LayoutAdmin({ children }: { children: React.ReactNode }) {
  const supabase = await criarClienteSupabaseServidor()
  const sessao   = await buscarSessaoAdmin(supabase)

  if (!sessao) redirect('/auth/login')

  return (
    <div className="flex min-h-screen bg-campo-950">
      <aside className="fixed left-0 top-0 z-40 flex h-screen w-56 flex-col border-r border-campo-600/40 bg-campo-900">
        <div className="flex items-center gap-3 px-4 py-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-acento-gradient">
            <Shirt className="h-4 w-4 text-campo-950" />
          </div>
          <div>
            <p className="font-display text-xs font-black uppercase tracking-widest text-slate-100">Admin</p>
            <p className="text-xs font-medium text-acento">{sessao.time.nome}</p>
          </div>
        </div>

        <div className="mx-4 h-px bg-campo-600/40" />

        <nav className="flex-1 space-y-0.5 px-3 py-4">
          <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Gestão</p>
          {ITENS_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-400 transition-all hover:bg-campo-700/50 hover:text-slate-100"
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="border-t border-campo-600/40 px-4 py-4">
          <p className="text-xs font-semibold text-slate-300">{sessao.perfil.nome ?? 'Administrador'}</p>
          <p className="mb-3 text-xs text-slate-600">{sessao.time.nome}</p>
          <BotaoSair />
        </div>
      </aside>

      <main className="ml-56 flex-1 min-w-0">{children}</main>
    </div>
  )
}
