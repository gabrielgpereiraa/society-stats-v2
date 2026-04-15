import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { criarClienteSupabaseServidor } from '@/lib/supabase/servidor'
import { buscarSessaoAdmin } from '@/services/autenticacao'
import { importarPartida } from '@/services/partidas'
import { PartidaImportacaoSchema } from '@/schemas/importacao'

export async function POST(request: NextRequest) {
  const supabase = await criarClienteSupabaseServidor()
  const sessao   = await buscarSessaoAdmin(supabase)

  if (!sessao) {
    return NextResponse.json({ erro: 'Não autorizado' }, { status: 401 })
  }

  let corpo: unknown
  try {
    corpo = await request.json()
  } catch {
    return NextResponse.json({ erro: 'Body inválido — esperado JSON' }, { status: 400 })
  }

  const validacao = PartidaImportacaoSchema.safeParse(corpo)

  if (!validacao.success) {
    const erros = validacao.error.errors.map((e) => {
      const caminho = e.path.join('.') || 'raiz'
      return `${caminho}: ${e.message}`
    })
    return NextResponse.json({ erros }, { status: 422 })
  }

  const resultado = await importarPartida(supabase, sessao.time.id, validacao.data)

  if (!resultado.sucesso) {
    return NextResponse.json({ erro: resultado.erro }, { status: 422 })
  }

  return NextResponse.json({ partidaId: resultado.partidaId }, { status: 201 })
}
