import Link from 'next/link'
import { Upload, Users, CalendarDays, ArrowRight } from 'lucide-react'
import { criarClienteSupabaseServidor } from '@/lib/supabase/servidor'
import { buscarSessaoAdmin } from '@/services/autenticacao'
import { PageContainer } from '@/components/layout/PageContainer'

export default async function PaginaAdminDashboard() {
  const supabase = await criarClienteSupabaseServidor()
  const sessao   = await buscarSessaoAdmin(supabase)

  const { count: totalPartidas } = await supabase
    .from('partidas')
    .select('*', { count: 'exact', head: true })
    .eq('time_id', sessao!.time.id)

  const { count: totalJogadores } = await supabase
    .from('jogadores')
    .select('*', { count: 'exact', head: true })
    .eq('time_id', sessao!.time.id)
    .eq('ativo', true)

  const atalhos = [
    { href: '/admin/importar', icon: Upload,      titulo: 'Importar partida',  descricao: 'Cole o JSON gerado pela IA para registrar uma nova partida', cor: 'bg-acento/10 text-acento' },
    { href: '/admin/elenco',   icon: Users,       titulo: 'Gerenciar elenco',  descricao: 'Visualize e edite os jogadores cadastrados',                cor: 'bg-campo-700 text-slate-300' },
    { href: '/',               icon: CalendarDays, titulo: 'Ver hub público',  descricao: 'Acesse o hub de estatísticas como os jogadores veem',       cor: 'bg-campo-700 text-slate-300' },
  ]

  return (
    <PageContainer>
      <div>
        <p className="text-sm font-medium uppercase tracking-wider text-slate-500">Painel administrativo</p>
        <h1 className="font-display text-3xl font-black text-slate-100">{sessao!.time.nome}</h1>
        <p className="mt-1 text-slate-400">Bem-vindo, {sessao!.perfil.nome ?? 'administrador'}</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-campo-600/50 bg-campo-800 p-4">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-slate-500" />
            <span className="text-xs font-medium uppercase tracking-wider text-slate-500">Partidas</span>
          </div>
          <p className="mt-2 font-display text-3xl font-black text-slate-100">{totalPartidas ?? 0}</p>
        </div>
        <div className="rounded-xl border border-campo-600/50 bg-campo-800 p-4">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-slate-500" />
            <span className="text-xs font-medium uppercase tracking-wider text-slate-500">Jogadores</span>
          </div>
          <p className="mt-2 font-display text-3xl font-black text-slate-100">{totalJogadores ?? 0}</p>
        </div>
      </div>

      <section>
        <h2 className="mb-3 font-display text-lg font-bold text-slate-100">Ações rápidas</h2>
        <div className="space-y-2">
          {atalhos.map((item) => (
            <Link key={item.href} href={item.href}>
              <div className="flex cursor-pointer items-center gap-4 rounded-xl border border-campo-600/50 bg-campo-800 p-4 transition-all hover:border-campo-500">
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${item.cor}`}>
                  <item.icon className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-display font-bold text-slate-100">{item.titulo}</p>
                  <p className="text-xs text-slate-500">{item.descricao}</p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-slate-600" />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </PageContainer>
  )
}
