'use client'

import Link from 'next/link'
import { CheckCircle2, XCircle, ArrowRight, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function StatusSucesso({ partidaId, onNova }: { partidaId: string; onNova: () => void }) {
  return (
    <div className="space-y-5">
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-acento/30 bg-acento-muted p-8 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-acento/20">
          <CheckCircle2 className="h-7 w-7 text-acento" />
        </div>
        <div>
          <p className="font-display text-xl font-black text-slate-100">Partida importada!</p>
          <p className="mt-1 text-sm text-slate-400">Todos os dados foram persistidos com sucesso.</p>
        </div>
        <p className="font-mono text-xs text-slate-600">ID: {partidaId}</p>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button variant="outline" onClick={onNova} className="flex-1 gap-2">
          <RotateCcw className="h-4 w-4" /> Importar outra partida
        </Button>
        <Link href="/partidas" className="flex-1">
          <Button className="w-full gap-2">Ver partidas <ArrowRight className="h-4 w-4" /></Button>
        </Link>
      </div>
    </div>
  )
}

export function StatusErroEnvio({ mensagem, onTentar }: { mensagem: string; onTentar: () => void }) {
  return (
    <div className="space-y-5">
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-alerta/30 bg-alerta-muted p-8 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-alerta/20">
          <XCircle className="h-7 w-7 text-alerta" />
        </div>
        <div>
          <p className="font-display text-xl font-black text-slate-100">Falha na importação</p>
          <p className="mt-1 text-sm text-slate-400">Os dados não foram salvos. Nenhuma alteração foi feita no banco.</p>
        </div>
        <div className="w-full rounded-lg border border-alerta/20 bg-campo-900 px-3 py-2">
          <p className="font-mono text-xs text-alerta/80">{mensagem}</p>
        </div>
      </div>
      <Button onClick={onTentar} variant="outline" className="w-full gap-2">
        <RotateCcw className="h-4 w-4" /> Tentar novamente
      </Button>
    </div>
  )
}
