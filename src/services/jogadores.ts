import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database, JogadorRow } from '@/types/supabase'

type Cliente = SupabaseClient<Database>

export type MapaSlugParaId = Record<string, string>

export type ResultadoResolucaoSlugs =
  | { sucesso: true; mapa: MapaSlugParaId }
  | { sucesso: false; slugsInvalidos: string[] }

export async function resolverSlugsJogadores(
  cliente: Cliente,
  timeId: string,
  slugs: string[],
): Promise<ResultadoResolucaoSlugs> {
  const slugsUnicos = [...new Set(slugs)]

  const { data, error } = await cliente
    .from('jogadores')
    .select('id, slug')
    .eq('time_id', timeId)
    .in('slug', slugsUnicos)

  if (error) {
    return { sucesso: false, slugsInvalidos: slugsUnicos }
  }

  const mapa: MapaSlugParaId = {}
  data.forEach((j) => {
    mapa[j.slug] = j.id
  })

  const slugsInvalidos = slugsUnicos.filter((s) => !mapa[s])

  if (slugsInvalidos.length > 0) {
    return { sucesso: false, slugsInvalidos }
  }

  return { sucesso: true, mapa }
}

export async function buscarJogadoresDoTime(
  cliente: Cliente,
  timeId: string,
): Promise<JogadorRow[]> {
  const { data, error } = await cliente
    .from('jogadores')
    .select('*')
    .eq('time_id', timeId)
    .eq('ativo', true)
    .order('numero', { ascending: true })

  if (error) throw new Error(`Erro ao buscar jogadores: ${error.message}`)

  return data
}
