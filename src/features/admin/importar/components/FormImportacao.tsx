'use client'

import { FileJson, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface FormImportacaoProps {
  json:      string
  erros:     string[]
  onChange:  (valor: string) => void
  onValidar: () => void
}

const PLACEHOLDER = `{
  "data": "2026-04-08T21:30:00Z",
  "adversario": { "nome": "Adversário FC", "sigla": "ADV", "escudoUrl": null },
  "placar": { "nos": 3, "adversario": 3 },
  "resultado": "empate",
  "local": "Arena Exemplo",
  "descricao": null,
  "youtubeVideoId": null,
  "eventos": [ ... ],
  "estatisticas": [ ... ]
}`

export function FormImportacao({ json, erros, onChange, onValidar }: FormImportacaoProps) {
  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <label
          htmlFor="json-input"
          className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400"
        >
          <FileJson className="h-3.5 w-3.5" />
          JSON da partida
        </label>
        <textarea
          id="json-input"
          value={json}
          onChange={(e) => onChange(e.target.value)}
          rows={18}
          placeholder={PLACEHOLDER}
          spellCheck={false}
          className="w-full rounded-xl border border-campo-600 bg-campo-900 px-4 py-3 font-mono text-xs text-slate-300 placeholder-slate-700 outline-none transition-colors focus:border-acento focus:ring-1 focus:ring-acento resize-none scrollbar-thin"
        />
      </div>

      {erros.length > 0 && (
        <div className="rounded-xl border border-alerta/30 bg-alerta-muted p-4">
          <div className="mb-2 flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-alerta" />
            <p className="text-sm font-semibold text-alerta">
              {erros.length} erro{erros.length !== 1 ? 's' : ''} encontrado{erros.length !== 1 ? 's' : ''}
            </p>
          </div>
          <ul className="space-y-1">
            {erros.map((erro, i) => (
              <li key={i} className="font-mono text-xs text-alerta/80">· {erro}</li>
            ))}
          </ul>
        </div>
      )}

      <Button onClick={onValidar} disabled={json.trim().length === 0} className="w-full">
        Validar e visualizar preview
      </Button>
    </div>
  )
}
