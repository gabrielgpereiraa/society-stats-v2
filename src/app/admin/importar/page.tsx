import { Upload } from 'lucide-react'
import { PageContainer } from '@/components/layout/PageContainer'
import { OrquestradorImportacao } from '@/features/admin/importar/components/OrquestradorImportacao'

export default function PaginaImportarPartida() {
  return (
    <PageContainer className="max-w-2xl">
      <div>
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Upload className="h-4 w-4" />
          <span>Admin · Importar partida</span>
        </div>
        <h1 className="font-display text-3xl font-black text-slate-100">Importar partida</h1>
        <p className="mt-1 text-slate-400">Cole o JSON gerado pela IA, valide e confirme para registrar.</p>
      </div>

      <InstrucoesFormato />

      <OrquestradorImportacao />
    </PageContainer>
  )
}

function InstrucoesFormato() {
  return (
    <details className="group rounded-xl border border-campo-600/50 bg-campo-800">
      <summary className="flex cursor-pointer items-center justify-between px-4 py-3 text-sm font-medium text-slate-400 hover:text-slate-200">
        <span>Ver formato esperado do JSON</span>
        <span className="transition-transform group-open:rotate-180">▾</span>
      </summary>
      <div className="border-t border-campo-600/50 px-4 py-4">
        <p className="mb-3 text-xs text-slate-500">
          O campo{' '}
          <code className="rounded bg-campo-700 px-1 py-0.5 text-slate-300">jogadorId</code>{' '}
          deve ser o slug do jogador (ex:{' '}
          <code className="rounded bg-campo-700 px-1 py-0.5 text-slate-300">marrom</code>,{' '}
          <code className="rounded bg-campo-700 px-1 py-0.5 text-slate-300">chris</code>).
          Consulte a página de Elenco para ver todos os slugs disponíveis.
        </p>
        <pre className="overflow-x-auto rounded-lg bg-campo-900 p-3 font-mono text-xs text-slate-400 scrollbar-thin">
{`{
  "data": "2026-04-08T21:30:00Z",
  "adversario": {
    "nome": "Nome do Adversário",
    "sigla": "ADV",
    "escudoUrl": null
  },
  "placar": { "nos": 3, "adversario": 3 },
  "resultado": "vitoria" | "derrota" | "empate",
  "local": "Nome da Arena",
  "descricao": "Descrição opcional" | null,
  "youtubeVideoId": "idDoVideo" | null,
  "eventos": [
    {
      "tipo": "gol",
      "minutoJogo": 9,
      "jogadorId": "chris",
      "descricao": "Gol de falta",
      "lance": {
        "videoId": "rmBw6lTyOg8",
        "startSeconds": 6590,
        "endSeconds": 6625
      }
    }
  ],
  "estatisticas": [
    {
      "jogadorId": "marrom",
      "minutosJogados": 50,
      "nota": 7.2,
      "ataque": { "gols": 0, "assistencias": 0,
        "finalizacoesNoGol": 0, "finalizacoesTotal": 0,
        "golContra": 0, "penaltiConvertido": 0,
        "penaltiPerdido": 0 },
      "passagem": { "passesCompletos": 15,
        "passesTotal": 20, "cruzamentosCompletos": 0,
        "cruzamentosTotal": 0 },
      "defesa": { "interceptacoes": 6, "cortes": 2,
        "desarmes": 0, "bloqueios": 0,
        "defesasGoleiro": 0 },
      "posse": { "bolasGanhas": 0, "bolasPerdidas": 3,
        "driblesCompletos": 0, "driblesTotais": 0,
        "dividasGanhas": 0, "dividasPerdidas": 0 },
      "disciplina": { "cartoesAmarelos": 0,
        "cartoesVermelhos": 0, "faltasCometidas": 0,
        "faltasSofridas": 0, "penaltiCometido": 0,
        "penaltiSofrido": 0 }
    }
  ]
}`}
        </pre>
      </div>
    </details>
  )
}
