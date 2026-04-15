import { Users } from 'lucide-react'
import { criarClienteSupabaseServidor } from '@/lib/supabase/servidor'
import { buscarSessaoAdmin } from '@/services/autenticacao'
import { buscarJogadoresDoTime } from '@/services/jogadores'
import { PageContainer } from '@/components/layout/PageContainer'
import type { Posicao } from '@/types'

const ORDEM_POSICAO: Record<Posicao, number> = {
  Goleiro:      0,
  Defensor:     1,
  'Meio-campo': 2,
  Atacante:     3,
}

const COR_POSICAO: Record<Posicao, string> = {
  Goleiro:      'text-gol',
  Defensor:     'text-acento',
  'Meio-campo': 'text-slate-300',
  Atacante:     'text-alerta',
}

export default async function PaginaElencoAdmin() {
  const supabase  = await criarClienteSupabaseServidor()
  const sessao    = await buscarSessaoAdmin(supabase)
  const jogadores = await buscarJogadoresDoTime(supabase, sessao!.time.id)

  const ordenados = [...jogadores].sort(
    (a, b) =>
      ORDEM_POSICAO[a.posicao as Posicao] - ORDEM_POSICAO[b.posicao as Posicao] ||
      a.numero - b.numero,
  )

  return (
    <PageContainer>
      <div>
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Users className="h-4 w-4" /><span>Admin · Elenco</span>
        </div>
        <h1 className="font-display text-3xl font-black text-slate-100">Elenco</h1>
        <p className="mt-1 text-slate-400">
          {jogadores.length} atletas cadastrados em {sessao!.time.nome}
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-campo-600/50">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-campo-600/50">
              {['#', 'Apelido', 'Nome', 'Posição', 'Slug'].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ordenados.map((jogador) => (
              <tr key={jogador.id} className="border-b border-campo-700/40 transition-colors hover:bg-campo-700/30">
                <td className="px-4 py-3 font-display font-bold text-slate-500">{jogador.numero}</td>
                <td className="px-4 py-3 font-display font-bold text-slate-100">{jogador.apelido}</td>
                <td className="px-4 py-3 text-slate-400">{jogador.nome}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs font-semibold ${COR_POSICAO[jogador.posicao as Posicao]}`}>
                    {jogador.posicao}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <code className="rounded bg-campo-700 px-1.5 py-0.5 font-mono text-xs text-slate-400">
                    {jogador.slug}
                  </code>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="rounded-xl border border-campo-600/50 bg-campo-800 p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
          Slugs disponíveis para o JSON
        </p>
        <div className="flex flex-wrap gap-1.5">
          {ordenados.map((j) => (
            <code key={j.id} className="rounded bg-campo-700 px-2 py-0.5 font-mono text-xs text-slate-300">
              {j.slug}
            </code>
          ))}
        </div>
      </div>
    </PageContainer>
  )
}
