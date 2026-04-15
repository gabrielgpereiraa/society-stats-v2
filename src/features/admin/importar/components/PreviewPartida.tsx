'use client'

import { CheckCircle2, Users, Zap, Calendar, MapPin } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { formatarData, labelResultado, bgResultado } from '@/lib/formatadores'
import type { PartidaImportacao } from '@/schemas/importacao'
import { cn } from '@/lib/utils'

interface PreviewPartidaProps {
  dados:       PartidaImportacao
  enviando:    boolean
  onConfirmar: () => void
  onVoltar:    () => void
}

export function PreviewPartida({ dados, enviando, onConfirmar, onVoltar }: PreviewPartidaProps) {
  const totalGols     = dados.placar.nos;
  const totalEventos  = dados.eventos.length
  const totalJogadores = dados.estatisticas.length

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-acento/30 bg-acento-muted p-4">
        <div className="mb-1 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-acento" />
          <p className="text-sm font-semibold text-acento">JSON válido — revise antes de confirmar</p>
        </div>
        <p className="text-xs text-slate-400">Verifique os dados abaixo. Esta ação não pode ser desfeita.</p>
      </div>

      <div className="rounded-xl border border-campo-600/50 bg-campo-800 p-5">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className={cn('rounded-lg px-3 py-1 text-sm font-bold', bgResultado(dados.resultado))}>
            {labelResultado(dados.resultado)}
          </span>
          <div className="flex items-center gap-1 text-xs text-slate-500">
            <Calendar className="h-3 w-3" />{formatarData(dados.data)}
          </div>
          <div className="flex items-center gap-1 text-xs text-slate-500">
            <MapPin className="h-3 w-3" />{dados.local}
          </div>
        </div>
        <div className="flex items-center justify-center gap-6">
          <div className="text-center">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Nós</p>
            <p className="font-display text-5xl font-black text-slate-100">{dados.placar.nos}</p>
          </div>
          <span className="font-display text-2xl text-slate-600">–</span>
          <div className="text-center">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{dados.adversario.sigla}</p>
            <p className="font-display text-5xl font-black text-slate-400">{dados.placar.adversario}</p>
          </div>
        </div>
        <p className="mt-2 text-center text-sm text-slate-400">{dados.adversario.nome}</p>
        {dados.descricao && <p className="mt-1 text-center text-xs text-slate-600">{dados.descricao}</p>}
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-campo-600/50 bg-campo-800 p-3 text-center">
          <Users className="mx-auto mb-1 h-4 w-4 text-slate-500" />
          <p className="font-display text-2xl font-black text-slate-100">{totalJogadores}</p>
          <p className="text-xs text-slate-500">jogadores</p>
        </div>
        <div className="rounded-xl border border-campo-600/50 bg-campo-800 p-3 text-center">
          <Zap className="mx-auto mb-1 h-4 w-4 text-slate-500" />
          <p className="font-display text-2xl font-black text-slate-100">{totalEventos}</p>
          <p className="text-xs text-slate-500">eventos</p>
        </div>
        <div className="rounded-xl border border-gol/30 bg-gol-muted p-3 text-center">
          <span className="text-lg">⚽</span>
          <p className="font-display text-2xl font-black text-gol">{totalGols}</p>
          <p className="text-xs text-slate-500">gols</p>
        </div>
      </div>

      <Separator />

      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Jogadores incluídos</p>
        <div className="flex flex-wrap gap-1.5">
          {dados.estatisticas.map((stat) => (
            <Badge key={stat.jogadorId} variant="secondary">
              {stat.jogadorId}
              <span className="ml-1.5 text-slate-500">{stat.nota.toFixed(1)}</span>
            </Badge>
          ))}
        </div>
      </div>

      {dados.youtubeVideoId && (
        <div className="flex items-center gap-2 rounded-lg border border-campo-600/50 bg-campo-800 px-3 py-2.5">
          <span className="text-sm">🎬</span>
          <p className="text-xs text-slate-400">
            Live vinculada: <span className="font-mono text-slate-300">{dados.youtubeVideoId}</span>
          </p>
        </div>
      )}

      <div className="flex gap-3">
        <Button variant="outline" onClick={onVoltar} disabled={enviando} className="flex-1">
          Voltar e editar
        </Button>
        <Button onClick={onConfirmar} disabled={enviando} className="flex-1">
          {enviando ? 'Importando...' : 'Confirmar importação'}
        </Button>
      </div>
    </div>
  )
}
