import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/types/supabase'
import type { PartidaImportacao } from '@/schemas/importacao'
import { resolverSlugsJogadores } from './jogadores'

type Cliente = SupabaseClient<Database>

export type ResultadoImportacao =
  | { sucesso: true; partidaId: string }
  | { sucesso: false; erro: string }

export async function importarPartida(
  cliente: Cliente,
  timeId: string,
  dados: PartidaImportacao,
): Promise<ResultadoImportacao> {
  const slugsEventos = dados.eventos.map((e) => e.jogadorId)
  const slugsStats = dados.estatisticas.map((s) => s.jogadorId)
  const todosSlugs = [...slugsEventos, ...slugsStats]

  const resolucao = await resolverSlugsJogadores(cliente, timeId, todosSlugs)

  if (!resolucao.sucesso) {
    const lista = resolucao.slugsInvalidos.join(', ')
    return {
      sucesso: false,
      erro: `Jogadores não encontrados no elenco: ${lista}`,
    }
  }

  const eventosParaRpc = dados.eventos.map((e) => ({
    tipo: e.tipo,
    minutoJogo: e.minutoJogo,
    jogadorId: e.jogadorId,
    descricao: e.descricao,
    lance: e.lance,
  }))

  const statsParaRpc = dados.estatisticas.map((s) => ({
    jogadorId: s.jogadorId,
    minutosJogados: s.minutosJogados,
    nota: s.nota,
    ataque: s.ataque,
    passagem: s.passagem,
    defesa: s.defesa,
    posse: s.posse,
    disciplina: s.disciplina,
  }))

  const { data, error } = await cliente.rpc('importar_partida', {
    p_time_id: timeId,
    p_data: dados.data,
    p_adversario_nome: dados.adversario.nome,
    p_adversario_sigla: dados.adversario.sigla,
    p_adversario_escudo: dados.adversario.escudoUrl,
    p_placar_nos: dados.placar.nos,
    p_placar_adversario: dados.placar.adversario,
    p_resultado: dados.resultado,
    p_local: dados.local,
    p_descricao: dados.descricao,
    p_youtube_video_id: dados.youtubeVideoId,
    p_eventos: eventosParaRpc,
    p_estatisticas: statsParaRpc,
  })

  if (error) {
    return { sucesso: false, erro: error.message }
  }

  return { sucesso: true, partidaId: data as string }
}
