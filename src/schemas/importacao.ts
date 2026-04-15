import { z } from 'zod'

const LanceSchema = z.object({
  videoId:      z.string().min(1, 'videoId obrigatório'),
  startSeconds: z.number().int().nonnegative('startSeconds deve ser >= 0'),
  endSeconds:   z.number().int().nonnegative('endSeconds deve ser >= 0'),
})

const EventoSchema = z.object({
  tipo: z.enum([
    'gol',
    'assistencia',
    'gol_contra',
    'penalti_convertido',
    'penalti_perdido',
    'penalti_sofrido',
    'cartao_amarelo',
    'cartao_vermelho',
  ]),
  minutoJogo: z.number().int().nonnegative('minuto deve ser >= 0'),
  jogadorId:  z.string().min(1, 'jogadorId (slug) obrigatório'),
  descricao:  z.string().min(1, 'descrição obrigatória'),
  lance:      LanceSchema.nullable(),
})

const AtaqueSchema = z.object({
  gols:              z.number().int().nonnegative(),
  assistencias:      z.number().int().nonnegative(),
  finalizacoesNoGol: z.number().int().nonnegative(),
  finalizacoesTotal: z.number().int().nonnegative(),
  golContra:         z.number().int().nonnegative(),
  penaltiConvertido: z.number().int().nonnegative(),
  penaltiPerdido:    z.number().int().nonnegative(),
})

const PassagemSchema = z.object({
  passesCompletos:      z.number().int().nonnegative(),
  passesTotal:          z.number().int().nonnegative(),
  cruzamentosCompletos: z.number().int().nonnegative(),
  cruzamentosTotal:     z.number().int().nonnegative(),
})

const DefesaSchema = z.object({
  interceptacoes: z.number().int().nonnegative(),
  cortes:         z.number().int().nonnegative(),
  desarmes:       z.number().int().nonnegative(),
  bloqueios:      z.number().int().nonnegative(),
  defesasGoleiro: z.number().int().nonnegative(),
})

const PosseSchema = z.object({
  bolasGanhas:      z.number().int().nonnegative(),
  bolasPerdidas:    z.number().int().nonnegative(),
  driblesCompletos: z.number().int().nonnegative(),
  driblesTotais:    z.number().int().nonnegative(),
  dividasGanhas:    z.number().int().nonnegative(),
  dividasPerdidas:  z.number().int().nonnegative(),
})

const DisciplinaSchema = z.object({
  cartoesAmarelos:  z.number().int().nonnegative(),
  cartoesVermelhos: z.number().int().nonnegative(),
  faltasCometidas:  z.number().int().nonnegative(),
  faltasSofridas:   z.number().int().nonnegative(),
  penaltiCometido:  z.number().int().nonnegative(),
  penaltiSofrido:   z.number().int().nonnegative(),
})

const EstatisticasJogadorSchema = z.object({
  jogadorId:      z.string().min(1, 'jogadorId (slug) obrigatório'),
  minutosJogados: z.number().int().nonnegative(),
  nota:           z.number().min(4.5).max(9.9),
  ataque:         AtaqueSchema,
  passagem:       PassagemSchema,
  defesa:         DefesaSchema,
  posse:          PosseSchema,
  disciplina:     DisciplinaSchema,
})

export const PartidaImportacaoSchema = z.object({
  data: z.string().datetime({ message: 'data deve estar no formato ISO 8601' }),
  adversario: z.object({
    nome:      z.string().min(1, 'nome do adversário obrigatório'),
    sigla:     z.string().min(1).max(5, 'sigla deve ter no máximo 5 caracteres'),
    escudoUrl: z.string().url('escudoUrl inválido').nullable(),
  }),
  placar: z.object({
    nos:        z.number().int().nonnegative(),
    adversario: z.number().int().nonnegative(),
  }),
  resultado:      z.enum(['vitoria', 'derrota', 'empate']),
  local:          z.string().min(1, 'local obrigatório'),
  descricao:      z.string().nullable(),
  youtubeVideoId: z.string().nullable(),
  eventos:        z.array(EventoSchema),
  estatisticas:   z.array(EstatisticasJogadorSchema).min(1, 'ao menos um jogador deve ter estatísticas'),
})

export type PartidaImportacao      = z.infer<typeof PartidaImportacaoSchema>
export type EventoImportacao       = z.infer<typeof EventoSchema>
export type EstatisticasImportacao = z.infer<typeof EstatisticasJogadorSchema>
export type LanceImportacao        = z.infer<typeof LanceSchema>

export type ResultadoValidacao =
  | { sucesso: true; dados: PartidaImportacao }
  | { sucesso: false; erros: string[] }

export function validarPartidaImportacao(json: string): ResultadoValidacao {
  let parsed: unknown

  try {
    parsed = JSON.parse(json)
  } catch {
    return { sucesso: false, erros: ['JSON inválido — verifique a sintaxe'] }
  }

  const resultado = PartidaImportacaoSchema.safeParse(parsed)

  if (!resultado.success) {
    const erros = resultado.error.errors.map((e) => {
      const caminho = e.path.join('.') || 'raiz'
      return `${caminho}: ${e.message}`
    })
    return { sucesso: false, erros }
  }

  return { sucesso: true, dados: resultado.data }
}
